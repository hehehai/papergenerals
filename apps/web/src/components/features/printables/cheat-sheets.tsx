/**
 * The one-page cheat sheets of /printables/chess-cheat-sheet (sheets
 * `cheat-<chess|xiangqi>-<zh|en>`; drawn by the dev page /dev/print like
 * every printable, docs/内容页开发.md §9). One page per game and language:
 * each piece with a little board of where it can go and its usual point
 * value, then the special rules. The words printed here are written in
 * both languages in this file (like print-sheets.tsx: excluded from the
 * i18n check); they say the same as /rules/chess, /rules/xiangqi and
 * /chess-piece-values.
 *
 * Lines are wrapped by measuring the text with the print fonts (they are
 * loaded before the sheets are drawn).
 */
import type { ChessPieceType, SetPieceType } from "@papergenerals/game";
import type { ReactNode } from "react";
import type { Paper } from "@/content/printables";
import {
  ChessGlyph,
  EN,
  FAINT,
  gen,
  INK,
  M,
  o,
  Page,
  PENCIL,
  pageMm,
  pieceFont,
  reseed,
  Rough,
  Text,
  U,
  xqChar,
  ZH,
} from "./print-sheets";

type Game = "chess" | "xiangqi";
type Lang = "zh" | "en";

const SHEETS = ["chess", "xiangqi"].flatMap((g) =>
  ["zh", "en"].map((l) => `cheat-${g}-${l}`)
);

export const isCheatSheet = (sheet: string) => SHEETS.includes(sheet);

/** For PrintSheets (`extra`): the dev page /dev/print passes this in. */
export const CHEAT_SHEETS = {
  render: (sheet: string, paper: Paper) =>
    isCheatSheet(sheet) ? <CheatSheet paper={paper} sheet={sheet} /> : null,
  prepare: async (sheet: string) => {
    if (isCheatSheet(sheet)) await loadCheatFonts();
  },
};

/**
 * Lines are wrapped by measuring with the print faces, so they must be
 * loaded before the sheet is drawn (print-sheets.tsx waits for this like
 * for a sheet's pictures).
 */
export async function loadCheatFonts() {
  const sample = "Abc 王后车象马兵帅仕相炮卒 0123";
  const families = [
    '"Caveat"',
    '"Caveat Brush"',
    '"PG Print brush"',
    '"PG Print cute"',
    '"Ma Shan Zheng"',
    '"ZCOOL KuaiLe"',
  ];
  await Promise.all(
    families.map((f) =>
      document.fonts.load(`44px ${f}`, sample).catch(() => [])
    )
  );
  await document.fonts.ready;
}

// (not print-sheets' SITE: that module imports this one, so its
// constants aren't there yet while this file's top level runs)
const SITE = "papergenerals.com";
const BLUE = "#2f5bd3";
const ORANGE = "#e07a00";
const SQUARE_DARK = "#e4ded3";

// ---------------------------------------------------------------- words

interface PieceRow {
  type: SetPieceType;
  name: Record<Lang, string>;
  value: Record<Lang, string>;
  move: Record<Lang, string>;
}

const CHESS_ROWS: PieceRow[] = [
  {
    type: "K",
    name: { zh: "王", en: "King" },
    value: { zh: "无价", en: "priceless" },
    move: {
      zh: "向任何方向走一格。不能走到被攻击的格子。王被将死就输了。",
      en: "One square in any direction, never onto an attacked square. If your king is checkmated, you lose.",
    },
  },
  {
    type: "Q",
    name: { zh: "后", en: "Queen" },
    value: { zh: "9 分", en: "9 points" },
    move: {
      zh: "横、竖、斜都能走，几格都行，不能跳过别的子。最强的棋子。",
      en: "Any distance straight or diagonally, but never jumping. The strongest piece.",
    },
  },
  {
    type: "R",
    name: { zh: "车", en: "Rook" },
    value: { zh: "5 分", en: "5 points" },
    move: {
      zh: "横着、竖着走，几格都行，不能跳过别的子。",
      en: "Any distance straight up, down or across, never jumping.",
    },
  },
  {
    type: "B",
    name: { zh: "象", en: "Bishop" },
    value: { zh: "3 分", en: "3 points" },
    move: {
      zh: "斜着走，几格都行。一辈子只走同一种颜色的格子。",
      en: "Any distance diagonally, so it always stays on one colour.",
    },
  },
  {
    type: "N",
    name: { zh: "马", en: "Knight" },
    value: { zh: "3 分", en: "3 points" },
    move: {
      zh: "走 L 形：直走两格再拐一格。能跳过别的子，没有蹩马腿。",
      en: "An L: two squares straight, then one to the side. The only piece that jumps over others.",
    },
  },
  {
    type: "P",
    name: { zh: "兵", en: "Pawn" },
    value: { zh: "1 分", en: "1 point" },
    move: {
      zh: "向前走一格，第一步可以走两格；斜着向前一格吃子；不能后退。",
      en: "One square forward (two on its first move); captures one square diagonally forward; never backward.",
    },
  },
];

const XIANGQI_ROWS: PieceRow[] = [
  {
    type: "K",
    name: { zh: "帅 / 将", en: "General" },
    value: { zh: "无价", en: "priceless" },
    move: {
      zh: "在九宫里横竖走一格。两个将帅不能在同一条竖线上直接见面。",
      en: "One point along a line, inside the palace. The two Generals may never face each other on an open file.",
    },
  },
  {
    type: "A",
    name: { zh: "仕 / 士", en: "Advisor" },
    value: { zh: "2 分", en: "2 points" },
    move: {
      zh: "在九宫里斜着走一格。",
      en: "One point diagonally, inside the palace.",
    },
  },
  {
    type: "B",
    name: { zh: "相 / 象", en: "Elephant" },
    value: { zh: "2 分", en: "2 points" },
    move: {
      zh: "斜走两格（走「田」字），不能过河；「田」字中心有子就走不了（塞象眼）。",
      en: "Two points diagonally, never across the river; blocked if the point in between is taken.",
    },
  },
  {
    type: "N",
    name: { zh: "马", en: "Horse" },
    value: { zh: "4 分", en: "4 points" },
    move: {
      zh: "先直走一格再斜走一格（走「日」字）；直走的那一格有子就走不了（蹩马腿）。",
      en: "One point straight, then one diagonally outward; blocked if the first point is taken.",
    },
  },
  {
    type: "R",
    name: { zh: "车", en: "Chariot" },
    value: { zh: "9 分", en: "9 points" },
    move: {
      zh: "横着、竖着走，几格都行。最强的棋子。",
      en: "Any distance along a line. The strongest piece.",
    },
  },
  {
    type: "C",
    name: { zh: "炮", en: "Cannon" },
    value: { zh: "4 分", en: "4 points" },
    move: {
      zh: "不吃子时和车一样走；吃子时要隔着一个子（炮架）跳过去。",
      en: "Moves like a chariot; to capture it jumps over exactly one piece (the screen).",
    },
  },
  {
    type: "P",
    name: { zh: "兵 / 卒", en: "Soldier" },
    value: { zh: "1 分，过河 2 分", en: "1 point, 2 across the river" },
    move: {
      zh: "向前走一格；过了河也能横着走；永远不能后退。",
      en: "One point forward; after the river also sideways; never backward.",
    },
  },
];

interface Rule {
  title: Record<Lang, string>;
  text: Record<Lang, string>;
}

const CHESS_RULES: Rule[] = [
  {
    title: { zh: "怎么赢", en: "How to win" },
    text: {
      zh: "将死对方的王：王被将军，而且怎么走都解不了。",
      en: "Checkmate the other king: it is in check and nothing can get it out.",
    },
  },
  {
    title: { zh: "将军", en: "Check" },
    text: {
      zh: "王被攻击时必须马上解围：王走开、挡住，或者吃掉将军的子。",
      en: "A king under attack must escape at once: move it, block, or capture the attacker.",
    },
  },
  {
    title: { zh: "王车易位", en: "Castling" },
    text: {
      zh: "王向车走两格，车跳到王的另一边。王和车都没动过、中间没有子、王没被将军，也不经过、不落在被攻击的格子。",
      en: "The king moves two squares towards a rook, which jumps to its other side. Neither has moved, nothing in between, the king is not in check and doesn't pass through or land on an attacked square.",
    },
  },
  {
    title: { zh: "吃过路兵", en: "En passant" },
    text: {
      zh: "对方的兵第一次走两格、停在你的兵旁边，你可以马上斜着吃掉它，就像它只走了一格。只有紧接着那一步可以。",
      en: "If an enemy pawn moves two squares and lands beside your pawn, you may capture it diagonally as if it had moved one — on your very next move only.",
    },
  },
  {
    title: { zh: "升变", en: "Promotion" },
    text: {
      zh: "兵走到最后一行，必须变成后、车、象或马（通常选后）。",
      en: "A pawn reaching the last row becomes a queen, rook, bishop or knight (usually a queen).",
    },
  },
  {
    title: { zh: "和棋", en: "Draws" },
    text: {
      zh: "逼和（没被将军却一步棋也走不了）、双方同意、谁也不可能将死对方、同一局面出现三次、双方各走 50 步不吃子也不动兵。",
      en: "Stalemate (not in check but no legal move), agreement, nobody can checkmate, the same position three times, or 50 moves each without a capture or pawn move.",
    },
  },
  {
    title: { zh: "摆棋", en: "Setting up" },
    text: {
      zh: "右下角是白格；后站在和自己同色的格子上（白后 d1，黑后 d8）。白方先走。",
      en: "A light square in the right-hand corner; each queen on her own colour (white d1, black d8). White moves first.",
    },
  },
  {
    title: { zh: "开局三件事", en: "Opening tips" },
    text: {
      zh: "抢中心（e4、d4）；先出马和象；早点王车易位。走之前问一句：对方下一步能吃我什么？",
      en: "Take the center (e4, d4); bring out knights and bishops; castle early. Before each move ask: what can my opponent take next?",
    },
  },
];

const XIANGQI_RULES: Rule[] = [
  {
    title: { zh: "怎么赢", en: "How to win" },
    text: {
      zh: "将死对方的将（帅）；或者让对方一步棋也走不了（困毙）——象棋里没棋走就算输。",
      en: "Checkmate the other General — or leave the other side with no legal move at all: in xiangqi that loses too.",
    },
  },
  {
    title: { zh: "将军", en: "Check" },
    text: {
      zh: "将帅被攻击时必须马上解围：走开、挡住，或者吃掉将军的子。不能走一步让自己被将军。",
      en: "A General under attack must escape at once: move, block or capture. You may never leave your own General in check.",
    },
  },
  {
    title: { zh: "将帅不能见面", en: "Flying General" },
    text: {
      zh: "两个将帅在同一条竖线上、中间一个子也没有，是不允许的。",
      en: "The two Generals may never stand on the same file with nothing between them.",
    },
  },
  {
    title: { zh: "河界和九宫", en: "River and palace" },
    text: {
      zh: "中间的河把棋盘分成两半：相不能过河，兵过河以后能横走。将帅和仕只能待在九宫里。",
      en: "The river splits the board: elephants never cross it, soldiers gain a sideways step after it. Generals and advisors stay in the palace.",
    },
  },
  {
    title: { zh: "长将", en: "Perpetual check" },
    text: {
      zh: "一直将军、不肯变着，按规则判负。",
      en: "Checking over and over without changing your move loses.",
    },
  },
  {
    title: { zh: "摆棋", en: "Setting up" },
    text: {
      zh: "棋子放在线的交叉点上。底线：车马相仕帅仕相马车；炮在第三条线，兵卒在第四条线（从自己这边数）。红方先走。",
      en: "Pieces stand on the points. Back row: chariot, horse, elephant, advisor, General, advisor, elephant, horse, chariot; cannons on the third line, soldiers on the fourth. Red moves first.",
    },
  },
  {
    title: { zh: "开局小提示", en: "Opening tips" },
    text: {
      zh: "早点把车、马、炮走出来，别让车一直闷在角落；当头炮（炮走到中间）很常见。走之前问一句：对方下一步能吃我什么？",
      en: "Bring out chariots, horses and cannons early — don't leave a chariot stuck in the corner. Before each move ask: what can my opponent take next?",
    },
  },
];

const WORDS = {
  chess: {
    title: { zh: "国际象棋一页纸速查", en: "Chess cheat sheet" },
    sub: {
      zh: "棋子怎么走 · 值几分 · 特殊规则",
      en: "How the pieces move · what they're worth · the special rules",
    },
    rules: {
      zh: `完整规则：${SITE}/zh/rules/chess`,
      en: `Full rules: ${SITE}/rules/chess`,
    },
  },
  xiangqi: {
    title: { zh: "中国象棋一页纸速查", en: "Xiangqi cheat sheet" },
    sub: {
      zh: "棋子怎么走 · 值几分 · 特殊规则",
      en: "Chinese chess: how the pieces move · what they're worth · the rules",
    },
    rules: {
      zh: `完整规则：${SITE}/zh/rules/xiangqi`,
      en: `Full rules: ${SITE}/rules/xiangqi`,
    },
  },
  pieces: {
    zh: "棋子怎么走，值几分",
    en: "The pieces: how they move, what they're worth",
  },
  pointsNote: {
    zh: "分数是棋手常用的经验值，用来算换子划不划算；不是规则。",
    en: "Points are players' rules of thumb for judging trades, not rules of the game.",
  },
  special: { zh: "要记住的规则", en: "Rules to remember" },
  license: {
    zh: `家里和学校可以免费打印、复印，请勿出售 · ${SITE}`,
    en: `Free to print and copy at home and at school — not for sale · ${SITE}`,
  },
};

// ---------------------------------------------------------------- text

let measurer: CanvasRenderingContext2D | null = null;

/** Width (units) of a line in a face; estimated without a canvas. */
function measure(text: string, family: string, size: number) {
  if (typeof document !== "undefined") {
    measurer ??= document.createElement("canvas").getContext("2d");
    if (measurer) {
      measurer.font = `${size}px ${family}`;
      return measurer.measureText(text).width;
    }
  }
  let w = 0;
  for (const ch of text) w += /[　-鿿＀-￯]/.test(ch) ? size : size * 0.5;
  return w;
}

/** Characters that never start a line (Chinese punctuation). */
const NO_START = /^[，。、；：！？）」”’]/;
/** …and these never end one (opening brackets go down with their word). */
const NO_END = /[（「“‘]$/;

/** Lines of `text` no wider than `width` (words for English, characters for Chinese). */
function wrap(
  text: string,
  family: string,
  size: number,
  width: number,
  lang: Lang
) {
  const tokens =
    lang === "en"
      ? text.split(/(?<= )/)
      : [...text].reduce<string[]>((out, ch) => {
          // keep Latin words and numbers whole (「e4、d4」, 「50 步」)
          const last = out[out.length - 1];
          if (last && /[A-Za-z0-9.-]$/.test(last) && /[A-Za-z0-9.-]/.test(ch))
            out[out.length - 1] = last + ch;
          else out.push(ch);
          return out;
        }, []);
  const lines: string[] = [];
  let line = "";
  for (const token of tokens) {
    const next = line + token;
    if (
      line &&
      measure(next.trimEnd(), family, size) > width &&
      !NO_START.test(token)
    ) {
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

function Lines({
  x,
  y,
  lines,
  size,
  font,
  lineH,
  fill = PENCIL,
}: {
  x: number;
  y: number;
  lines: string[];
  size: number;
  font: string;
  lineH: number;
  fill?: string;
}) {
  return (
    <>
      {lines.map((l, i) => (
        <Text
          anchor="start"
          fill={fill}
          font={font}
          key={i}
          size={size}
          x={x}
          y={y + i * lineH}
        >
          {l}
        </Text>
      ))}
    </>
  );
}

// ---------------------------------------------------------------- little boards

/** Board cells (col, row) of a 5 × 5 diagram. */
type Cell = [number, number];

function ChessMini({
  type,
  x,
  y,
  s,
}: {
  type: ChessPieceType;
  x: number;
  y: number;
  s: number;
}) {
  const center: Cell = type === "P" ? [2, 3] : [2, 2];
  const dots: Cell[] = [];
  const caps: Cell[] = [];
  const inside = ([c, r]: Cell) => c >= 0 && c < 5 && r >= 0 && r < 5;
  const rays = (dirs: Cell[]) => {
    for (const [dc, dr] of dirs)
      for (let k = 1; k < 5; k++) {
        const cell: Cell = [center[0] + dc * k, center[1] + dr * k];
        if (!inside(cell)) break;
        dots.push(cell);
      }
  };
  const straight: Cell[] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const diagonal: Cell[] = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  if (type === "R") rays(straight);
  if (type === "B") rays(diagonal);
  if (type === "Q") rays([...straight, ...diagonal]);
  if (type === "K")
    for (const [dc, dr] of [...straight, ...diagonal])
      dots.push([2 + dc, 2 + dr]);
  if (type === "N")
    for (const [dc, dr] of [
      [1, 2],
      [2, 1],
      [-1, 2],
      [-2, 1],
      [1, -2],
      [2, -1],
      [-1, -2],
      [-2, -1],
    ] as Cell[])
      dots.push([2 + dc, 2 + dr]);
  if (type === "P") {
    dots.push([2, 2], [2, 1]);
    caps.push([1, 2], [3, 2]);
  }
  reseed(Math.round(x + y));
  return (
    <g>
      {Array.from({ length: 25 }, (_, i) => {
        const c = i % 5;
        const r = Math.floor(i / 5);
        return (
          <rect
            fill={(c + r) % 2 === 1 ? SQUARE_DARK : "#ffffff"}
            height={s}
            key={i}
            width={s}
            x={x + c * s}
            y={y + r * s}
          />
        );
      })}
      <Rough
        d={[
          gen.rectangle(
            x,
            y,
            5 * s,
            5 * s,
            o({ strokeWidth: 4, roughness: 0.6 })
          ),
        ]}
      />
      {dots.map(([c, r]) => (
        <circle
          cx={x + (c + 0.5) * s}
          cy={y + (r + 0.5) * s}
          fill={BLUE}
          key={`${c}-${r}`}
          r={s * 0.14}
        />
      ))}
      {caps.map(([c, r]) => (
        <g key={`x${c}-${r}`}>
          <ChessGlyph
            side="b"
            size={s * 0.78}
            type="P"
            x={x + (c + 0.5) * s}
            y={y + (r + 0.5) * s}
          />
          <circle
            cx={x + (c + 0.5) * s}
            cy={y + (r + 0.5) * s}
            fill="none"
            r={s * 0.44}
            stroke={ORANGE}
            strokeWidth={4}
          />
        </g>
      ))}
      <ChessGlyph
        side="r"
        size={s * 0.86}
        type={type}
        x={x + (center[0] + 0.5) * s}
        y={y + (center[1] + 0.5) * s}
      />
    </g>
  );
}

function XqDisc({
  type,
  side,
  cx,
  cy,
  r,
}: {
  type: SetPieceType;
  side: "r" | "b";
  cx: number;
  cy: number;
  r: number;
}) {
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        fill="#ffffff"
        r={r}
        stroke={INK[side]}
        strokeWidth={4}
      />
      <circle
        cx={cx}
        cy={cy}
        fill="none"
        r={r * 0.8}
        stroke={INK[side]}
        strokeWidth={1.8}
      />
      <Text
        fill={INK[side]}
        font={pieceFont(type, side)}
        size={r * 1.15}
        x={cx}
        y={cy + r * 0.04}
      >
        {xqChar(type, side)}
      </Text>
    </g>
  );
}

/** A 5 × 5 grid of points (4 × 4 gaps): xiangqi pieces stand on the points. */
function XiangqiMini({
  type,
  x,
  y,
  g,
  riverLabel,
}: {
  type: SetPieceType;
  x: number;
  y: number;
  g: number;
  /** The word written in the river (the soldier's board). */
  riverLabel: string;
}) {
  const px = (c: number) => x + c * g;
  const py = (r: number) => y + r * g;
  const lines: ReactNode[] = [];
  const river = type === "P"; // a river between rows 1 and 2
  for (let i = 0; i < 5; i++) {
    lines.push(
      <line
        key={`h${i}`}
        stroke={FAINT}
        strokeWidth={3}
        x1={px(0)}
        x2={px(4)}
        y1={py(i)}
        y2={py(i)}
      />
    );
    if (river) {
      lines.push(
        <line
          key={`v${i}a`}
          stroke={FAINT}
          strokeWidth={3}
          x1={px(i)}
          x2={px(i)}
          y1={py(0)}
          y2={py(1)}
        />
      );
      lines.push(
        <line
          key={`v${i}b`}
          stroke={FAINT}
          strokeWidth={3}
          x1={px(i)}
          x2={px(i)}
          y1={py(2)}
          y2={py(4)}
        />
      );
    } else
      lines.push(
        <line
          key={`v${i}`}
          stroke={FAINT}
          strokeWidth={3}
          x1={px(i)}
          x2={px(i)}
          y1={py(0)}
          y2={py(4)}
        />
      );
  }
  const palace = type === "K" || type === "A";
  if (palace)
    lines.push(
      <line
        key="p1"
        stroke={FAINT}
        strokeWidth={3}
        x1={px(1)}
        x2={px(3)}
        y1={py(2)}
        y2={py(4)}
      />,
      <line
        key="p2"
        stroke={FAINT}
        strokeWidth={3}
        x1={px(3)}
        x2={px(1)}
        y1={py(2)}
        y2={py(4)}
      />
    );
  const dots: Cell[] = [];
  const crosses: Cell[] = [];
  const pieces: {
    type: SetPieceType;
    side: "r" | "b";
    at: Cell;
    ring?: boolean;
  }[] = [];
  let at: Cell = [2, 2];
  switch (type) {
    case "K":
      at = [2, 3];
      dots.push([2, 2], [1, 3], [3, 3], [2, 4]);
      break;
    case "A":
      at = [2, 3];
      dots.push([1, 2], [3, 2], [1, 4], [3, 4]);
      break;
    case "B":
      dots.push([0, 0], [0, 4], [4, 4]);
      crosses.push([4, 0]);
      pieces.push({ type: "P", side: "b", at: [3, 1] });
      break;
    case "N":
      dots.push([0, 1], [0, 3], [4, 1], [4, 3], [1, 4], [3, 4]);
      crosses.push([1, 0], [3, 0]);
      pieces.push({ type: "P", side: "b", at: [2, 1] });
      break;
    case "R":
      for (let i = 0; i < 5; i++) if (i !== 2) dots.push([i, 2], [2, i]);
      break;
    case "C":
      at = [2, 4];
      dots.push([2, 3], [0, 4], [1, 4], [3, 4], [4, 4]);
      pieces.push(
        { type: "P", side: "r", at: [2, 2] },
        { type: "N", side: "b", at: [2, 0], ring: true }
      );
      break;
    case "P":
      at = [1, 3];
      dots.push([1, 2], [3, 0], [2, 1], [4, 1]);
      pieces.push({ type: "P", side: "r", at: [3, 1] });
      break;
  }
  const r = g * 0.44;
  return (
    <g>
      {lines}
      {river && (
        <Text
          fill="#7d9bc9"
          font={ZH.brush}
          size={g * 0.42}
          x={px(2)}
          y={(py(1) + py(2)) / 2}
        >
          {riverLabel}
        </Text>
      )}
      {dots.map(([c, rr]) => (
        <circle
          cx={px(c)}
          cy={py(rr)}
          fill={BLUE}
          key={`${c}-${rr}`}
          r={g * 0.13}
        />
      ))}
      {crosses.map(([c, rr]) => (
        <g
          key={`x${c}-${rr}`}
          stroke="#c0392b"
          strokeLinecap="round"
          strokeWidth={6}
        >
          <line
            x1={px(c) - g * 0.16}
            x2={px(c) + g * 0.16}
            y1={py(rr) - g * 0.16}
            y2={py(rr) + g * 0.16}
          />
          <line
            x1={px(c) + g * 0.16}
            x2={px(c) - g * 0.16}
            y1={py(rr) - g * 0.16}
            y2={py(rr) + g * 0.16}
          />
        </g>
      ))}
      {pieces.map((p) => (
        <g key={`${p.at[0]}-${p.at[1]}`}>
          <XqDisc
            cx={px(p.at[0])}
            cy={py(p.at[1])}
            r={r * 0.85}
            side={p.side}
            type={p.type}
          />
          {p.ring && (
            <circle
              cx={px(p.at[0])}
              cy={py(p.at[1])}
              fill="none"
              r={r * 1.05}
              stroke={ORANGE}
              strokeWidth={5}
            />
          )}
        </g>
      ))}
      <XqDisc cx={px(at[0])} cy={py(at[1])} r={r} side="r" type={type} />
    </g>
  );
}

// ---------------------------------------------------------------- the page

/** Sizes (units) of a sheet drawn at scale `k`. */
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

export function CheatSheet({ sheet, paper }: { sheet: string; paper: Paper }) {
  const [, game, lang] = sheet.split("-") as [string, Game, Lang];
  const { w, h } = pageMm(paper);
  const W = w * U;
  const H = h * U;
  const words = WORDS[game];
  const rows = game === "chess" ? CHESS_ROWS : XIANGQI_ROWS;
  const rules = game === "chess" ? CHESS_RULES : XIANGQI_RULES;
  const title = lang === "zh" ? ZH.brush : EN.brush;
  const body = lang === "zh" ? ZH.hand : EN.hand;
  const gap = 60;
  const colW = (W - 2 * M - gap) / 2;
  const half = Math.ceil(rules.length / 2);
  const ruleCols = [rules.slice(0, half), rules.slice(half)];
  const top = M + 190;
  const bottom = H - M - 70; // above the two bottom lines

  /** Everything laid out at scale k: the pieces' cells, then the rules. */
  const layout = (k: number) => {
    const z = sizes(game, lang, k);
    const tw = colW - z.board - 36;
    const cells = rows.map((row) => {
      const lines = wrap(row.move[lang], body, z.body, tw, lang);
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
        lines: wrap(rule.text[lang], body, z.body, colW, lang),
      }))
    );
    const colH = (col: (typeof cols)[number]) =>
      col.reduce(
        (a, r) => a + 52 * k + r.lines.length * z.lineH + z.gapAfterRule,
        0
      );
    const end = rulesTop + 110 * k + Math.max(...cols.map(colH));
    return { z, cells, rowHs, piecesTop, rulesTop, cols, end };
  };
  // the largest scale that fits the paper
  let L = layout(0.7);
  for (let k = 1.5; k >= 0.7; k -= 0.05) {
    const t = layout(k);
    if (t.end <= bottom) {
      L = t;
      break;
    }
  }
  const { z } = L;
  const { k } = z;
  reseed(sheet.length * 97 + (paper === "a4" ? 1 : 2));

  const out: ReactNode[] = [
    <Text anchor="start" font={title} key="title" size={84} x={M} y={M + 40}>
      {words.title[lang]}
    </Text>,
    <Text
      anchor="start"
      fill="#6b625a"
      font={body}
      key="sub"
      size={40}
      x={M}
      y={M + 112}
    >
      {words.sub[lang]}
    </Text>,
    <Text
      anchor="end"
      fill="#6b625a"
      key="brand"
      size={40}
      x={W - M}
      y={M + 30}
    >
      纸上谈兵 · Paper Generals
    </Text>,
    <Text anchor="end" fill="#8a8290" key="site" size={34} x={W - M} y={M + 80}>
      {SITE}
    </Text>,
    <Text
      anchor="start"
      font={title}
      key="h-pieces"
      size={z.heading}
      x={M}
      y={top}
    >
      {WORDS.pieces[lang]}
    </Text>,
    <Text
      anchor="start"
      fill="#6b625a"
      font={body}
      key="h-note"
      size={32 * Math.min(k, 1.2)}
      x={M}
      y={top + 50 * k}
    >
      {WORDS.pointsNote[lang]}
    </Text>,
  ];
  let y = L.piecesTop;
  L.cells.forEach(({ row, lines }, i) => {
    const cx = M + (i % 2) * (colW + gap);
    if (i > 0 && i % 2 === 0) y += L.rowHs[i / 2 - 1]!;
    const cy = y;
    const tx = cx + z.board + 36;
    out.push(
      <g key={`row-${row.type}`}>
        {game === "chess" ? (
          <ChessMini
            s={z.board / 5}
            type={row.type as ChessPieceType}
            x={cx}
            y={cy + 10}
          />
        ) : (
          <XiangqiMini
            g={(z.board - 40 * k) / 4}
            riverLabel={lang === "zh" ? "河" : "river"}
            type={row.type}
            x={cx + 20 * k}
            y={cy + 30 * k}
          />
        )}
        <Text
          anchor="start"
          fill={INK.r}
          font={title}
          size={z.name}
          x={tx}
          y={cy + 40 * k}
        >
          {row.name[lang]}
        </Text>
        <Text
          anchor="start"
          fill={ORANGE}
          font={lang === "zh" ? ZH.hand : EN.brush}
          size={z.value}
          x={tx + measure(row.name[lang], title, z.name) + 24}
          y={cy + 44 * k}
        >
          {row.value[lang]}
        </Text>
        <Lines
          font={body}
          lineH={z.lineH}
          lines={lines}
          size={z.body}
          x={tx}
          y={cy + 108 * k}
        />
      </g>
    );
  });

  // the rules, two columns, filled top to bottom
  y = L.rulesTop;
  out.push(
    <Rough
      d={[gen.line(M, y, W - M, y, o({ stroke: FAINT, strokeWidth: 3 }))]}
      key="rule-line"
    />,
    <Text
      anchor="start"
      font={title}
      key="h-rules"
      size={z.heading}
      x={M}
      y={y + 55 * k}
    >
      {WORDS.special[lang]}
    </Text>
  );
  y += 110 * k + 10;
  L.cols.forEach((col, ci) => {
    let ry = y;
    const rx = M + ci * (colW + gap);
    for (const { rule, lines } of col) {
      out.push(
        <g key={`${ci}-${rule.title.en}`}>
          <Text
            anchor="start"
            fill={INK.b}
            font={lang === "zh" ? ZH.brush : EN.brush}
            size={z.ruleTitle}
            x={rx}
            y={ry}
          >
            {rule.title[lang]}
          </Text>
          <Lines
            font={body}
            lineH={z.lineH}
            lines={lines}
            size={z.body}
            x={rx}
            y={ry + 52 * k}
          />
        </g>
      );
      ry += 52 * k + lines.length * z.lineH + z.gapAfterRule;
    }
  });

  // bottom lines
  out.push(
    <Text
      anchor="start"
      fill="#4f4857"
      font={body}
      key="rules-url"
      size={34}
      x={M}
      y={H - M - 10}
    >
      {words.rules[lang]}
    </Text>,
    <Text
      anchor="end"
      fill="#8a8290"
      font={body}
      key="license"
      size={30}
      x={W - M}
      y={H - M + 40}
    >
      {WORDS.license[lang]}
    </Text>
  );
  return <Page paper={paper}>{out}</Page>;
}
