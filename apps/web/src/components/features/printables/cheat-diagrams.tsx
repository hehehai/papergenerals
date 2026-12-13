/** 5 × 5 diagrams of legal moves, captures and blocked points. */
import type { ChessPieceType, SetPieceType } from "@papergenerals/game";
import type { ReactNode } from "react";
import {
  ChessGlyph,
  FAINT,
  gen,
  INK,
  o,
  pieceFont,
  reseed,
  Rough,
  Text,
  xqChar,
  ZH,
} from "./print-svg";

const BLUE = "#2f5bd3";
export const ORANGE = "#e07a00";
const SQUARE_DARK = "#e4ded3";

// ---------------------------------------------------------------- little boards

/** Board cells (col, row) of a 5 × 5 diagram. */
type Cell = [number, number];

export function ChessMini({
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
export function XiangqiMini({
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
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    lines.push(
      <line
        key={lines.length}
        stroke={FAINT}
        strokeWidth={3}
        x1={px(x1)}
        x2={px(x2)}
        y1={py(y1)}
        y2={py(y2)}
      />
    );
  };
  for (let i = 0; i < 5; i++) {
    line(0, i, 4, i);
    if (river) {
      line(i, 0, i, 1);
      line(i, 2, i, 4);
    } else line(i, 0, i, 4);
  }
  if (type === "K" || type === "A") {
    line(1, 2, 3, 4);
    line(3, 2, 1, 4);
  }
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
