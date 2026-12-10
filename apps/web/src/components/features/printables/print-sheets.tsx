/**
 * The printed pages of /printables (dev page /dev/print → PDFs by
 * scripts/printables.mjs; docs/内容页开发.md §9). One SVG per page, sized in
 * millimetres for A4 or Letter: boards and discs are rough.js pencil lines
 * (vector, tiny files), characters and certificates are pictures drawn by
 * the site's own code (sets, stickers, the lesson certificate).
 *
 * The sheets are bilingual (中文 + English on one page: Chinese schools,
 * mixed families), except the certificates (one per language). Light ink:
 * white paper, outlines, light grey hatching.
 */
import {
  builtinDesign,
  type BuiltinArtId,
  type ChessPieceType,
  PIECE_NAMES,
  type SetPieceType,
  type Side,
  type StickerId,
} from "@papergenerals/game";
import { getIntlayer } from "intlayer";
import rough from "roughjs";
import type { Drawable, Options } from "roughjs/bin/core";
import { type ReactNode, useEffect, useState } from "react";
import { chessGlyphSvgPaths, glyphHollow } from "@/game/chess-glyphs";
import { drawCutout } from "@/game/cutout";
import { loadSet } from "@/game/sets";
import { characterCutout, characterLineArt } from "@/game/sets/cutout";
import { drawStickers, STICKER_INFO, stickerCanvases } from "@/game/stickers";
import { applyTheme, DECOR_THEMES } from "@/game/stickers/themes";
import { loadExtFonts } from "@/lib/ext-fonts";
import { type Paper, PAPER_MM } from "@/content/printables";
import { CERT_H, CERT_W, drawCertificate } from "../learn/certificate-art";

/** SVG units per millimetre (rough.js wobbles a couple of units). */
export const U = 10;
export const SITE = "papergenerals.com";
export const gen = rough.generator();

export const INK = { r: "#b02a10", b: "#24308a" } as const;
export const PENCIL = "#3a3530";
export const FAINT = "#b9b2bd";
export const GREY_FILL = "#bdb5a8";

/**
 * Faces: English handwriting first, then the Chinese face (the site's
 * subset, then the full "Ext" fallback): one stack prints both languages.
 * (The canvases' English stacks only carry the tiny "Glyphs" subsets.)
 */
/**
 * "PG Print *": the whole Chinese fonts (one file each, no unicode-range)
 * when scripts/printables.mjs provides them (`window.__pgPrintFonts`):
 * Chromium's printing sometimes falls back to a system face for the site's
 * split subsets. Without them (opening /dev/print by hand) the site's faces.
 * None of the three faces has 漢: the river says 楚河 汉界.
 */
export const EN = {
  brush:
    '"Caveat Brush", "PG Print brush", "PG Print hand", "Ma Shan Zheng", "Ma Shan Zheng Ext", "Long Cang", "Long Cang Ext"',
  // 中文 in 站酷快乐体: 龙藏体 writes 时 装 黑 in traditional / Japanese forms
  hand: '"Caveat", "PG Print cute", "ZCOOL KuaiLe", "ZCOOL KuaiLe Ext"',
};
export const ZH = {
  brush:
    '"PG Print brush", "PG Print hand", "Ma Shan Zheng", "Ma Shan Zheng Ext", "Long Cang", "Long Cang Ext"',
  hand: '"PG Print cute", "ZCOOL KuaiLe", "ZCOOL KuaiLe Ext"',
};

/**
 * The face of a piece's 汉字: the brush, except Black's 士 — in 马善政 its
 * upright is so short that children read 土 or 上.
 */
export const pieceFont = (type: SetPieceType, side: Side) =>
  type === "A" && side === "b" ? ZH.hand : ZH.brush;

declare global {
  interface Window {
    /** Font file URLs by role (scripts/printables.mjs). */
    __pgPrintFonts?: Partial<Record<"brush" | "hand" | "cute", string>>;
  }
}

/** Add the whole fonts the script provides (see EN / ZH). */
async function loadPrintFonts() {
  const files = window.__pgPrintFonts ?? {};
  await Promise.all(
    Object.entries(files).map(async ([role, url]) => {
      const face = new FontFace(`PG Print ${role}`, `url(${url})`);
      document.fonts.add(await face.load());
    })
  );
}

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

export const pageMm = (paper: Paper, landscape = false) => {
  const { w, h } = PAPER_MM[paper];
  return landscape ? { w: h, h: w } : { w, h };
};

/** Margin (units) around everything printed. */
export const M = 110;

/** Title row: a big bilingual title, the site at the right. */
function Header({ W, title, sub }: { W: number; title: string; sub?: string }) {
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
      <Text anchor="end" fill="#6b625a" size={40} x={W - M} y={M + 30}>
        纸上谈兵 · Paper Generals
      </Text>
      <Text anchor="end" fill="#8a8290" size={34} x={W - M} y={M + 80}>
        {SITE}
      </Text>
    </>
  );
}

/** Bottom lines: what to do with the page (each line zh then en). */
function Footer({ W, H, lines }: { W: number; H: number; lines: string[] }) {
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

// ---------------------------------------------------------------- boards

const HEADER_H = 170;
const FOOTER_H = 200;

/** Distance between two lines of the xiangqi board (units) on a paper. */
function xiangqiStep(paper: Paper) {
  const { w, h } = pageMm(paper);
  return Math.floor(
    Math.min(
      (w * U - 2 * M) / 9.4,
      (h * U - 2 * M - HEADER_H - FOOTER_H) / 10.4
    )
  );
}

/** Size of a chess square (units) on a paper. */
function chessStep(paper: Paper) {
  const { w, h } = pageMm(paper);
  return Math.floor(
    Math.min((w * U - 2 * M) / 8.9, (h * U - 2 * M - HEADER_H - FOOTER_H) / 8.9)
  );
}

/** Where each xiangqi piece starts: [file 0..8, rank 0..9 from Black's side]. */
const XQ_START: [SetPieceType, Side, number, number][] = (() => {
  const back: SetPieceType[] = ["R", "N", "B", "A", "K", "A", "B", "N", "R"];
  const out: [SetPieceType, Side, number, number][] = [];
  for (const [side, r0, rc, rp] of [
    ["b", 0, 2, 3],
    ["r", 9, 7, 6],
  ] as const) {
    back.forEach((t, f) => out.push([t, side, f, r0]));
    out.push(["C", side, 1, rc], ["C", side, 7, rc]);
    for (const f of [0, 2, 4, 6, 8]) out.push(["P", side, f, rp]);
  }
  return out;
})();

export const xqChar = (t: SetPieceType, side: Side) =>
  t === "Q" ? "后" : ((PIECE_NAMES[side] as Record<string, string>)[t] ?? t);

function XiangqiBoard({
  paper,
  festive = false,
}: {
  paper: Paper;
  festive?: boolean;
}) {
  const { w, h } = pageMm(paper);
  const W = w * U;
  const H = h * U;
  const s = xiangqiStep(paper);
  const x0 = (W - 8 * s) / 2;
  const top = M + HEADER_H;
  const y0 = top + 0.75 * s;
  const X = (f: number) => x0 + f * s;
  const Y = (r: number) => y0 + r * s;
  reseed(11);
  const d: Drawable[] = [];
  const line = (a: number, b: number, c: number, e: number, width = 4) =>
    d.push(gen.line(a, b, c, e, o({ strokeWidth: width })));
  for (let r = 0; r < 10; r++) line(X(0), Y(r), X(8), Y(r));
  for (let f = 0; f < 9; f++) {
    if (f === 0 || f === 8) line(X(f), Y(0), X(f), Y(9));
    else {
      line(X(f), Y(0), X(f), Y(4));
      line(X(f), Y(5), X(f), Y(9));
    }
  }
  for (const r of [0, 7]) {
    line(X(3), Y(r), X(5), Y(r + 2), 3);
    line(X(5), Y(r), X(3), Y(r + 2), 3);
  }
  // the frame around it
  const pad = 0.5 * s;
  d.push(
    gen.rectangle(
      X(0) - pad,
      Y(0) - pad,
      8 * s + 2 * pad,
      9 * s + 2 * pad,
      o({ strokeWidth: 9, roughness: 0.7 })
    )
  );
  // the little corner marks where cannons and soldiers start
  const marks: [number, number][] = [
    [1, 2],
    [7, 2],
    [1, 7],
    [7, 7],
    ...[0, 2, 4, 6, 8].flatMap((f) => [
      [f, 3] as [number, number],
      [f, 6] as [number, number],
    ]),
  ];
  const g = 0.08 * s;
  const l = 0.2 * s;
  for (const [f, r] of marks)
    for (const dx of [-1, 1]) {
      if ((f === 0 && dx < 0) || (f === 8 && dx > 0)) continue;
      for (const dy of [-1, 1]) {
        const cx = X(f) + dx * g;
        const cy = Y(r) + dy * g;
        d.push(
          gen.linearPath(
            [
              [cx + dx * l, cy],
              [cx, cy],
              [cx, cy + dy * l],
            ],
            o({ strokeWidth: 3, roughness: 0.4 })
          )
        );
      }
    }
  const numbers = "九八七六五四三二一";
  return (
    <Page paper={paper}>
      <Header
        sub={
          festive
            ? "春节在家下一盘 · A game for the Lunar New Year"
            : "打印、剪下，就能下 · Print, cut out and play"
        }
        title={
          festive ? "新春象棋 · Xiangqi for the New Year" : "中国象棋 · Xiangqi"
        }
        W={W}
      />
      <Rough d={d} />
      {/* where the pieces start: faint dashed circles */}
      {XQ_START.map(([t, side, f, r]) => (
        <g key={`${f}-${r}`}>
          <circle
            cx={X(f)}
            cy={Y(r)}
            fill="#ffffff"
            r={0.42 * s}
            stroke={FAINT}
            strokeDasharray="10 9"
            strokeWidth={3}
          />
          <Text
            fill={side === "r" ? "#e2b4a6" : "#b4bbe0"}
            font={pieceFont(t, side)}
            size={0.42 * s}
            x={X(f)}
            y={Y(r) + 0.03 * s}
          >
            {xqChar(t, side)}
          </Text>
        </g>
      ))}
      <Text font={ZH.brush} size={0.56 * s} x={X(1.9)} y={Y(4.5)}>
        楚 河
      </Text>
      <Text font={ZH.brush} size={0.56 * s} x={X(6.1)} y={Y(4.5)}>
        汉 界
      </Text>
      <Text fill="#8a8290" size={0.3 * s} x={X(4)} y={Y(4.5)}>
        ~ river ~
      </Text>
      {Array.from({ length: 9 }, (_, f) => (
        <g key={f}>
          <Text fill={INK.b} size={0.3 * s} x={X(f)} y={Y(0) - pad - 0.28 * s}>
            {f + 1}
          </Text>
          <Text
            fill={INK.r}
            font={ZH.hand}
            size={0.32 * s}
            x={X(f)}
            y={Y(9) + pad + 0.28 * s}
          >
            {numbers[f]}
          </Text>
        </g>
      ))}
      {festive && (
        <>
          <StickerImage
            anchor="start"
            id="lantern"
            size={0.86 * s}
            x={X(0.08)}
            y={Y(4.07)}
          />
          <StickerImage
            anchor="end"
            id="fu"
            size={0.86 * s}
            x={X(7.92)}
            y={Y(4.07)}
          />
        </>
      )}
      <Footer
        H={H}
        lines={[
          "红方先走，轮流走一步。把对方的将（帅）将死或者困毙就赢了。",
          "淡淡的圆圈是开局时棋子站的地方。规则：papergenerals.com/zh/rules/xiangqi",
          "Red moves first, then take turns. Trap the other General to win.",
          `The faint circles show where each piece starts. Rules: ${SITE}/rules/xiangqi`,
        ]}
        W={W}
      />
    </Page>
  );
}

const CHESS_BACK: ChessPieceType[] = ["R", "N", "B", "Q", "K", "B", "N", "R"];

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

function ChessBoard({ paper }: { paper: Paper }) {
  const { w, h } = pageMm(paper);
  const W = w * U;
  const H = h * U;
  const q = chessStep(paper);
  const x0 = (W - 8 * q) / 2;
  const y0 = M + HEADER_H + 0.4 * q;
  reseed(31);
  const d: Drawable[] = [];
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++)
      if ((r + f) % 2 === 1)
        d.push(
          gen.rectangle(
            x0 + f * q,
            y0 + r * q,
            q,
            q,
            o({
              stroke: "none",
              fill: GREY_FILL,
              fillStyle: "hachure",
              hachureGap: 0.075 * q,
              fillWeight: 2.2,
              hachureAngle: -41,
              roughness: 0.6,
            })
          )
        );
  for (let i = 0; i <= 8; i++) {
    d.push(
      gen.line(x0, y0 + i * q, x0 + 8 * q, y0 + i * q, o({ strokeWidth: 3 }))
    );
    d.push(
      gen.line(x0 + i * q, y0, x0 + i * q, y0 + 8 * q, o({ strokeWidth: 3 }))
    );
  }
  d.push(
    gen.rectangle(
      x0 - 18,
      y0 - 18,
      8 * q + 36,
      8 * q + 36,
      o({ strokeWidth: 9, roughness: 0.7 })
    )
  );
  const start: [ChessPieceType, Side, number, number][] = [];
  CHESS_BACK.forEach((t, f) => {
    start.push(
      [t, "b", f, 0],
      ["P", "b", f, 1],
      ["P", "r", f, 6],
      [t, "r", f, 7]
    );
  });
  return (
    <Page paper={paper}>
      <Header
        sub="打印、剪下，就能下 · Print, cut out and play"
        title="国际象棋 · Chess"
        W={W}
      />
      <Rough d={d} />
      {start.map(([t, side, f, r]) => (
        <ChessGlyph
          faint
          key={`${f}-${r}`}
          side={side}
          size={0.62 * q}
          type={t}
          x={x0 + (f + 0.5) * q}
          y={y0 + (r + 0.5) * q}
        />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <Text size={0.3 * q} x={x0 + (i + 0.5) * q} y={y0 + 8 * q + 0.36 * q}>
            {"abcdefgh"[i]}
          </Text>
          <Text size={0.3 * q} x={x0 - 0.34 * q} y={y0 + (i + 0.5) * q}>
            {8 - i}
          </Text>
        </g>
      ))}
      <Footer
        H={H}
        lines={[
          "白方先走，轮流走一步。把对方的王将死就赢了。右下角是白格。",
          "规则：papergenerals.com/zh/rules/chess",
          "White moves first, then take turns. Checkmate the other king to win.",
          `A light square goes in the right-hand corner. Rules: ${SITE}/rules/chess`,
        ]}
        W={W}
      />
    </Page>
  );
}

// ---------------------------------------------------------------- pieces

type Disc = { type: SetPieceType; side: Side };

/** The 16 pieces of a side, in setting-up order. */
function pieceList(game: "xiangqi" | "chess", side: Side): Disc[] {
  const types: SetPieceType[] =
    game === "xiangqi"
      ? [
          "K",
          "A",
          "A",
          "B",
          "B",
          "N",
          "N",
          "R",
          "R",
          "C",
          "C",
          "P",
          "P",
          "P",
          "P",
          "P",
        ]
      : [
          "K",
          "Q",
          "R",
          "R",
          "B",
          "B",
          "N",
          "N",
          "P",
          "P",
          "P",
          "P",
          "P",
          "P",
          "P",
          "P",
        ];
  return types.map((type) => ({ type, side }));
}

/** Pictures of the pieces (data URLs), keyed `type|side`. */
type Pictures = Record<string, string>;

const MOVES: Record<
  "xiangqi" | "chess",
  { type: SetPieceType; zh: string; en: string }[]
> = {
  xiangqi: [
    {
      type: "K",
      zh: "帅 / 将：在九宫里走，一次横竖走一格；两个将帅不能在一条线上直接见面。",
      en: "General: stays in the palace, one step along a line; the two Generals may never face each other on an open line.",
    },
    {
      type: "A",
      zh: "仕 / 士：在九宫里斜着走一格。",
      en: "Advisor: stays in the palace, one step diagonally.",
    },
    {
      type: "B",
      zh: "相 / 象：斜着走两格（走「田」字），不能过河；「田」字中间有子就走不了。",
      en: "Elephant: two points diagonally, never across the river; blocked if the middle point is taken.",
    },
    {
      type: "N",
      zh: "马：先直走一格再斜走一格（走「日」字）；先走的那一格有子就走不了（蹩马腿）。",
      en: "Horse: one point straight, then one diagonally; blocked if the first point is taken.",
    },
    {
      type: "R",
      zh: "车：横着竖着走，多远都行。",
      en: "Chariot: any distance along a line.",
    },
    {
      type: "C",
      zh: "炮：走法和车一样；吃子时要隔着一个子跳过去。",
      en: "Cannon: moves like the chariot; to capture it jumps over exactly one piece.",
    },
    {
      type: "P",
      zh: "兵 / 卒：向前走一格；过了河以后也能横着走，但不能后退。",
      en: "Soldier: one step forward; after the river also sideways, never back.",
    },
  ],
  chess: [
    {
      type: "K",
      zh: "王：向任何方向走一格。王车易位、吃过路兵这些特别走法见规则页。",
      en: "King: one square in any direction. Castling and en passant: see the rules page.",
    },
    {
      type: "Q",
      zh: "后：横、竖、斜都能走，多远都行。",
      en: "Queen: any distance straight or diagonally.",
    },
    {
      type: "R",
      zh: "车：横着竖着走，多远都行。",
      en: "Rook: any distance straight.",
    },
    {
      type: "B",
      zh: "象：斜着走，多远都行。",
      en: "Bishop: any distance diagonally.",
    },
    {
      type: "N",
      zh: "马：走「L」形（两格加一格），可以跳过别的子。",
      en: "Knight: an L shape (two squares, then one), jumping over pieces.",
    },
    {
      type: "P",
      zh: "兵：向前走一格（第一步可以走两格），斜着向前吃子；走到底变成后、车、象或马。",
      en: "Pawn: one square forward (two at first), captures diagonally; at the far end it becomes a queen, rook, bishop or knight.",
    },
  ],
};

/** 「怎么走」: one line per piece, in the space under the discs. */
function MoveNotes({
  game,
  x,
  y,
  width,
}: {
  game: "xiangqi" | "chess";
  x: number;
  y: number;
  width: number;
}) {
  const rows = MOVES[game];
  const rowH = 118;
  reseed(51);
  return (
    <>
      <Text anchor="start" font={EN.brush} size={54} x={x} y={y}>
        {game === "xiangqi"
          ? "棋子怎么走 · How the pieces move"
          : "棋子怎么走 · How the pieces move"}
      </Text>
      <Rough
        d={[
          gen.line(
            x,
            y + 44,
            x + width,
            y + 44,
            o({ stroke: FAINT, strokeWidth: 3 })
          ),
        ]}
      />
      {rows.map((row, i) => {
        const cy = y + 110 + i * rowH;
        return (
          <g key={row.type}>
            <circle
              cx={x + 40}
              cy={cy + 20}
              fill="#ffffff"
              r={38}
              stroke={INK.r}
              strokeWidth={4}
            />
            {game === "xiangqi" ? (
              <Text
                fill={INK.r}
                font={ZH.brush}
                size={44}
                x={x + 40}
                y={cy + 22}
              >
                {xqChar(row.type, "r")}
              </Text>
            ) : (
              <ChessGlyph
                side="r"
                size={56}
                type={row.type as ChessPieceType}
                x={x + 40}
                y={cy + 20}
              />
            )}
            <Text anchor="start" font={ZH.hand} size={40} x={x + 100} y={cy}>
              {row.zh}
            </Text>
            <Text
              anchor="start"
              fill="#5c5470"
              size={36}
              x={x + 100}
              y={cy + 46}
            >
              {row.en}
            </Text>
          </g>
        );
      })}
    </>
  );
}

function PieceSheet({
  paper,
  game,
  title,
  sub,
  render,
  tips,
  notes = true,
}: {
  paper: Paper;
  game: "xiangqi" | "chess";
  title: string;
  sub: string;
  render: (disc: Disc, cx: number, cy: number, d: number) => ReactNode;
  tips: string[];
  /** How each piece moves, under the discs (when it fits). */
  notes?: boolean;
}) {
  const { w, h } = pageMm(paper);
  const W = w * U;
  const H = h * U;
  const step = game === "xiangqi" ? xiangqiStep(paper) : chessStep(paper);
  const dia = Math.round((game === "xiangqi" ? 0.88 : 0.84) * step);
  const gap = Math.round(0.16 * step);
  const cols = Math.floor((W - 2 * M + gap) / (dia + gap));
  const rowsPerSide = Math.ceil(16 / cols);
  const gridW = cols * dia + (cols - 1) * gap;
  const gx = (W - gridW) / 2;
  let y = M + HEADER_H + 40;
  const blocks: ReactNode[] = [];
  for (const side of ["r", "b"] as Side[]) {
    blocks.push(
      <Text
        anchor="start"
        fill={INK[side]}
        key={`l-${side}`}
        size={46}
        x={gx}
        y={y + 20}
      >
        {side === "r"
          ? game === "xiangqi"
            ? "红方 Red · 16"
            : "白方 White · 16"
          : game === "xiangqi"
            ? "黑方 Black · 16"
            : "黑方 Black · 16"}
      </Text>
    );
    y += 70;
    pieceList(game, side).forEach((disc, i) => {
      const cx = gx + (i % cols) * (dia + gap) + dia / 2;
      const cy = y + Math.floor(i / cols) * (dia + gap) + dia / 2;
      blocks.push(<g key={`${side}-${i}`}>{render(disc, cx, cy, dia)}</g>);
    });
    y += rowsPerSide * (dia + gap) + 30;
  }
  const notesH = 110 + MOVES[game].length * 118;
  const notesY = y + 60;
  const fits = notes && notesY + notesH < H - M - 160;
  return (
    <Page paper={paper}>
      <Header sub={sub} title={title} W={W} />
      {blocks}
      {fits && <MoveNotes game={game} width={gridW} x={gx} y={notesY} />}
      <Footer H={H} lines={tips} W={W} />
    </Page>
  );
}

const CUT_TIPS = [
  "沿着圆圈剪下来。贴在硬纸板或瓶盖上，棋子更好拿。",
  "Cut along the circles. Glue them onto card or bottle caps to make them sturdy.",
];

function DiscRing({
  cx,
  cy,
  dia,
  side,
  dashed = false,
}: {
  cx: number;
  cy: number;
  dia: number;
  side: Side;
  dashed?: boolean;
}) {
  reseed(Math.round(cx * 7 + cy * 13));
  const d = [
    gen.circle(
      cx,
      cy,
      dia,
      o({ stroke: dashed ? FAINT : INK[side], strokeWidth: 7, roughness: 0.8 })
    ),
  ];
  return <Rough d={d} />;
}

function ClassicXiangqiDisc(
  { type, side }: Disc,
  cx: number,
  cy: number,
  dia: number
) {
  reseed(Math.round(cx * 3 + cy * 5));
  const inner = [
    gen.circle(
      cx,
      cy,
      dia * 0.8,
      o({ stroke: INK[side], strokeWidth: 3, roughness: 0.6 })
    ),
  ];
  return (
    <>
      <circle cx={cx} cy={cy} fill="#ffffff" r={dia / 2} />
      <DiscRing cx={cx} cy={cy} dia={dia} side={side} />
      <Rough d={inner} />
      <Text
        fill={INK[side]}
        font={pieceFont(type, side)}
        size={dia * 0.5}
        x={cx}
        y={cy + dia * 0.02}
      >
        {xqChar(type, side)}
      </Text>
    </>
  );
}

function ClassicChessDisc(
  { type, side }: Disc,
  cx: number,
  cy: number,
  dia: number
) {
  return (
    <>
      <circle cx={cx} cy={cy} fill="#ffffff" r={dia / 2} />
      <DiscRing cx={cx} cy={cy} dia={dia} side={side} />
      <ChessGlyph
        side={side}
        size={dia * 0.7}
        type={type as ChessPieceType}
        x={cx}
        y={cy}
      />
    </>
  );
}

function PictureDisc(
  pictures: Pictures,
  game: "xiangqi" | "chess",
  { type, side }: Disc,
  cx: number,
  cy: number,
  dia: number
) {
  const href = pictures[`${type}|${side}`];
  const id = `clip-${Math.round(cx)}-${Math.round(cy)}`;
  const br = dia * 0.17;
  const bx = cx + dia * 0.33;
  const by = cy + dia * 0.33;
  return (
    <>
      <defs>
        <clipPath id={id}>
          <circle cx={cx} cy={cy} r={dia / 2 - 4} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} fill="#ffffff" r={dia / 2} />
      {href && (
        <image
          clipPath={`url(#${id})`}
          height={dia}
          href={href}
          preserveAspectRatio="xMidYMid meet"
          width={dia}
          x={cx - dia / 2}
          y={cy - dia / 2 - dia * 0.02}
        />
      )}
      <DiscRing cx={cx} cy={cy} dia={dia} side={side} />
      {/* which piece it is, in a little badge */}
      <circle
        cx={bx}
        cy={by}
        fill="#ffffff"
        r={br}
        stroke={INK[side]}
        strokeWidth={3}
      />
      {game === "xiangqi" ? (
        <Text
          fill={INK[side]}
          font={pieceFont(type, side)}
          size={br * 1.35}
          x={bx}
          y={by + br * 0.06}
        >
          {xqChar(type, side)}
        </Text>
      ) : (
        <ChessGlyph
          side={side}
          size={br * 1.6}
          type={type as ChessPieceType}
          x={bx}
          y={by}
        />
      )}
    </>
  );
}

/** A set's characters (with an optional dress-up theme) as JPEG data URLs. */
async function characterPictures(
  set: BuiltinArtId,
  types: readonly SetPieceType[],
  theme?: string
): Promise<Pictures> {
  const def = await loadSet(set);
  const out: Pictures = {};
  // ≈ 300 dpi on an 18 mm disc
  const S = 260;
  const dress = theme ? DECOR_THEMES.find((t) => t.id === theme) : undefined;
  for (const side of ["r", "b"] as Side[])
    for (const type of types) {
      const c = document.createElement("canvas");
      c.width = S;
      c.height = S;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, S, S);
      // the character a little larger than on the board: it fills the disc
      ctx.save();
      ctx.translate(-S * 0.09, -S * 0.02);
      ctx.scale(1.18, 1.18);
      drawCutout(ctx, characterCutout(def, type, side), S);
      if (dress)
        drawStickers(ctx, applyTheme(dress, type, builtinDesign(set)), side, S);
      ctx.restore();
      out[`${type}|${side}`] = c.toDataURL("image/jpeg", 0.8);
    }
  return out;
}

// ---------------------------------------------------------------- stickers

const stickerUrls = new Map<string, string>();

function stickerUrl(id: StickerId) {
  let u = stickerUrls.get(id);
  if (!u) {
    const { front } = stickerCanvases(id, STICKER_INFO[id].color);
    const c = document.createElement("canvas");
    c.width = 300;
    c.height = 300;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 300, 300);
    ctx.drawImage(front, 0, 0, 300, 300);
    u = c.toDataURL("image/jpeg", 0.88);
    stickerUrls.set(id, u);
  }
  return u;
}

function StickerImage({
  id,
  x,
  y,
  size,
  anchor,
}: {
  id: StickerId;
  x: number;
  y: number;
  size: number;
  anchor: "start" | "end";
}) {
  // (the print page renders in the browser only: ssr false)
  const href = stickerUrl(id);
  return (
    <image
      height={size}
      href={href}
      width={size}
      x={anchor === "end" ? x - size : x}
      y={y}
    />
  );
}

// ---------------------------------------------------------------- coloring

function ColoringSheet({
  paper,
  game,
  set,
  types,
  title,
  pictures,
}: {
  paper: Paper;
  game: "xiangqi" | "chess";
  set: BuiltinArtId;
  types: readonly SetPieceType[];
  title: string;
  pictures: Pictures;
}) {
  const { w, h } = pageMm(paper);
  const W = w * U;
  const H = h * U;
  const zh = getIntlayer("piece-sets", "zh").sets[set];
  const en = getIntlayer("piece-sets", "en").sets[set];
  const cells = [...types, null];
  const cols = 2;
  const rows = Math.ceil(cells.length / cols);
  const top = M + HEADER_H + 20;
  const bottom = H - M - 150;
  const cw = (W - 2 * M) / cols;
  const ch = (bottom - top) / rows;
  reseed(71);
  return (
    <Page paper={paper}>
      <Header
        sub={`${String(zh.name)} · ${String(en.name)}`}
        title={title}
        W={W}
      />
      {cells.map((type, i) => {
        const cx = M + (i % cols) * cw;
        const cy = top + Math.floor(i / cols) * ch;
        const piece = !type
          ? ""
          : game === "xiangqi"
            ? `${xqChar(type, "r")} ${NAMES_EN[type].xiangqi}`
            : `${CHESS_ZH[type as ChessPieceType]} ${NAMES_EN[type].chess}`;
        const label = type
          ? `${piece} · ${String((zh.characters as Record<string, unknown>)[type] ?? "")} ${String((en.characters as Record<string, unknown>)[type] ?? "")}`
          : "画一个你自己的 · Draw your own!";
        const href = type ? pictures[`${type}|r`] : null;
        const boxH = ch - 90;
        return (
          <g key={i}>
            <Rough
              d={[
                gen.rectangle(
                  cx + 20,
                  cy + 10,
                  cw - 40,
                  ch - 30,
                  o({ stroke: FAINT, strokeWidth: 3, roughness: 1.2 })
                ),
              ]}
            />
            {href && (
              <image
                height={boxH - 40}
                href={href}
                preserveAspectRatio="xMidYMid meet"
                width={cw - 100}
                x={cx + 50}
                y={cy + 40}
              />
            )}
            <Text
              font={type ? EN.hand : EN.brush}
              size={44}
              x={cx + cw / 2}
              y={cy + ch - 60}
            >
              {label}
            </Text>
          </g>
        );
      })}
      <Footer
        H={H}
        lines={[
          "用彩色铅笔涂上颜色。涂好了，也可以拍张照片放进纸上谈兵的棋子工坊。",
          "Color them in. Then take a photo and put it in the Paper Generals Piece Workshop.",
        ]}
        W={W}
      />
    </Page>
  );
}

async function lineArtPictures(
  set: BuiltinArtId,
  types: readonly SetPieceType[]
): Promise<Pictures> {
  const def = await loadSet(set);
  const out: Pictures = {};
  for (const type of types) {
    const c = characterLineArt(def, type, "r", 900);
    out[`${type}|r`] = c.toDataURL("image/png");
  }
  return out;
}

// ---------------------------------------------------------------- templates

const NAMES_EN: Record<SetPieceType, { xiangqi: string; chess: string }> = {
  K: { xiangqi: "General", chess: "King" },
  A: { xiangqi: "Advisor", chess: "" },
  B: { xiangqi: "Elephant", chess: "Bishop" },
  N: { xiangqi: "Horse", chess: "Knight" },
  R: { xiangqi: "Chariot", chess: "Rook" },
  C: { xiangqi: "Cannon", chess: "" },
  P: { xiangqi: "Soldier", chess: "Pawn" },
  Q: { xiangqi: "", chess: "Queen" },
  G: { xiangqi: "", chess: "" },
  S: { xiangqi: "", chess: "" },
  L: { xiangqi: "", chess: "" },
};
const CHESS_ZH: Record<ChessPieceType, string> = {
  K: "王",
  Q: "后",
  R: "车",
  B: "象",
  N: "马",
  P: "兵",
};

function BlankDisc(
  game: "xiangqi" | "chess",
  { type, side }: Disc,
  cx: number,
  cy: number,
  dia: number
) {
  const label =
    game === "xiangqi"
      ? `${xqChar(type, side)} ${NAMES_EN[type].xiangqi}`
      : `${CHESS_ZH[type as ChessPieceType]} ${NAMES_EN[type].chess}`;
  return (
    <>
      <DiscRing cx={cx} cy={cy} dashed dia={dia} side={side} />
      <Text
        fill={side === "r" ? "#d9a294" : "#a2abd9"}
        size={dia * 0.12}
        x={cx}
        y={cy + dia * 0.27}
      >
        {label}
      </Text>
    </>
  );
}

function BigBlankSheet({ paper }: { paper: Paper }) {
  const { w, h } = pageMm(paper);
  const W = w * U;
  const H = h * U;
  const cols = 2;
  const rows = 3;
  const top = M + HEADER_H + 30;
  const bottom = H - M - 220;
  const cw = (W - 2 * M) / cols;
  const ch = (bottom - top) / rows;
  const dia = Math.min(cw, ch) - 70;
  reseed(91);
  return (
    <Page paper={paper}>
      <Header
        sub="画大一点，拍照放进工坊 · Draw big, then put a photo in the workshop"
        title="画你的棋子 · Draw your pieces"
        W={W}
      />
      {Array.from({ length: cols * rows }, (_, i) => {
        const cx = M + (i % cols) * cw + cw / 2;
        const cy = top + Math.floor(i / cols) * ch + ch / 2;
        return (
          <Rough
            d={[
              gen.circle(
                cx,
                cy,
                dia,
                o({ stroke: FAINT, strokeWidth: 5, roughness: 1 })
              ),
            ]}
            key={i}
          />
        );
      })}
      <Footer
        H={H}
        lines={[
          "画好以后拍张照片。在纸上谈兵的「棋子工坊」里选一个棋子，点「＋ 添加图片」，",
          "把照片放进去，裁一裁、擦掉背景，就成了你自己的棋子。",
          "Take a photo of your drawing. In the Paper Generals Piece Workshop, pick a piece,",
          "tap “+ Add image”, then crop it and erase the background: it's your own piece now.",
        ]}
        W={W}
      />
    </Page>
  );
}

// ---------------------------------------------------------------- certificates

const CERT_WORDS = {
  zh: {
    title: "棋艺小证书",
    xiangqi: {
      subtitle: "纸上谈兵 · 中国象棋",
      body: "________________ 同学：\n学会了中国象棋七种棋子的走法，\n懂得将军和将死，还和家人、同学下了一盘棋。\n特发此证，继续加油！",
    },
    chess: {
      subtitle: "纸上谈兵 · 国际象棋",
      body: "________________ 同学：\n学会了国际象棋六种棋子的走法，\n懂得将军和将死，还和家人、同学下了一盘棋。\n特发此证，继续加油！",
    },
    teachers: "老师 / 家长：______________",
    date: "日期：____________",
    stamp: "真棒",
  },
  en: {
    title: "Certificate",
    xiangqi: {
      subtitle: "Paper Generals · Xiangqi (Chinese chess)",
      body: "This certifies that ________________\nknows how all seven pieces move,\nhow to give check and checkmate,\nand played a game with family or friends.\nWell done, keep playing!",
    },
    chess: {
      subtitle: "Paper Generals · Chess",
      body: "This certifies that ________________\nknows how all six pieces move,\nhow to give check and checkmate,\nand played a game with family or friends.\nWell done, keep playing!",
    },
    teachers: "Teacher / parent: ______________",
    date: "Date: ____________",
    stamp: "GREAT!",
  },
} as const;

async function certificatePicture(
  game: "xiangqi" | "chess",
  lang: "zh" | "en"
) {
  const words = CERT_WORDS[lang];
  const canvas = document.createElement("canvas");
  await drawCertificate(
    canvas,
    {
      title: words.title,
      subtitle: words[game].subtitle,
      body: words[game].body,
      teachers: words.teachers,
      date: words.date,
      stamp: words.stamp,
    },
    lang,
    { scale: 2, print: true }
  );
  return canvas.toDataURL("image/jpeg", 0.86);
}

function CertificateSheet({
  paper,
  picture,
}: {
  paper: Paper;
  picture?: string;
}) {
  const { w, h } = pageMm(paper, true);
  const W = w * U;
  const H = h * U;
  const m = 80;
  const k = Math.min((W - 2 * m) / CERT_W, (H - 2 * m) / CERT_H);
  const iw = CERT_W * k;
  const ih = CERT_H * k;
  return (
    <Page landscape paper={paper}>
      {picture && (
        <image
          height={ih}
          href={picture}
          width={iw}
          x={(W - iw) / 2}
          y={(H - ih) / 2}
        />
      )}
    </Page>
  );
}

// ---------------------------------------------------------------- the sheets

/** Which pictures a sheet needs before it can print. */
async function picturesFor(
  sheet: string,
  lang: "zh" | "en"
): Promise<Pictures> {
  const XQ: SetPieceType[] = ["K", "A", "B", "N", "R", "C", "P"];
  const CH: SetPieceType[] = ["K", "Q", "R", "B", "N", "P"];
  switch (sheet) {
    case "xiangqi-forest":
      return characterPictures("forest", XQ);
    case "chess-forest":
      return characterPictures("forest", CH);
    case "xiangqi-heroes-festive":
      return characterPictures("heroes", XQ, "spring-festival");
    case "coloring-heroes":
      return lineArtPictures("heroes", XQ);
    case "coloring-dinos":
      return lineArtPictures("dinos", CH);
    case "certificate-xiangqi":
    case "certificate-chess":
      return {
        cert: await certificatePicture(
          sheet === "certificate-chess" ? "chess" : "xiangqi",
          lang
        ),
      };
    default:
      return {};
  }
}

/**
 * Sheets drawn elsewhere (the cheat sheets, cheat-sheets.tsx: they use
 * this file's drawing kit, so this file can't import them): the dev page
 * passes them in.
 */
export interface ExtraSheets {
  /** The sheet, or null when it isn't one of these. */
  render: (sheet: string, paper: Paper) => ReactNode | null;
  /** Wait for what the sheet needs before it is drawn (fonts). */
  prepare: (sheet: string) => Promise<void>;
}

function Sheet({
  sheet,
  paper,
  pictures,
  extra,
}: {
  sheet: string;
  paper: Paper;
  pictures: Pictures;
  extra?: ExtraSheets;
}) {
  switch (sheet) {
    case "xiangqi-board":
      return <XiangqiBoard paper={paper} />;
    case "xiangqi-board-festive":
      return <XiangqiBoard festive paper={paper} />;
    case "chess-board":
      return <ChessBoard paper={paper} />;
    case "xiangqi-classic":
      return (
        <PieceSheet
          game="xiangqi"
          paper={paper}
          render={ClassicXiangqiDisc}
          sub="经典棋子 · Classic pieces"
          tips={CUT_TIPS}
          title="中国象棋棋子 · Xiangqi pieces"
        />
      );
    case "xiangqi-forest":
      return (
        <PieceSheet
          game="xiangqi"
          paper={paper}
          render={(disc, x, y, d) =>
            PictureDisc(pictures, "xiangqi", disc, x, y, d)
          }
          sub="森林套装：小圆圈里的字告诉你它是哪个棋子 · Forest Friends: the little badge tells you which piece it is"
          tips={CUT_TIPS}
          title="中国象棋棋子 · Xiangqi pieces"
        />
      );
    case "xiangqi-heroes-festive":
      return (
        <PieceSheet
          game="xiangqi"
          paper={paper}
          render={(disc, x, y, d) =>
            PictureDisc(pictures, "xiangqi", disc, x, y, d)
          }
          sub="古风小将 · 春节装扮 · Little Warriors, dressed for the New Year"
          tips={CUT_TIPS}
          title="新春棋子 · New Year pieces"
        />
      );
    case "chess-classic":
      return (
        <PieceSheet
          game="chess"
          paper={paper}
          render={ClassicChessDisc}
          sub="经典棋子 · Classic pieces"
          tips={CUT_TIPS}
          title="国际象棋棋子 · Chess pieces"
        />
      );
    case "chess-forest":
      return (
        <PieceSheet
          game="chess"
          paper={paper}
          render={(disc, x, y, d) =>
            PictureDisc(pictures, "chess", disc, x, y, d)
          }
          sub="森林套装：小圆圈里的图告诉你它是哪个棋子 · Forest Friends: the little badge tells you which piece it is"
          tips={CUT_TIPS}
          title="国际象棋棋子 · Chess pieces"
        />
      );
    case "coloring-heroes":
      return (
        <ColoringSheet
          game="xiangqi"
          paper={paper}
          pictures={pictures}
          set="heroes"
          title="涂一涂 · Color me!"
          types={["K", "A", "B", "N", "R", "C", "P"]}
        />
      );
    case "coloring-dinos":
      return (
        <ColoringSheet
          game="chess"
          paper={paper}
          pictures={pictures}
          set="dinos"
          title="涂一涂 · Color me!"
          types={["K", "Q", "R", "B", "N", "P"]}
        />
      );
    case "blank-xiangqi":
      return (
        <PieceSheet
          game="xiangqi"
          paper={paper}
          render={(disc, x, y, d) => BlankDisc("xiangqi", disc, x, y, d)}
          sub="在圆圈里画上你的棋子 · Draw your own piece in each circle"
          tips={[
            "和打印的棋盘一样大：画好、剪下来，就能在棋盘上下。",
            "Same size as the printed board: draw, cut out and play.",
          ]}
          title="空白象棋棋子 · Blank xiangqi pieces"
        />
      );
    case "blank-chess":
      return (
        <PieceSheet
          game="chess"
          paper={paper}
          render={(disc, x, y, d) => BlankDisc("chess", disc, x, y, d)}
          sub="在圆圈里画上你的棋子 · Draw your own piece in each circle"
          tips={[
            "和打印的棋盘一样大：画好、剪下来，就能在棋盘上下。",
            "Same size as the printed board: draw, cut out and play.",
          ]}
          title="空白国际象棋棋子 · Blank chess pieces"
        />
      );
    case "blank-big":
      return <BigBlankSheet paper={paper} />;
    case "certificate-xiangqi":
    case "certificate-chess":
      return <CertificateSheet paper={paper} picture={pictures.cert} />;
    default:
      return extra?.render(sheet, paper) ?? null;
  }
}

declare global {
  interface Window {
    /** Set when the sheets are drawn and their fonts loaded (scripts/printables.mjs). */
    __pgPrint?: { ready: boolean; pages: number };
  }
}

/** All the sheets of one printable, page after page. */
export function PrintSheets({
  sheets,
  paper,
  lang,
  preview = false,
  extra,
}: {
  sheets: readonly string[];
  paper: Paper;
  lang: "zh" | "en";
  /** Sheets drawn by other files (the cheat sheets). */
  extra?: ExtraSheets;
  /** Pages side by side (the preview picture). */
  preview?: boolean;
}) {
  const [pictures, setPictures] = useState<Pictures | null>(null);
  useEffect(() => {
    let live = true;
    window.__pgPrint = { ready: false, pages: sheets.length };
    void (async () => {
      await Promise.all([loadExtFonts(), loadPrintFonts()]);
      const all: Pictures = {};
      for (const sheet of sheets) {
        Object.assign(all, await picturesFor(sheet, lang));
        await extra?.prepare(sheet);
      }
      if (live) setPictures(all);
    })();
    return () => {
      live = false;
    };
  }, [sheets, lang]);
  useEffect(() => {
    if (!pictures) return;
    let live = true;
    void (async () => {
      // every face the text uses, for exactly its characters
      const loads: Promise<unknown>[] = [];
      // (one family at a time: load() with a whole stack may stop at the
      // first family that covers some of the text)
      document.querySelectorAll(".pg-print-page text").forEach((el) => {
        const stack = el.getAttribute("font-family");
        const text = el.textContent;
        if (stack && text)
          for (const family of stack.split(","))
            loads.push(
              document.fonts.load(`40px ${family.trim()}`, text).catch(() => [])
            );
      });
      await Promise.all(loads);
      await document.fonts.ready;
      // the pictures decoded
      await Promise.all(
        [...document.querySelectorAll(".pg-print-page image")].map(
          (img) =>
            new Promise<void>((resolve) => {
              const i = new Image();
              i.onload = () => resolve();
              i.onerror = () => resolve();
              i.src = img.getAttribute("href") ?? "";
            })
        )
      );
      if (live) window.__pgPrint = { ready: true, pages: sheets.length };
    })();
    return () => {
      live = false;
    };
  }, [pictures, sheets]);
  return (
    <div className={preview ? "pg-print-preview" : undefined} id="pg-print">
      {pictures &&
        sheets.map((sheet) => (
          <Sheet
            extra={extra}
            key={sheet}
            paper={paper}
            pictures={pictures}
            sheet={sheet}
          />
        ))}
    </div>
  );
}
