/** Measure print text and fit the piece rows and rule columns on one page. */
import type { SetPieceType } from "@papergenerals/game";
import { type Game, M } from "./print-svg";

export type Lang = "zh" | "en";

export interface PieceRow {
  type: SetPieceType;
  name: Record<Lang, string>;
  value: Record<Lang, string>;
  move: Record<Lang, string>;
}

export interface Rule {
  title: Record<Lang, string>;
  text: Record<Lang, string>;
}

let measurer: CanvasRenderingContext2D | null = null;

/** Width (units) of a line in a face; estimated without a canvas. */
export function textWidth(family: string, size: number) {
  if (typeof document !== "undefined") {
    measurer ??= document.createElement("canvas").getContext("2d");
    if (measurer) {
      const ctx = measurer;
      ctx.font = `${size}px ${family}`;
      return (text: string) => ctx.measureText(text).width;
    }
  }
  return (text: string) => {
    let w = 0;
    for (const ch of text) w += /[　-鿿＀-￯]/.test(ch) ? size : size * 0.5; // i18n-keep: full-width Unicode ranges
    return w;
  };
}

/** Characters that never start a line (Chinese punctuation). */
const NO_START = /^[，。、；：！？）」”’]/; // i18n-keep: punctuation
/** …and these never end one (opening brackets go down with their word). */
const NO_END = /[（「“‘]$/; // i18n-keep: punctuation

/** Lines of `text` no wider than `width` (words for English, characters for Chinese). */
function wrap(
  text: string,
  measure: (text: string) => number,
  width: number,
  lang: Lang
) {
  const tokens =
    lang === "en"
      ? text.split(/(?<= )/)
      : // Keep Latin words and numbers whole (「e4、d4」, 「50 步」).
        (text.match(/[A-Za-z0-9.-]+|./gsu) ?? []);
  const lines: string[] = [];
  let line = "";
  for (const token of tokens) {
    const next = line + token;
    if (line && !NO_START.test(token) && measure(next.trimEnd()) > width) {
      let done = line.trimEnd();
      let carry = "";
      while (NO_END.test(done)) {
        carry = done.slice(-1) + carry;
        done = done.slice(0, -1);
      }
      lines.push(done);
      line = carry + token.trimStart();
    } else line = next;
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

/**
 * Smallest body text (units; 10 = 1 mm): the English handwriting face is
 * small for its size, so it never goes below about 13.5 pt (children read
 * it); the rest of the sheet shrinks instead.
 */
const MIN_BODY: Record<Lang, number> = { zh: 38, en: 47.5 };

function sizes(game: Game, lang: Lang, k: number) {
  const body = Math.max((lang === "zh" ? 38 : 48) * k, MIN_BODY[lang]);
  return {
    k,
    body,
    lineH: body * (lang === "zh" ? 54 / 38 : 1.13),
    name: (lang === "zh" ? 54 : 58) * k,
    value: (lang === "zh" ? 40 : 44) * k,
    ruleTitle: 46 * k,
    heading: 58 * k,
    board: (game === "chess" ? 300 : 272) * k,
    gapAfterRule: 28 * k,
  };
}

export function fitPage(
  game: Game,
  lang: Lang,
  W: number,
  H: number,
  body: string,
  rows: PieceRow[],
  rules: Rule[]
) {
  const gap = 60;
  const colW = (W - 2 * M - gap) / 2;
  const half = Math.ceil(rules.length / 2);
  const ruleCols = [rules.slice(0, half), rules.slice(half)];
  const top = M + 190;
  const bottom = H - M - 70; // above the two bottom lines

  /** Everything laid out at scale k: the pieces' cells, then the rules. */
  const layout = (k: number) => {
    const z = sizes(game, lang, k);
    const measure = textWidth(body, z.body);
    const tw = colW - z.board - 36;
    const cells = rows.map((row) => {
      const lines = wrap(row.move[lang], measure, tw, lang);
      return {
        row,
        lines,
        h: Math.max(z.board + 30, 108 * k + lines.length * z.lineH) + 20 * k,
      };
    });
    const rowHs: number[] = [];
    for (let i = 0; i < cells.length; i += 2)
      rowHs.push(Math.max(cells[i]!.h, cells[i + 1]?.h ?? 0));
    const piecesTop = top + 60 * k + 50;
    const rulesTop = piecesTop + rowHs.reduce((a, b) => a + b, 0) + 20;
    const cols = ruleCols.map((col) =>
      col.map((rule) => ({
        rule,
        lines: wrap(rule.text[lang], measure, colW, lang),
      }))
    );
    const colH = (col: (typeof cols)[number]) =>
      col.reduce(
        (a, r) => a + 52 * k + r.lines.length * z.lineH + z.gapAfterRule,
        0
      );
    const end = rulesTop + 110 * k + Math.max(...cols.map(colH));
    return { top, colW, gap, z, cells, rowHs, piecesTop, rulesTop, cols, end };
  };
  // Keep the original scale sequence; only measure the fallback if needed.
  for (let k = 1.5; k >= 0.7; k -= 0.05) {
    const page = layout(k);
    if (page.end <= bottom) return page;
  }
  return layout(0.7);
}
