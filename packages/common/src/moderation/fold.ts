/**
 * Text folding for the word filter (docs/内容安全.md §2): every character
 * of the original text becomes zero or more "units" — lower case, full
 * width → half width (NFKC), accents dropped, a few traditional characters
 * → simplified — each remembering where it came from, so a hit found in the
 * folded text can be masked in the original. Invisible characters (zero
 * width, direction marks, control characters…) give no unit at all.
 */

/** One folded character and the span of the original text it came from. */
export interface Unit {
  ch: string;
  /** Start / end (UTF-16 indexes) in the original text. */
  i: number;
  j: number;
}

/** Same set as nickname.ts (kept apart: this one must not match globally). */
const INVISIBLE =
  // oxlint-disable-next-line no-control-regex
  /^[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u00ad\u115f\u1160\u180e\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\u3164\ufe00-\ufe0f\ufeff\uffa0]$/;

/**
 * Traditional → simplified, only the characters the word lists need (and a
 * few around contact details). Not a converter: a missing character just
 * stays as it is.
 */
const T2S: Record<string, string> = Object.fromEntries(
  (
    "媽妈 幹干 雞鸡 賤贱 腦脑 殘残 廢废 癡痴 雜杂 種种 龜龟 孫孙 筆笔 瑪玛 馬马 痺痹 臥卧 姦奸 亂乱 倫伦 " +
    "陰阴 莖茎 頭头 睪睾 騷骚 貨货 賣卖 強强 輪轮 誘诱 愛爱 約约 砲炮 黃黄 網网 級级 豬猪 敗败 類类 " +
    "兒儿 醜丑 號号 碼码 掃扫 聯联 繫系 係系 絡络 練练 賭赌 時时 辦办 證证 單单 現现 職职 結结 賺赚 " +
    "領领 費费 搖摇 販贩 們们 個个 養养 犢犊 鳥鸟 擼撸 機机 視视 頻频 點点 線线 電电 話话 圖图 " +
    "裝装 讓让 員员 塊块 錢钱 幣币 買买 臺台 灣湾 麼么 畢毕 嗎吗 樣样 瘋疯 這这 屍尸 爺爷 偽伪 " +
    "滾滚 蟲虫 東东 婦妇 傷伤 蕩荡 噁恶 戲戏 劉刘 蘭兰 寶宝 該该 槍枪 狀状 戀恋 態态 發发 騙骗 " +
    "鬥斗 兩两 雙双 營营 賽赛 較较 際际 處处 場场 夥伙 闆板 稱称 衛卫 倆俩 紅红 樂乐"
  )
    .split(" ")
    .filter((p) => p.length === 2)
    .map((p) => [p[0]!, p[1]!])
    .filter(([a, b]) => a !== b)
);

/** Fold one character (a code point) into its units' characters. */
export function foldChar(cp: string): string {
  if (INVISIBLE.test(cp)) return "";
  const s = cp
    .normalize("NFKC")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
  if (s.length <= 1) return T2S[s] ?? s;
  let out = "";
  for (const c of s) out += T2S[c] ?? c;
  return out;
}

/** The units of a text (see Unit). */
export function foldUnits(text: string): Unit[] {
  const out: Unit[] = [];
  let i = 0;
  for (const cp of text) {
    const j = i + cp.length;
    for (const ch of foldChar(cp)) out.push({ ch, i, j });
    i = j;
  }
  return out;
}

/** The folded text alone (word lists, allow lists, contact patterns). */
export const foldText = (text: string) =>
  foldUnits(text)
    .map((u) => u.ch)
    .join("");

export const isLatin = (c: string) => c >= "a" && c <= "z";
export const isDigit = (c: string) => c >= "0" && c <= "9";
export const isHan = (c: string) => /\p{Script=Han}/u.test(c);
/** Letters and numbers of any script (what the Chinese pass keeps). */
export const isWordChar = (c: string) => /[\p{L}\p{N}]/u.test(c);

/**
 * Sentence breaks: a Chinese word is never matched across these (「傻，逼他」
 * is two clauses). Separators that are not here — spaces, `* . - _ / ~ |`,
 * emoji — are skipped (「傻 逼」「傻*逼」 still match). Full-width punctuation
 * is already ASCII after NFKC (「，」 → ","), 「。」 and 「、」 are not.
 */
export const isBreak = (c: string) => /[,!?;:。、\n\r…]/u.test(c);

/** Leet: what a symbol or digit stands for inside a Latin word. */
export const LEET: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
  "!": "i",
  "|": "i",
};

/**
 * Cyrillic / Greek letters that look Latin (а е о р с у х…): mapped only
 * inside a word that also has Latin letters (「fuсk」 with a Cyrillic с);
 * Russian or Greek words are left alone.
 */
export const HOMOGLYPH: Record<string, string> = {
  а: "a",
  в: "b",
  е: "e",
  ё: "e",
  к: "k",
  м: "m",
  н: "h",
  о: "o",
  р: "p",
  с: "c",
  т: "t",
  у: "y",
  х: "x",
  і: "i",
  ї: "i",
  ј: "j",
  ѕ: "s",
  ԁ: "d",
  ɡ: "g",
  α: "a",
  β: "b",
  ε: "e",
  ι: "i",
  κ: "k",
  ν: "v",
  ο: "o",
  ρ: "p",
  τ: "t",
  υ: "u",
  χ: "x",
};
