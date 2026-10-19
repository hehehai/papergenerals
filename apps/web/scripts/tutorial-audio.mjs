#!/usr/bin/env node
/**
 * 新手教程配音: generates every voiced line of a course with Edge TTS,
 * writes the manifest the page reads and uploads the files to R2.
 * See docs/教程开发.md.
 *
 *   pnpm --filter web tutorial:audio                     # every course, upload to the dev server's local R2
 *   pnpm --filter web tutorial:audio -- --target preview # local R2 of `vite preview` (top-level bucket)
 *   pnpm --filter web tutorial:audio -- --target remote  # the production bucket (wrangler login needed)
 *   pnpm --filter web tutorial:audio -- --target none    # only generate + manifest
 *   pnpm --filter web tutorial:audio -- --check          # is the manifest up to date? (no TTS)
 *   pnpm --filter web tutorial:audio -- --preview-readings  # before / after samples of the TTS readings
 *
 * Options: --course xiangqi | chess | all (default all), --force (regenerate
 * and re-upload everything), --concurrency 4.
 *
 * 读音覆盖: the voice reads `spoken` (voices.ts spokenText: a line's `tts`,
 * then TTS_READINGS that are on); the file hash covers it.
 *
 * Needs Node 24+ (imports the course dictionary .content.ts and
 * src/game/learn/voices.ts directly) and the `edge-tts` command (Python:
 * `pip install edge-tts`, version 7; set EDGE_TTS=/path/to/edge-tts if it
 * is not on PATH). Edge TTS is only used here, offline: the site never
 * calls a TTS service.
 *
 * Only lines whose text / voice changed are generated (the file name has
 * a hash of both; generated files are kept in apps/web/.tutorial-audio/,
 * git-ignored) and only files missing in the bucket are uploaded.
 */
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const web = fileURLToPath(new URL("..", import.meta.url));

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const flag = (name) => args.includes(`--${name}`);

const COURSES = ["xiangqi", "chess"];
const courseArg = opt("course", "all");
const courses = courseArg === "all" ? COURSES : courseArg.split(",");
for (const c of courses)
  if (!COURSES.includes(c)) throw new Error(`Unknown --course ${c}`);
const target = opt("target", "dev");
const force = flag("force");
const checkOnly = flag("check");
const previewReadings = flag("preview-readings");
const concurrency = Number(opt("concurrency", "4"));
const EDGE_TTS = process.env.EDGE_TTS || "edge-tts";
const LOCALES = ["zh", "en"];

const {
  LESSON_VOICES,
  applyReadings,
  lineHash,
  lineFile,
  lineObjectKey,
  readingsFor,
  voicedLines,
} = await import(join(web, "src/game/learn/voices.ts"));

/** Duration of an MP3 file (ms), from its frame headers. */
function mp3Duration(buf) {
  let i = 0;
  // ID3v2 tag
  if (buf.length > 10 && buf.toString("latin1", 0, 3) === "ID3")
    i =
      10 +
      ((buf[6] & 0x7f) << 21) +
      ((buf[7] & 0x7f) << 14) +
      ((buf[8] & 0x7f) << 7) +
      (buf[9] & 0x7f);
  const RATES = {
    3: [44100, 48000, 32000], // MPEG 1
    2: [22050, 24000, 16000], // MPEG 2
    0: [11025, 12000, 8000], // MPEG 2.5
  };
  const KBPS_V1 = [
    0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320,
  ];
  const KBPS_V2 = [
    0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160,
  ];
  let seconds = 0;
  while (i + 4 <= buf.length) {
    if (buf[i] !== 0xff || (buf[i + 1] & 0xe0) !== 0xe0) {
      i++;
      continue;
    }
    const version = (buf[i + 1] >> 3) & 3;
    const layer = (buf[i + 1] >> 1) & 3;
    const kIdx = buf[i + 2] >> 4;
    const rIdx = (buf[i + 2] >> 2) & 3;
    const pad = (buf[i + 2] >> 1) & 1;
    if (
      version === 1 ||
      layer !== 1 ||
      kIdx === 0 ||
      kIdx === 15 ||
      rIdx === 3
    ) {
      i++;
      continue;
    }
    const rate = RATES[version][rIdx];
    const kbps = (version === 3 ? KBPS_V1 : KBPS_V2)[kIdx];
    const samples = version === 3 ? 1152 : 576;
    const len = Math.floor(((samples / 8) * kbps * 1000) / rate) + pad;
    seconds += samples / rate;
    i += len;
  }
  return Math.round(seconds * 1000);
}

async function tts(text, voice, out) {
  const tmp = `${out}.tmp.mp3`;
  for (let attempt = 1; ; attempt++) {
    try {
      await run(EDGE_TTS, [
        "--voice",
        voice.voice,
        `--rate=${voice.rate}`,
        `--pitch=${voice.pitch}`,
        "--text",
        text,
        "--write-media",
        tmp,
      ]);
      if ((await stat(tmp)).size < 500) throw new Error("empty audio");
      await rename(tmp, out);
      return;
    } catch (error) {
      if (attempt >= 4) throw error;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

/** Run `fn` over `items`, `n` at a time. */
async function pool(items, n, fn) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (next < items.length) await fn(items[next++]);
    })
  );
}

/** Generate / check / upload one course. Returns false when --check fails. */
async function runCourse(course) {
  const dictionary = (
    await import(join(web, `src/game/learn/${course}.content.ts`))
  ).default;
  const manifestPath = join(web, `src/game/learn/audio/${course}.json`);
  const cacheDir = join(web, ".tutorial-audio", course);

  // ---------------------------------------------------------------- lines
  const jobs = [];
  for (const locale of LOCALES)
    for (const line of voicedLines(dictionary.content, locale, course)) {
      const voice = LESSON_VOICES[locale][line.who];
      const file = lineFile(line.key, lineHash(line.spoken, voice));
      jobs.push({
        locale,
        ...line,
        voice,
        file,
        path: join(cacheDir, locale, file),
      });
    }

  if (checkOnly) {
    const manifest = existsSync(manifestPath)
      ? JSON.parse(await readFile(manifestPath, "utf8"))
      : { lines: {} };
    const stale = jobs.filter(
      (j) => manifest.lines[j.locale]?.[j.key]?.file !== j.file
    );
    const extra = LOCALES.flatMap((l) =>
      Object.keys(manifest.lines[l] ?? {}).filter(
        (k) => !jobs.some((j) => j.locale === l && j.key === k)
      )
    );
    if (stale.length || extra.length) {
      console.log(
        `${course}: ${stale.length} line(s) to (re)generate, ${extra.length} stale manifest entr(y/ies). Run pnpm --filter web tutorial:audio`
      );
      for (const j of stale.slice(0, 20)) console.log(`  ${j.locale} ${j.key}`);
      return false;
    }
    console.log(`${course}: manifest up to date (${jobs.length} lines)`);
    return true;
  }

  for (const locale of LOCALES)
    await mkdir(join(cacheDir, locale), { recursive: true });
  const todo = jobs.filter((j) => force || !existsSync(j.path));
  console.log(`${course}: ${jobs.length} lines, ${todo.length} to generate`);
  let done = 0;
  await pool(todo, concurrency, async (j) => {
    await tts(j.spoken, j.voice, j.path);
    done++;
    if (done % 10 === 0 || done === todo.length)
      console.log(`  generated ${done}/${todo.length}`);
  });

  // ---------------------------------------------------------------- manifest
  const manifest = { course, lines: { zh: {}, en: {} } };
  let totalMs = 0;
  let totalBytes = 0;
  for (const j of jobs) {
    const buf = await readFile(j.path);
    const ms = mp3Duration(buf);
    manifest.lines[j.locale][j.key] = { file: j.file, ms, bytes: buf.length };
    totalMs += ms;
    totalBytes += buf.length;
  }
  for (const l of LOCALES)
    manifest.lines[l] = Object.fromEntries(
      Object.entries(manifest.lines[l]).sort(([a], [b]) => a.localeCompare(b))
    );
  await mkdir(dirname(manifestPath), { recursive: true });
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  const perLocale = LOCALES.map((l) => {
    const items = Object.values(manifest.lines[l]);
    const ms = items.reduce((s, x) => s + x.ms, 0);
    const kb = items.reduce((s, x) => s + x.bytes, 0) / 1024;
    return `${l}: ${items.length} lines, ${(ms / 60000).toFixed(1)} min, ${(kb / 1024).toFixed(2)} MB`;
  });
  console.log(
    `manifest ${manifestPath.slice(web.length)}: ${jobs.length} lines, ${(totalMs / 60000).toFixed(1)} min, ${(totalBytes / 1048576).toFixed(2)} MB (${perLocale.join("; ")})`
  );

  // ---------------------------------------------------------------- upload
  if (target === "none") return true;

  const toml = await readFile(join(web, "wrangler.toml"), "utf8");
  /** The R2 bucket of the top-level config (preview / production). */
  const topBucket = /\[\[r2_buckets\]\][^[]*?bucket_name\s*=\s*"([^"]+)"/.exec(
    toml
  )?.[1];

  if (target === "dev" || target === "preview") {
    // Same local state as the dev server / vite preview (.wrangler/state).
    const { getPlatformProxy } = await import("wrangler");
    const proxy = await getPlatformProxy({
      configPath: join(web, "wrangler.toml"),
      environment: target === "dev" ? "development" : undefined,
      persist: { path: join(web, ".wrangler/state/v3") },
    });
    const r2 = proxy.env.R2;
    let uploaded = 0;
    await pool(jobs, 8, async (j) => {
      const key = lineObjectKey(course, j.locale, j.file);
      if (!force && (await r2.head(key))) return;
      await r2.put(key, await readFile(j.path), {
        httpMetadata: {
          contentType: "audio/mpeg",
          cacheControl: "public, max-age=31536000, immutable",
        },
      });
      uploaded++;
    });
    await proxy.dispose();
    console.log(`uploaded ${uploaded} file(s) to the local R2 (${target})`);
  } else if (target === "remote") {
    if (!topBucket)
      throw new Error("No [[r2_buckets]] bucket_name in wrangler.toml");
    // Remember what is up there (one object per changed line: names never repeat).
    const statePath = join(web, ".tutorial-audio", "remote-uploaded.json");
    const state = existsSync(statePath)
      ? JSON.parse(await readFile(statePath, "utf8"))
      : {};
    const missing = jobs.filter(
      (j) => force || !state[lineObjectKey(course, j.locale, j.file)]
    );
    console.log(
      `uploading ${missing.length} file(s) to r2://${topBucket} (remote)`
    );
    let n = 0;
    await pool(missing, 4, async (j) => {
      const key = lineObjectKey(course, j.locale, j.file);
      await run(
        "pnpm",
        [
          "exec",
          "wrangler",
          "r2",
          "object",
          "put",
          `${topBucket}/${key}`,
          "--file",
          j.path,
          "--content-type",
          "audio/mpeg",
          "--cache-control",
          "public, max-age=31536000, immutable",
          "--remote",
        ],
        { cwd: web }
      );
      state[key] = true;
      if (++n % 20 === 0) {
        console.log(`  ${n}/${missing.length}`);
        await writeFile(statePath, JSON.stringify(state));
      }
    });
    await writeFile(statePath, JSON.stringify(state));
    console.log(`uploaded ${missing.length} file(s)`);
  } else {
    throw new Error(
      `Unknown --target ${target} (dev | preview | remote | none)`
    );
  }
  return true;
}

/**
 * 读音覆盖 samples: for every reading of the table (on or off), up to 6
 * lines it changes, rendered as they are and with the reading, into
 * .tutorial-audio/readings-preview/<course>/<locale>/ (not uploaded).
 */
async function previewCourse(course) {
  const dictionary = (
    await import(join(web, `src/game/learn/${course}.content.ts`))
  ).default;
  for (const locale of LOCALES)
    for (const reading of readingsFor(course, locale, true)) {
      const dir = join(
        web,
        ".tutorial-audio",
        "readings-preview",
        course,
        locale
      );
      await mkdir(dir, { recursive: true });
      const lines = voicedLines(dictionary.content, locale, course)
        .map((l) => ({ ...l, with: applyReadings(l.spoken, [reading]) }))
        .filter((l) => l.with !== l.spoken)
        .slice(0, 6);
      console.log(
        `${course} ${locale} ${reading.id} (${reading.on ? "on" : "off"}): ${reading.note}`
      );
      for (const l of lines) {
        const voice = LESSON_VOICES[locale][l.who];
        const before = join(dir, `${reading.id}-${l.key}-as-is.mp3`);
        const after = join(dir, `${reading.id}-${l.key}-with.mp3`);
        if (!existsSync(before)) await tts(l.spoken, voice, before);
        if (!existsSync(after)) await tts(l.with, voice, after);
        console.log(`  ${l.key}: ${l.text}`);
        console.log(`    ${before.slice(web.length)}`);
        console.log(`    ${after.slice(web.length)}  (reads: ${l.with})`);
      }
    }
}

let ok = true;
for (const c of courses)
  if (previewReadings) await previewCourse(c);
  else ok = (await runCourse(c)) && ok;
process.exit(ok ? 0 : 1);
