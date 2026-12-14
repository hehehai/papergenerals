/** Pencil grids, starting marks and festive decorations on the play boards. */
import type {
  ChessPieceType,
  SetPieceType,
  Side,
  StickerId,
} from "@papergenerals/game";
import type { Drawable } from "roughjs/bin/core";
import { STICKER_INFO, stickerCanvases } from "@/game/stickers";
import {
  boardStep,
  ChessGlyph,
  FAINT,
  gen,
  HEADER_H,
  INK,
  M,
  o,
  pieceFont,
  reseed,
  Rough,
  Text,
  xqChar,
  ZH,
} from "./print-svg";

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

export function XiangqiGrid({
  W,
  H,
  festive,
}: {
  W: number;
  H: number;
  festive: boolean;
}) {
  const s = boardStep("xiangqi", W, H);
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
  const numbers = "九八七六五四三二一"; // i18n-keep: xiangqi file numbers
  return (
    <>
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
        楚 河{/* i18n-keep: river inscription */}
      </Text>
      <Text font={ZH.brush} size={0.56 * s} x={X(6.1)} y={Y(4.5)}>
        汉 界{/* i18n-keep: river inscription */}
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
    </>
  );
}

const CHESS_BACK: ChessPieceType[] = ["R", "N", "B", "Q", "K", "B", "N", "R"];

export function ChessGrid({ W, H }: { W: number; H: number }) {
  const q = boardStep("chess", W, H);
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
              fill: "#bdb5a8",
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
    <>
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
    </>
  );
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
