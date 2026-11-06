/**
 * A position drawn as SVG on the server: the stand-in of a 每日一题 board
 * (the puzzle changes every day, so there is no exported picture to show,
 * unlike the content pages' diagrams). Same notebook paper, pencil grid and
 * classic pieces (汉字 discs / chess silhouettes) as the 2D board and the
 * diagrams, at the diagrams' size (FIGURE_SIZE), so the live board takes
 * its place without a jump. No chess.js: the FEN's placement is read here.
 */
import {
  type ChessPieceType,
  PIECE_NAMES,
  type Side,
  SIDE_INK,
  type XiangqiPieceType,
} from "@papergenerals/game";
import { type ReactNode, useId } from "react";
import { useLocale } from "react-intlayer";
import { FIGURE_SIZE } from "@/content/types";
import { chessGlyphSvgPaths, glyphHollow } from "@/game/chess-glyphs";
import { toLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const DEEP: Record<Side, string> = { r: "#b02a10", b: "#24308a" };
const PAPER = "#fbf8f1";
const LINE = "#3a3640";
const ZH_NUMBERS = "一二三四五六七八九"; // i18n-keep: Red's file numbers on Chinese boards

/** Pieces of a FEN: [x, y, side, letter (lower case)], y = 0 at Red / White's back rank. */
export function fenPieces(fen: string) {
  const rows = fen.trim().split(/\s+/)[0]!.split("/");
  const out: { x: number; y: number; side: Side; letter: string }[] = [];
  rows.forEach((row, i) => {
    const y = rows.length - 1 - i;
    let x = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) {
        x += Number(ch);
        continue;
      }
      out.push({
        x,
        y,
        side: ch === ch.toUpperCase() ? "r" : "b",
        letter: ch.toLowerCase(),
      });
      x++;
    }
  });
  return out;
}

export function PositionDiagram({
  variant,
  fen,
  orientation = "r",
  alt,
  className,
}: {
  variant: "chess" | "xiangqi";
  fen: string;
  /** The side at the bottom. */
  orientation?: Side;
  alt: string;
  className?: string;
}) {
  const locale = toLocale(useLocale().locale);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { width, height } = FIGURE_SIZE[variant];
  const flip = orientation === "b";
  const parts: ReactNode[] = [];
  const pieces = fenPieces(fen);

  if (variant === "chess") {
    const s = 52;
    const x0 = (width - 8 * s) / 2;
    const y0 = (height - 8 * s) / 2;
    const at = (x: number, y: number) => ({
      cx: x0 + ((flip ? 7 - x : x) + 0.5) * s,
      cy: y0 + ((flip ? y : 7 - y) + 0.5) * s,
    });
    parts.push(
      <defs key="defs">
        <pattern
          height="7"
          id={`hatch${id}`}
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
          width="7"
        >
          <line stroke="#9a948a" strokeWidth="1" x1="0" x2="0" y1="0" y2="7" />
        </pattern>
      </defs>
    );
    for (let x = 0; x < 8; x++)
      for (let y = 0; y < 8; y++)
        if ((x + y) % 2 === 0) {
          const { cx, cy } = at(x, y);
          parts.push(
            <rect
              fill={`url(#hatch${id})`}
              height={s}
              key={`sq${x}${y}`}
              width={s}
              x={cx - s / 2}
              y={cy - s / 2}
            />
          );
        }
    for (let i = 0; i <= 8; i++)
      parts.push(
        <line
          key={`v${i}`}
          stroke={LINE}
          strokeWidth={i % 8 ? 1.1 : 2.2}
          x1={x0 + i * s}
          x2={x0 + i * s}
          y1={y0}
          y2={y0 + 8 * s}
        />,
        <line
          key={`h${i}`}
          stroke={LINE}
          strokeWidth={i % 8 ? 1.1 : 2.2}
          x1={x0}
          x2={x0 + 8 * s}
          y1={y0 + i * s}
          y2={y0 + i * s}
        />
      );
    for (let i = 0; i < 8; i++) {
      const file = "abcdefgh"[flip ? 7 - i : i];
      const rank = flip ? i + 1 : 8 - i;
      parts.push(
        <text key={`fb${i}`} x={x0 + (i + 0.5) * s} y={height - 6}>
          {file}
        </text>,
        <text key={`rl${i}`} x={x0 / 2} y={y0 + (i + 0.5) * s + 5}>
          {rank}
        </text>
      );
    }
    for (const p of pieces) {
      const { cx, cy } = at(p.x, p.y);
      const r = s * 0.42;
      const glyph = chessGlyphSvgPaths(
        p.letter.toUpperCase() as ChessPieceType
      );
      const hollow = glyphHollow(p.side);
      const inner = hollow ? DEEP[p.side] : "#fff6e6";
      const g = r * 1.45;
      parts.push(
        <g key={`p${p.x}${p.y}`}>
          <circle
            cx={cx}
            cy={cy}
            fill="#fffdf6"
            r={r}
            stroke={SIDE_INK[p.side]}
            strokeWidth="2.2"
          />
          <g
            transform={`translate(${cx - g / 2} ${cy - g / 2}) scale(${g / 100})`}
          >
            <path
              d={glyph.fill}
              fill={hollow ? "#fffaf0" : SIDE_INK[p.side]}
              stroke={DEEP[p.side]}
              strokeLinejoin="round"
              strokeWidth={4.5}
            />
            {glyph.lines && (
              <path
                d={glyph.lines}
                fill="none"
                stroke={inner}
                strokeLinecap="round"
                strokeWidth={3.5}
              />
            )}
            {glyph.dots && <path d={glyph.dots} fill={inner} />}
          </g>
        </g>
      );
    }
  } else {
    const s = 45;
    const x0 = (width - 8 * s) / 2;
    const y0 = (height - 9 * s) / 2;
    const px = (x: number) => x0 + (flip ? 8 - x : x) * s;
    const py = (y: number) => y0 + (flip ? y : 9 - y) * s;
    parts.push(
      <rect
        fill="none"
        height={9 * s + 16}
        key="frame"
        stroke={LINE}
        strokeWidth="2.4"
        width={8 * s + 16}
        x={x0 - 8}
        y={y0 - 8}
      />
    );
    for (let x = 0; x < 9; x++) {
      const edge = x === 0 || x === 8;
      parts.push(
        <line
          key={`va${x}`}
          stroke={LINE}
          strokeWidth="1.2"
          x1={x0 + x * s}
          x2={x0 + x * s}
          y1={y0}
          y2={edge ? y0 + 9 * s : y0 + 4 * s}
        />
      );
      if (!edge)
        parts.push(
          <line
            key={`vb${x}`}
            stroke={LINE}
            strokeWidth="1.2"
            x1={x0 + x * s}
            x2={x0 + x * s}
            y1={y0 + 5 * s}
            y2={y0 + 9 * s}
          />
        );
    }
    for (let y = 0; y < 10; y++)
      parts.push(
        <line
          key={`h${y}`}
          stroke={LINE}
          strokeWidth="1.2"
          x1={x0}
          x2={x0 + 8 * s}
          y1={y0 + y * s}
          y2={y0 + y * s}
        />
      );
    // The palaces' diagonals.
    for (const top of [0, 7])
      parts.push(
        <path
          d={`M${x0 + 3 * s} ${y0 + top * s}L${x0 + 5 * s} ${y0 + (top + 2) * s}M${x0 + 5 * s} ${y0 + top * s}L${x0 + 3 * s} ${y0 + (top + 2) * s}`}
          fill="none"
          key={`pal${top}`}
          stroke={LINE}
          strokeWidth="1.2"
        />
      );
    parts.push(
      <rect
        fill="#e6f0f8"
        height={s - 2}
        key="river"
        opacity="0.7"
        width={8 * s - 2}
        x={x0 + 1}
        y={y0 + 4 * s + 1}
      />,
      <text
        className="font-brush"
        fill="#24308a"
        fontSize="26"
        key="chu"
        x={x0 + 2 * s}
        y={y0 + 4.5 * s + 9}
      >
        {"楚河" /* i18n-keep: the river's words, on every board */}
      </text>,
      <text
        className="font-brush"
        fill="#b02a10"
        fontSize="26"
        key="han"
        x={x0 + 6 * s}
        y={y0 + 4.5 * s + 9}
      >
        {"漢界" /* i18n-keep: the river's words, on every board */}
      </text>
    );
    // File numbers: each side counts from its own right.
    for (let i = 0; i < 9; i++) {
      const x = x0 + i * s;
      const bottomSide: Side = flip ? "b" : "r";
      const bottomNumber = 9 - i;
      const topNumber = i + 1;
      const label = (side: Side, n: number) =>
        side === "r" && locale === "zh" ? ZH_NUMBERS[n - 1] : String(n);
      parts.push(
        <text
          fill={SIDE_INK[bottomSide === "r" ? "b" : "r"]}
          key={`ft${i}`}
          x={x}
          y={y0 - 20}
        >
          {label(bottomSide === "r" ? "b" : "r", topNumber)}
        </text>,
        <text
          fill={SIDE_INK[bottomSide]}
          key={`fb${i}`}
          x={x}
          y={y0 + 9 * s + 34}
        >
          {label(bottomSide, bottomNumber)}
        </text>
      );
    }
    for (const p of pieces) {
      const cx = px(p.x);
      const cy = py(p.y);
      parts.push(
        <g key={`p${p.x}${p.y}`}>
          <circle
            cx={cx}
            cy={cy}
            fill="#fffdf6"
            r={19}
            stroke={SIDE_INK[p.side]}
            strokeWidth="2.2"
          />
          <circle
            cx={cx}
            cy={cy}
            fill="none"
            r={15}
            stroke={SIDE_INK[p.side]}
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <text
            className="font-cute"
            fill={DEEP[p.side]}
            fontSize="20"
            x={cx}
            y={cy + 7}
          >
            {PIECE_NAMES[p.side][p.letter.toUpperCase() as XiangqiPieceType] ??
              "?"}
          </text>
        </g>
      );
    }
  }

  return (
    <svg
      aria-label={alt}
      className={cn("block h-auto w-full", className)}
      height={height}
      role="img"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
    >
      <rect fill={PAPER} height={height} width={width} />
      <g fill={LINE} fontSize="15" textAnchor="middle">
        {parts}
      </g>
    </svg>
  );
}
