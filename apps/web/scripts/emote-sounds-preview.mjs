// 贴图音效试听：用生产构建里的 emote-sounds 代码离线渲染 30 个贴图的音效（1→30，间隔 0.8 秒）成 docs/screenshots/stickers/sounds-preview.mp3 + .txt。
// 先 NODE_ENV=production pnpm --filter web build，再在 :3070 跑 vite preview，然后：node apps/web/scripts/emote-sounds-preview.mjs
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { CHROME, chromium } from "./perf/lib.mjs";
const WT = new URL("../../../", import.meta.url).pathname.replace(/\/$/, "");
const OUT = `${WT}/docs/screenshots/stickers`;
const chunk = fs
  .readdirSync(`${WT}/apps/web/dist/client/assets`)
  .find((f) => /^emote-sounds-.*\.js$/.test(f));
// order and names
const ids = [
  ...fs
    .readFileSync(`${WT}/packages/game/src/emotes.ts`, "utf8")
    .matchAll(/^  "([^"]+)",$/gm),
].map((m) => m[1]);
const motion = fs.readFileSync(
  `${WT}/apps/web/src/game/emotes/motion.ts`,
  "utf8"
);
const soundOf = Object.fromEntries(
  [
    ...motion.matchAll(
      /^  "?([\w-]+)"?: \{ motion: "\w+", sound: "(\w+)" \},$/gm
    ),
  ].map((m) => [m[1], m[2]])
);
const content = fs.readFileSync(
  `${WT}/apps/web/src/game/emotes/emotes.content.ts`,
  "utf8"
);
const zh = Object.fromEntries(
  [
    ...content.matchAll(
      /^      "?([\w-]+)"?: t\(\{ zh: "([^"]+)", en: "([^"]+)" \}\),$/gm
    ),
  ].map((m) => [m[1], [m[2], m[3]]])
);
if (ids.length !== 30 || ids.some((id) => !soundOf[id] || !zh[id]))
  throw new Error("parse " + ids.filter((id) => !soundOf[id] || !zh[id]));
const GAP = 0.8,
  SLOT = 0.9; // each sound gets ~0.9 s, then 0.8 s silence
const starts = ids.map((_, i) => 0.3 + i * (SLOT + GAP));
const total = starts.at(-1) + SLOT + 0.5;
const b = await chromium.launch({ executablePath: CHROME });
const p = await b.newPage();
await p.goto(`${process.env.ORIGIN || "http://localhost:3070"}/about`);
const data = await p.evaluate(
  async ({ chunk, plan, total }) => {
    const m = await import(`/assets/${chunk}`);
    const rate = 44100;
    const ctx = new OfflineAudioContext(1, Math.ceil(total * rate), rate);
    const out = ctx.createGain();
    out.gain.value = 0.9;
    out.connect(ctx.destination);
    for (const [sound, t] of plan) m.EMOTE_SOUNDS[sound]({ ctx, out, t, p: 1 });
    const buf = await ctx.startRendering();
    return Array.from(buf.getChannelData(0));
  },
  { chunk, plan: ids.map((id, i) => [soundOf[id], starts[i]]), total }
);
await b.close();
// WAV 16-bit mono
const n = data.length,
  wav = Buffer.alloc(44 + n * 2);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + n * 2, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(44100, 24);
wav.writeUInt32LE(88200, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(n * 2, 40);
let peak = 0;
for (const v of data) peak = Math.max(peak, Math.abs(v));
for (let i = 0; i < n; i++)
  wav.writeInt16LE(
    Math.max(
      -32767,
      Math.min(
        32767,
        Math.round((data[i] / Math.max(peak, 0.01)) * 0.7 * 32767)
      )
    ),
    44 + i * 2
  );
fs.writeFileSync("/tmp/sounds-preview.wav", wav);
execFileSync("ffmpeg", [
  "-y",
  "-loglevel",
  "error",
  "-i",
  "/tmp/sounds-preview.wav",
  "-ac",
  "1",
  "-ar",
  "44100",
  "-c:a",
  "libmp3lame",
  "-b:a",
  "64k",
  `${OUT}/sounds-preview.mp3`,
]);
const lines = [
  "贴图音效试听 sounds-preview.mp3（Web Audio 代码合成，生产构建里的同一段代码离线渲染；音量已归一化）",
  "起始秒数\t编号\t中文名\tEnglish\tid\t音效",
  ...ids.map(
    (id, i) =>
      `${starts[i].toFixed(1)}\t${i + 1}\t${zh[id][0]}\t${zh[id][1]}\t${id}\t${soundOf[id]}`
  ),
];
fs.writeFileSync(`${OUT}/sounds-preview.txt`, lines.join("\n") + "\n");
console.log("peak", peak.toFixed(3), "seconds", total.toFixed(1));
