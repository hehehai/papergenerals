/** SVG drawing kit shared by the printed boards, pieces and cheat sheets. */
import {
  type ChessPieceType,
  PIECE_NAMES,
  type SetPieceType,
  type Side,
} from "@papergenerals/game";
import rough from "roughjs";
import type { Drawable, Options } from "roughjs/bin/core";
import type { ReactNode } from "react";
import { type Paper, PAPER_MM } from "@/content/printables";
import { chessGlyphSvgPaths, glyphHollow } from "@/game/chess-glyphs";

export type Game = "xiangqi" | "chess";

/** SVG units per millimetre (rough.js wobbles a couple of units). */
const U = 10;
export const SITE = "papergenerals.com";
export const gen = rough.generator();

export const INK = { r: "#b02a10", b: "#24308a" } as const;
export const PENCIL = "#3a3530";
export const FAINT = "#b9b2bd";

/**
 * Faces: English handwriting first, then the Chinese face (the site's
 * subset, then the full "Ext" fallback): one stack prints both languages.
 * (The canvases' English stacks only carry the tiny "Glyphs" subsets.)
 *
 * "PG Print *": the whole Chinese fonts (one file each, no unicode-range)
 * when scripts/printables.mjs provides them (`window.__pgPrintFonts`):
 * Chromium's printing sometimes falls back to a system face for the site's
 * split subsets. Without them (opening /dev/print by hand) the site's faces.
 * None of the three faces has 漢: the river says 楚河 汉界.
 */
export const ZH = {
  brush:
    '"PG Print brush", "PG Print hand", "Ma Shan Zheng", "Ma Shan Zheng Ext", "Long Cang", "Long Cang Ext"',
  hand: '"PG Print cute", "ZCOOL KuaiLe", "ZCOOL KuaiLe Ext"',
};

export const EN = {
  brush: `"Caveat Brush", ${ZH.brush}`,
  // 中文 in 站酷快乐体: 龙藏体 writes 时 装 黑 in traditional / Japanese forms
  hand: `"Caveat", ${ZH.hand}`,
};

/**
 * The face of a piece's 汉字: the brush, except Black's 士 — in 马善政 its
 * upright is so short that children read 土 or 上.
 */
export const pieceFont = (type: SetPieceType, side: Side) =>
  type === "A" && side === "b" ? ZH.hand : ZH.brush;

// ---------------------------------------------------------------- drawing kit

export function Rough({ d }: { d: Drawable[] }) {
  return (
    <>
      {d.flatMap((drawable, i) =>
        gen
          .toPaths(drawable)
          .map((p, j) => (
            <path
              d={p.d}
              fill={p.fill ?? "none"}
              key={`${i}-${j}`}
              stroke={p.stroke}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={p.strokeWidth}
            />
          ))
      )}
    </>
  );
}

/** rough.js seeds: each sheet starts its own run, so pages come out the same every time. */
const pencil = { seed: 1 };
export const reseed = (n: number) => {
  pencil.seed = n;
};
export const o = (opts: Options = {}): Options => ({
  roughness: 0.9,
  bowing: 0.6,
  stroke: PENCIL,
  strokeWidth: 4,
  seed: pencil.seed++,
  ...opts,
});

export function Text({
  x,
  y,
  size,
  font = EN.hand,
  fill = PENCIL,
  anchor = "middle",
  children,
  weight,
}: {
  x: number;
  y: number;
  size: number;
  font?: string;
  fill?: string;
  anchor?: "start" | "middle" | "end";
  children: ReactNode;
  weight?: number;
}) {
  return (
    <text
      dominantBaseline="central"
      fill={fill}
      fontFamily={font}
      fontSize={size}
      fontWeight={weight}
      textAnchor={anchor}
      x={x}
      y={y}
    >
      {children}
    </text>
  );
}

/** One printed page: an SVG the size of the paper (units: 0.1 mm). */
export function Page({
  paper,
  landscape = false,
  children,
}: {
  paper: Paper;
  landscape?: boolean;
  children: ReactNode;
}) {
  const { w, h } = pageMm(paper, landscape);
  return (
    <section
      className="pg-print-page"
      style={{ width: `${w}mm`, height: `${h}mm` }}
    >
      <svg
        height={`${h}mm`}
        viewBox={`0 0 ${w * U} ${h * U}`}
        width={`${w}mm`}
        xmlns="http://www.w3.org/2000/svg"
      >
        {children}
      </svg>
    </section>
  );
}

const pageMm = (paper: Paper, landscape = false) => {
  const { w, h } = PAPER_MM[paper];
  return landscape ? { w: h, h: w } : { w, h };
};

/** Paper dimensions in SVG units. */
export function pageSize(paper: Paper, landscape = false) {
  const { w, h } = pageMm(paper, landscape);
  return { W: w * U, H: h * U };
}

/** Margin (units) around everything printed. */
export const M = 110;
export const HEADER_H = 170;
const FOOTER_H = 200;

/** The cut-out pieces must fit the matching board on the same paper. */
export function boardStep(game: Game, W: number, H: number) {
  const width = W - 2 * M;
  const height = H - 2 * M - HEADER_H - FOOTER_H;
  return Math.floor(
    game === "xiangqi"
      ? Math.min(width / 9.4, height / 10.4)
      : Math.min(width / 8.9, height / 8.9)
  );
}

export function Brand({ W }: { W: number }) {
  return (
    <>
      <Text anchor="end" fill="#6b625a" size={40} x={W - M} y={M + 30}>
        纸上谈兵 · Paper Generals
      </Text>
      <Text anchor="end" fill="#8a8290" size={34} x={W - M} y={M + 80}>
        {SITE}
      </Text>
    </>
  );
}

/** Title row: a big bilingual title, the site at the right. */
export function Header({
  W,
  title,
  sub,
}: {
  W: number;
  title: string;
  sub?: string;
}) {
  return (
    <>
      <Text anchor="start" font={EN.brush} size={78} x={M} y={M + 40}>
        {title}
      </Text>
      {sub && (
        <Text anchor="start" fill="#6b625a" size={44} x={M} y={M + 110}>
          {sub}
        </Text>
      )}
      <Brand W={W} />
    </>
  );
}

/** Bottom lines: what to do with the page (each line zh then en). */
export function Footer({
  W,
  H,
  lines,
}: {
  W: number;
  H: number;
  lines: string[];
}) {
  return (
    <>
      {lines.map((line, i) => (
        <Text
          anchor="start"
          fill="#4f4857"
          key={i}
          size={36}
          x={M}
          y={H - M - (lines.length - 1 - i) * 50}
        >
          {line}
        </Text>
      ))}
      <Text anchor="end" fill="#8a8290" size={30} x={W - M} y={H - M + 52}>
        {`Free to print and copy at home and at school · ${SITE}`}
      </Text>
    </>
  );
}

export const xqChar = (t: SetPieceType, side: Side) =>
  t === "Q" ? "后" : ((PIECE_NAMES[side] as Record<string, string>)[t] ?? t); // i18n-keep: printed piece glyph

export function ChessGlyph({
  type,
  side,
  x,
  y,
  size,
  faint = false,
}: {
  type: ChessPieceType;
  side: Side;
  x: number;
  y: number;
  size: number;
  faint?: boolean;
}) {
  const { fill, lines, dots } = chessGlyphSvgPaths(type);
  const hollow = glyphHollow(side);
  const ink = faint ? FAINT : INK[side];
  const inner = hollow ? ink : "#ffffff";
  const k = size / 100;
  return (
    <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${k})`}>
      <path
        d={fill}
        fill={hollow ? "#ffffff" : faint ? "#b3abb6" : ink}
        stroke={ink}
        strokeLinejoin="round"
        strokeWidth={4.5}
      />
      {lines && (
        <path
          d={lines}
          fill="none"
          stroke={inner}
          strokeLinecap="round"
          strokeWidth={3.5}
        />
      )}
      {dots && <path d={dots} fill={inner} />}
    </g>
  );
}
