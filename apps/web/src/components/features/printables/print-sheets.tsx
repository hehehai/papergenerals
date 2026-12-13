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
  type SetPieceType,
  type Side,
} from "@papergenerals/game";
import { getIntlayer } from "intlayer";
import { type ReactNode, useEffect, useState } from "react";
import { drawCutout } from "@/game/cutout";
import { loadSet } from "@/game/sets";
import { characterCutout, characterLineArt } from "@/game/sets/cutout";
import { drawStickers } from "@/game/stickers";
import { applyTheme, DECOR_THEMES } from "@/game/stickers/themes";
import { loadExtFonts } from "@/lib/ext-fonts";
import type { Paper } from "@/content/printables";
import { CERT_H, CERT_W, drawCertificate } from "../learn/certificate-art";
import {
  boardStep,
  HEADER_H,
  ChessGlyph,
  EN,
  FAINT,
  Footer,
  type Game,
  gen,
  Header,
  INK,
  M,
  o,
  Page,
  pageSize,
  pieceFont,
  reseed,
  Rough,
  SITE,
  Text,
  xqChar,
  ZH,
} from "./print-svg";
import { ChessGrid, XiangqiGrid } from "./print-boards";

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

function XiangqiBoard({
  paper,
  festive = false,
}: {
  paper: Paper;
  festive?: boolean;
}) {
  const { W, H } = pageSize(paper);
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
      <XiangqiGrid festive={festive} W={W} H={H} />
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

function ChessBoard({ paper }: { paper: Paper }) {
  const { W, H } = pageSize(paper);
  return (
    <Page paper={paper}>
      <Header
        sub="打印、剪下，就能下 · Print, cut out and play"
        title="国际象棋 · Chess"
        W={W}
      />
      <ChessGrid W={W} H={H} />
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
function pieceList(game: Game, side: Side): Disc[] {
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

const MOVES: Record<Game, { type: SetPieceType; zh: string; en: string }[]> = {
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
  game: Game;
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
  game: Game;
  title: string;
  sub: string;
  render: (disc: Disc, cx: number, cy: number, d: number) => ReactNode;
  tips: string[];
  /** How each piece moves, under the discs (when it fits). */
  notes?: boolean;
}) {
  const { W, H } = pageSize(paper);
  const step = boardStep(game, W, H);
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
  game: Game,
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
  game: Game;
  set: BuiltinArtId;
  types: readonly SetPieceType[];
  title: string;
  pictures: Pictures;
}) {
  const { W, H } = pageSize(paper);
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
  game: Game,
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
  const { W, H } = pageSize(paper);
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

async function certificatePicture(game: Game, lang: "zh" | "en") {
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
  const { W, H } = pageSize(paper, true);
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
 * Sheets drawn elsewhere (the cheat sheets, cheat-sheets.tsx): the dev page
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
