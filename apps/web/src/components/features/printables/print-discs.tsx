/** SVG artwork for cut-outs and the miniature movement key underneath. */
import type { ChessPieceType, SetPieceType, Side } from "@papergenerals/game";
import {
  ChessGlyph,
  EN,
  FAINT,
  type Game,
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

type Disc = { type: SetPieceType; side: Side };
export type MoveRow = {
  type: SetPieceType;
  count: number;
  zh: string;
  en: string;
};
export const NOTE_ROW_H = 118;

/** 「怎么走」: one line per piece, in the space under the discs. */
export function MoveNotes({
  rows,
  heading,
  game,
  x,
  y,
  width,
}: {
  game: Game;
  rows: MoveRow[];
  heading: string;
  x: number;
  y: number;
  width: number;
}) {
  reseed(51);
  return (
    <>
      <Text anchor="start" font={EN.brush} size={54} x={x} y={y}>
        {heading}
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
        const cy = y + 110 + i * NOTE_ROW_H;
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

export function ClassicDisc(
  game: Game,
  { type, side }: Disc,
  cx: number,
  cy: number,
  dia: number
) {
  return (
    <>
      <circle cx={cx} cy={cy} fill="#ffffff" r={dia / 2} />
      <DiscRing cx={cx} cy={cy} dia={dia} side={side} />
      {game === "xiangqi" ? (
        <>
          <Rough
            d={[
              gen.circle(
                cx,
                cy,
                dia * 0.8,
                o({
                  seed: Math.round(cx * 3 + cy * 5),
                  stroke: INK[side],
                  strokeWidth: 3,
                  roughness: 0.6,
                })
              ),
            ]}
          />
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
      ) : (
        <ChessGlyph
          side={side}
          size={dia * 0.7}
          type={type as ChessPieceType}
          x={cx}
          y={cy}
        />
      )}
    </>
  );
}

export function PictureDisc(
  href: string | undefined,
  game: Game,
  { type, side }: Disc,
  cx: number,
  cy: number,
  dia: number
) {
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

export function BlankDisc(
  label: string,
  side: Side,
  cx: number,
  cy: number,
  dia: number
) {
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
