/**
 * The word filter (docs/内容安全.md): finds listed words in a text — after
 * folding (fold.ts) and seeing through the usual tricks (「f.u.c.k」「f u c k」
 * 「sh1t」「a$$」「fuuuck」「傻 逼」「傻*逼」, a Cyrillic letter in a Latin
 * word) — and 引流广告 (contact.ts). Pure: the server builds one from the
 * built-in lists plus the moderators' words (packages/db moderation.ts,
 * cached), pages may build one from the built-in lists alone to warn early.
 * The server is what counts.
 */
import { findContact, type ContactHit } from "./contact";
import {
  foldText,
  foldUnits,
  HOMOGLYPH,
  isBreak,
  isDigit,
  isLatin,
  isWordChar,
  LEET,
  type Unit,
} from "./fold";
import {
  ALLOW_WORDS,
  EN_WORDS,
  type WordCategory,
  WORD_CATEGORIES,
  ZH_WORDS,
} from "./words";

export type HitCategory = WordCategory | "custom";

/** A listed word found in the text. */
export interface FilterHit {
  /** Span in the original text (UTF-16 indexes, end exclusive). */
  start: number;
  end: number;
  /** The list entry that matched. */
  word: string;
  category: HitCategory;
  source: "builtin" | "custom";
}

export interface FilterResult {
  hits: FilterHit[];
  /** A web address / phone number / contact handle / 「加我微信」. */
  contact: ContactHit | null;
  /**
   * Refuse the whole text (chat line not sent, name refused): a contact
   * detail or a spam word.
   */
  refuse: boolean;
  /** Nothing found. */
  clean: boolean;
}

/** A moderator's word (D1 `moderation_words`). */
export interface CustomWord {
  word: string;
  kind: "block" | "allow";
  /** Block words: a category, or "custom" (masked like profanity). */
  category?: HitCategory;
}

/** What the masked parts of a chat line become (pages draw a scribble over it). */
export const MASK = "***";

/** Suffixes a plain Latin entry also matches (「bitches」「pissed」). */
const SUFFIXES = ["s", "es", "ed", "ing", "er", "ers"];

type Mode = "exact" | "prefix" | "suffix" | "contains";

interface Entry {
  word: string;
  category: HitCategory;
  source: "builtin" | "custom";
}
interface LatinEntry extends Entry {
  mode: Mode;
  stem: string;
}
interface SeqEntry extends Entry {
  tokens: string[];
}
interface TrieNode {
  next: Map<string, TrieNode>;
  entry?: Entry;
}

/** A Latin word in the text: its folded letters and where it is. */
interface Token {
  text: string;
  /** Unit indexes [a, b). */
  a: number;
  b: number;
}

const LATIN_ENTRY = /^[a-z0-9@$!| *]+$/;
const isTokenChar = (c: string) =>
  isLatin(c) || isDigit(c) || c in LEET || c in HOMOGLYPH;

/** Leet and look-alike letters → Latin (a word with at least one Latin letter). */
const latinize = (s: string) =>
  [...s].map((c) => HOMOGLYPH[c] ?? LEET[c] ?? c).join("");

/** 「fuuuck」 → 「fuck」, 「asshole」 → 「ashole」. */
const squeeze = (s: string) => s.replace(/(.)\1+/g, "$1");
const hasRun3 = (s: string) => /(.)\1\1/.test(s);

/** The built-in lists, entries with their categories. */
function builtinEntries(): Entry[] {
  const out: Entry[] = [];
  for (const category of WORD_CATEGORIES)
    for (const word of [...EN_WORDS[category], ...ZH_WORDS[category]])
      out.push({ word, category, source: "builtin" });
  return out;
}

/** Counts of the built-in lists (the panel shows them). */
export function builtinCounts() {
  return {
    en: Object.fromEntries(
      WORD_CATEGORIES.map((c) => [c, EN_WORDS[c].length])
    ) as Record<WordCategory, number>,
    zh: Object.fromEntries(
      WORD_CATEGORIES.map((c) => [c, ZH_WORDS[c].length])
    ) as Record<WordCategory, number>,
    allow: ALLOW_WORDS.length,
  };
}

/**
 * A list entry as typed (built-in or a moderator's), cleaned: folded, one
 * space between words. Empty when nothing is left.
 */
export function normalizeEntry(word: string) {
  return foldText(word).replace(/\s+/g, " ").trim().slice(0, 40);
}

export class TextFilter {
  private exact = new Map<string, LatinEntry>();
  private squeezed = new Map<string, LatinEntry>();
  private stems: LatinEntry[] = [];
  private seqs = new Map<string, SeqEntry[]>();
  private trie: TrieNode = { next: new Map() };
  private allowTokens = new Set<string>();
  private allowTrie: TrieNode = { next: new Map() };
  private allowDomains: string[] = [];

  constructor(custom: readonly CustomWord[] = []) {
    for (const e of builtinEntries()) this.add(e);
    for (const w of ALLOW_WORDS) this.allow(w);
    for (const c of custom)
      if (c.kind === "allow") this.allow(c.word);
      else
        this.add({
          word: c.word,
          category: c.category ?? "custom",
          source: "custom",
        });
  }

  private add(e: Entry) {
    const w = normalizeEntry(e.word);
    if (!w) return;
    if (!LATIN_ENTRY.test(w)) {
      // Chinese (or any other script): matched anywhere.
      const chars = [...w].filter(isWordChar);
      if (chars.length) insert(this.trie, chars, { ...e, word: e.word });
      return;
    }
    const parts = w.split(" ").filter(Boolean);
    if (parts.length > 1) {
      const tokens = parts.map((p) => latinize(p.replace(/\*/g, "")));
      const list = this.seqs.get(tokens[0]!) ?? [];
      list.push({ ...e, tokens });
      this.seqs.set(tokens[0]!, list);
      return;
    }
    const raw = parts[0]!;
    const starts = raw.startsWith("*");
    const ends = raw.endsWith("*") && raw.length > 1;
    const stem = latinize(raw.replace(/^\*|\*$/g, ""));
    if (!stem || /\*/.test(stem)) return;
    const mode: Mode =
      starts && ends
        ? "contains"
        : ends
          ? "prefix"
          : starts
            ? "suffix"
            : "exact";
    const entry: LatinEntry = { ...e, mode, stem };
    if (mode === "exact") {
      if (!this.exact.has(stem)) this.exact.set(stem, entry);
      const sq = squeeze(stem);
      if (!this.squeezed.has(sq)) this.squeezed.set(sq, entry);
    } else this.stems.push(entry);
  }

  private allow(word: string) {
    const w = normalizeEntry(word);
    if (!w) return;
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(w)) this.allowDomains.push(w);
    if (LATIN_ENTRY.test(w)) {
      for (const p of w.split(" ")) if (p) this.allowTokens.add(latinize(p));
      return;
    }
    const chars = [...w].filter(isWordChar);
    if (chars.length)
      insert(this.allowTrie, chars, {
        word,
        category: "custom",
        source: "custom",
      });
  }

  /** Everything found in `text`. */
  check(text: string): FilterResult {
    const units = foldUnits(text);
    const hits = [...this.latinHits(units), ...this.hanHits(units)].sort(
      (x, y) => x.start - y.start || y.end - x.end
    );
    const contact = findContact(
      units.map((u) => u.ch).join(""),
      this.allowDomains
    );
    const refuse = !!contact || hits.some((h) => h.category === "spam");
    return { hits, contact, refuse, clean: !hits.length && !contact };
  }

  /** `text` with every hit replaced by MASK (overlapping hits merged). */
  mask(text: string, hits = this.check(text).hits) {
    if (!hits.length) return text;
    const spans = hits
      .map((h) => [h.start, h.end] as [number, number])
      .sort((a, b) => a[0] - b[0]);
    const merged: [number, number][] = [];
    for (const s of spans) {
      const last = merged.at(-1);
      if (last && s[0] <= last[1]) last[1] = Math.max(last[1], s[1]);
      else merged.push([...s]);
    }
    let out = "";
    let at = 0;
    for (const [i, j] of merged) {
      out += text.slice(at, i) + MASK;
      at = j;
    }
    return out + text.slice(at);
  }

  // ---------------------------------------------------------------- Latin

  /** Latin words: whole-word matching, so 「class」「grape」 never hit. */
  private latinHits(units: Unit[]): FilterHit[] {
    const { words, spelled } = latinTokens(units);
    const out: FilterHit[] = [];
    const span = (a: number, b: number) => ({
      start: units[a]!.i,
      end: units[b - 1]!.j,
    });
    for (const t of spelled) {
      const e = this.allowTokens.has(t.text) ? null : this.matchToken(t.text);
      if (e) out.push(hit(e, span(t.a, t.b)));
    }
    words.forEach((t, k) => {
      if (this.allowTokens.has(t.text)) return;
      const e = this.matchToken(t.text);
      if (e) out.push(hit(e, span(t.a, t.b)));
      for (const s of this.seqs.get(t.text) ?? []) {
        const run = words.slice(k, k + s.tokens.length);
        if (
          run.length === s.tokens.length &&
          run.every((r, n) => r.text === s.tokens[n])
        )
          out.push(hit(s, span(t.a, run.at(-1)!.b)));
      }
    });
    return out;
  }

  private matchToken(t: string): LatinEntry | null {
    const exact = this.exact.get(t);
    if (exact) return exact;
    for (const suf of SUFFIXES)
      if (t.length > suf.length + 1 && t.endsWith(suf)) {
        const e = this.exact.get(t.slice(0, -suf.length));
        if (e) return e;
      }
    const sq = squeeze(t);
    const stretched = sq !== t;
    if (stretched) {
      // 「fuuuck」「asss」「sexx」: letters added on purpose.
      const e = this.squeezed.get(sq);
      if (e && t.length > e.stem.length) return e;
    }
    const run3 = hasRun3(t);
    for (const e of this.stems) {
      if (fits(e.mode, t, e.stem)) return e;
      if (run3 && fits(e.mode, sq, squeeze(e.stem))) return e;
    }
    return null;
  }

  // ---------------------------------------------------------------- Chinese

  /** Chinese (and other) entries: anywhere, skipping spaces and symbols. */
  private hanHits(units: Unit[]): FilterHit[] {
    // The letters and numbers of the text; null at sentence breaks.
    const stream: (Unit | null)[] = [];
    for (const u of units)
      if (isWordChar(u.ch)) stream.push(u);
      else if (isBreak(u.ch)) stream.push(null);
    const allowed = trieMatches(this.allowTrie, stream);
    const out: FilterHit[] = [];
    for (const m of trieMatches(this.trie, stream)) {
      if (allowed.some((a) => a.p <= m.p && a.q >= m.q)) continue;
      out.push(
        hit(m.entry, { start: stream[m.p]!.i, end: stream[m.q - 1]!.j })
      );
    }
    return out;
  }
}

function fits(mode: Mode, t: string, stem: string) {
  if (mode === "prefix") return t.startsWith(stem);
  if (mode === "suffix") return t.endsWith(stem);
  if (mode === "contains") return t.includes(stem);
  return t === stem;
}

const hit = (e: Entry, at: { start: number; end: number }): FilterHit => ({
  ...at,
  word: e.word,
  category: e.category,
  source: e.source,
});

function insert(root: TrieNode, chars: string[], entry: Entry) {
  let node = root;
  for (const c of chars) {
    let next = node.next.get(c);
    if (!next) node.next.set(c, (next = { next: new Map() }));
    node = next;
  }
  node.entry ??= entry;
}

/**
 * Every entry of the trie in the stream, as [p, q) stream indexes. A Latin
 * letter at either end of an entry must be the end of a word there
 * (「傻b」 is not in 「傻bad」).
 */
function trieMatches(root: TrieNode, stream: (Unit | null)[]) {
  const out: { p: number; q: number; entry: Entry }[] = [];
  const latinAt = (k: number) => {
    const u = stream[k];
    return !!u && isLatin(u.ch);
  };
  for (let p = 0; p < stream.length; p++) {
    let node: TrieNode | undefined = root;
    for (let q = p; q < stream.length && node; q++) {
      const u = stream[q];
      if (!u) break;
      node = node.next.get(u.ch);
      if (!node?.entry) continue;
      const first = stream[p]!.ch;
      if (isLatin(first) && latinAt(p - 1)) continue;
      if (isLatin(u.ch) && latinAt(q + 1)) continue;
      out.push({ p, q: q + 1, entry: node.entry });
    }
  }
  return out;
}

/**
 * The Latin words of the text, folded (leet, look-alike letters), plus
 * words spelled out letter by letter (「f u c k」「f.u.c.k」 → 「fuck」).
 * Runs of digits alone are numbers, not words.
 */
function latinTokens(units: Unit[]) {
  const tokens: Token[] = [];
  let a = 0;
  while (a < units.length) {
    if (!isTokenChar(units[a]!.ch)) {
      a++;
      continue;
    }
    let b = a;
    while (b < units.length && isTokenChar(units[b]!.ch)) b++;
    // 「shit!」「|fuck|」: ! and | only count inside a word.
    let x = a;
    let y = b;
    while (x < y && "!|".includes(units[x]!.ch)) x++;
    while (y > x && "!|".includes(units[y - 1]!.ch)) y--;
    const raw = units
      .slice(x, y)
      .map((u) => u.ch)
      .join("");
    if ([...raw].some(isLatin))
      tokens.push({ text: latinize(raw), a: x, b: y });
    a = b;
  }
  // Letter by letter: single letters with at most 3 symbols / spaces between.
  const spelled: Token[] = [];
  for (let k = 0; k < tokens.length;) {
    let n = k;
    while (
      n + 1 < tokens.length &&
      tokens[n]!.text.length === 1 &&
      tokens[n + 1]!.text.length === 1 &&
      gapOk(units, tokens[n]!.b, tokens[n + 1]!.a)
    )
      n++;
    if (n > k)
      spelled.push({
        text: tokens
          .slice(k, n + 1)
          .map((t) => t.text)
          .join(""),
        a: tokens[k]!.a,
        b: tokens[n]!.b,
      });
    k = n + 1;
  }
  return { words: tokens, spelled };
}

function gapOk(units: Unit[], from: number, to: number) {
  if (to - from > 3) return false;
  for (let k = from; k < to; k++) {
    const c = units[k]!.ch;
    if (c === "\n" || isWordChar(c)) return false;
  }
  return true;
}

let builtin: TextFilter | null = null;

/** A filter with the built-in lists only (pages; the server adds D1's words). */
export function builtinFilter() {
  return (builtin ??= new TextFilter());
}
