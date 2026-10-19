/**
 * 新手教程配音: who speaks with which Edge TTS voice, and how an audio file
 * is named. Shared by the page, the unit tests and the generator script
 * (`scripts/tutorial-audio.mjs` imports this file directly with Node's type
 * stripping, so it must not import anything).
 *
 * Files live in R2 under `tutorial/{course}/{locale}/{key}-{hash}.mp3` and
 * are served as `/media/tutorial/...` (game-server/media.ts). The hash
 * covers the text, the voice and its settings: change any of them and the
 * line gets a new file (the old one can stay; pages only ask for the files
 * in the manifest).
 */

export type LessonLocale = "zh" | "en";
export type LessonSpeaker = "a" | "b";

export interface TtsVoice {
  /** Edge TTS voice name. */
  voice: string;
  /** edge-tts --rate (e.g. "-5%"). */
  rate: string;
  /** edge-tts --pitch (e.g. "+0Hz"). */
  pitch: string;
}

/**
 * The two little teachers: a = 豆豆 / Doudou, b = 米粒 / Mili. Slightly
 * slower than normal so children can follow.
 */
export const LESSON_VOICES: Record<
  LessonLocale,
  Record<LessonSpeaker, TtsVoice>
> = {
  zh: {
    a: { voice: "zh-CN-YunxiaNeural", rate: "-8%", pitch: "+0Hz" },
    b: { voice: "zh-CN-XiaoyiNeural", rate: "-8%", pitch: "+0Hz" },
  },
  en: {
    a: { voice: "en-US-AnaNeural", rate: "-8%", pitch: "+0Hz" },
    b: { voice: "en-GB-MaisieNeural", rate: "-5%", pitch: "+0Hz" },
  },
};

/** 53-bit string hash (cyrb53), as 11 base-36 characters. */
export function hashText(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const n = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  return n.toString(36).padStart(11, "0");
}

/**
 * The hash of a line: the words the voice reads (`RawLine.spoken`), the
 * voice and its settings.
 */
export function lineHash(text: string, voice: TtsVoice): string {
  return hashText(
    JSON.stringify([text, voice.voice, voice.rate, voice.pitch])
  ).slice(0, 10);
}

/** File name of a line: `steps-horse-say-0-1a2b3c4d5e.mp3`. */
export const lineFile = (key: string, hash: string) => `${key}-${hash}.mp3`;

/** R2 object key / path under /media of a line's file. */
export const lineObjectKey = (
  course: string,
  locale: LessonLocale,
  file: string
) => `tutorial/${course}/${locale}/${file}`;

/**
 * The addresses media.ts serves from R2: `/media/tutorial/<course>/<locale>/<file>`
 * (group 1 = the object key). Keys are dictionary paths: letters, digits,
 * `-` and `_` (`why-horse_leg-1a2b3c4d5e.mp3`).
 */
export const TUTORIAL_MEDIA_PATH =
  /^\/media\/(tutorial\/(?:xiangqi|chess)\/(?:zh|en)\/[A-Za-z0-9_-]+\.mp3)$/;

/**
 * 读音覆盖 (what the voice reads, when it differs from what is shown). The
 * subtitles always show the dictionary's `text`; Edge TTS gets the *spoken*
 * text, and the file hash covers the spoken text (so a line whose spoken
 * text doesn't change keeps its file).
 *
 * Two ways, both optional:
 * - per line: `{ who, text, tts }` in the dictionary (`tts` is a translation
 *   node like `text`; the content files' `a(zh, en, { zh: "…" })` fill it);
 * - per language: the `TTS_READINGS` table below, applied to every line of
 *   the courses it names (after the per-line `tts`, if any).
 *
 * To switch a reading on: set `on: true`, run
 * `pnpm --filter web tutorial:audio -- --course <course>` (only the lines
 * it changes get new files), commit the manifest. `-- --preview-readings`
 * renders before / after samples of every reading (on or off) to listen to.
 */
export interface TtsReading {
  /** Name in logs and in the preview files. */
  id: string;
  /** Applied to the recordings? (Off: only `--preview-readings` uses it.) */
  on: boolean;
  locale: LessonLocale;
  /** Courses it applies to (default: all). */
  courses?: string[];
  /** What to replace (a global RegExp). */
  find: RegExp;
  /** What the voice reads instead (a homophone: Edge TTS takes no phonemes). */
  say: string;
  /** Why (shown by --preview-readings). */
  note: string;
}

export const TTS_READINGS: TtsReading[] = [
  {
    id: "xiangqi-ju",
    on: false,
    locale: "zh",
    courses: ["xiangqi"],
    find: /车/g, // i18n-keep: TTS reading (never shown)
    say: "居", // i18n-keep: TTS reading (never shown)
    note: "象棋的「车」传统读 jū（Edge TTS 可能读 chē）", // i18n-keep: script output
  },
  {
    id: "xiangqi-jiang",
    on: false,
    locale: "zh",
    courses: ["xiangqi"],
    // The piece 将 (jiàng), not 将军 / 将死 / 应将 / 将黑方的军 (jiāng).
    find: /(?<!应)将(?!军|死|[^，。！？「」]{1,4}的军)/g, // i18n-keep: TTS reading (never shown)
    say: "酱", // i18n-keep: TTS reading (never shown)
    note: "棋子「将」读 jiàng（「将军」「将死」「应将」里读 jiāng，不改）", // i18n-keep: script output
  },
  {
    id: "chess-ju",
    on: false,
    locale: "zh",
    courses: ["chess"],
    find: /车/g, // i18n-keep: TTS reading (never shown)
    say: "居", // i18n-keep: TTS reading (never shown)
    note: "国际象棋的「车」也常读 jū（王车易位 = wáng jū yì wèi）", // i18n-keep: script output
  },
];

/** The readings that apply to a course and language (`all`: the off ones too). */
export const readingsFor = (
  course: string,
  locale: LessonLocale,
  all = false
) =>
  TTS_READINGS.filter(
    (r) =>
      (all || r.on) &&
      r.locale === locale &&
      (!r.courses || r.courses.includes(course))
  );

/** Apply readings to a text. */
export function applyReadings(text: string, readings: TtsReading[]): string {
  let out = text;
  for (const r of readings) out = out.replace(r.find, r.say);
  return out;
}

/** What the voice reads for a line (`tts` override, then the table). */
export const spokenText = (
  text: string,
  locale: LessonLocale,
  course: string,
  tts?: string | null
) => applyReadings(tts || text, readingsFor(course, locale));

/** A voiced line of a course dictionary (`{ who, text }`). */
export interface RawLine {
  key: string;
  who: LessonSpeaker;
  /** Shown (subtitles). */
  text: string;
  /** Read by the voice (`spokenText`): the hash and Edge TTS use this. */
  spoken: string;
}

/**
 * Every voiced line of a dictionary's content for one language: objects
 * `{ who: "a" | "b", text, tts? }`, keyed by their path (`steps.horse.say.0`
 * → `steps-horse-say-0`). `text` may be a plain string (a built dictionary)
 * or an Intlayer translation node (the .content.ts module). `course` picks
 * the readings that apply.
 */
export function voicedLines(
  content: unknown,
  locale: LessonLocale,
  course: string
): RawLine[] {
  const out: RawLine[] = [];
  const textOf = (v: unknown): string | null => {
    if (typeof v === "string") return v;
    if (v && typeof v === "object") {
      const node = v as {
        nodeType?: string;
        translation?: Record<string, unknown>;
      };
      if (node.nodeType === "translation" && node.translation) {
        const s = node.translation[locale];
        return typeof s === "string" ? s : null;
      }
    }
    return null;
  };
  const walk = (v: unknown, path: string[]) => {
    if (Array.isArray(v)) {
      v.forEach((x, i) => walk(x, [...path, String(i)]));
      return;
    }
    if (!v || typeof v !== "object") return;
    const o = v as Record<string, unknown>;
    if ((o.who === "a" || o.who === "b") && "text" in o) {
      const text = textOf(o.text);
      if (text)
        out.push({
          key: path.join("-"),
          who: o.who,
          text,
          spoken: spokenText(text, locale, course, textOf(o.tts)),
        });
      return;
    }
    if ((o as { nodeType?: string }).nodeType) return;
    for (const [k, x] of Object.entries(o)) walk(x, [...path, k]);
  };
  walk(content, []);
  return out;
}

/** One generated line in the manifest. */
export interface ManifestLine {
  file: string;
  /** Duration (ms). */
  ms: number;
  bytes: number;
}

/**
 * The audio manifest of a course (`audio/<course>.json`, committed):
 * line key → file, per language.
 */
export interface AudioManifest {
  course: string;
  lines: Record<LessonLocale, Record<string, ManifestLine>>;
}
