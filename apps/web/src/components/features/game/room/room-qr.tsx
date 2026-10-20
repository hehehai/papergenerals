/** The room's QR code (hand-drawn frame, the horse in the middle) and its PNG download. */
import { useMemo } from "react";
import { encode } from "uqr";
import { RoughBox } from "@/components/doodle";
import { canvasFont } from "@/game/canvas-fonts";
import { cn } from "@/lib/utils";
import {
  PieceCharacter,
  pieceCharacterCanvas,
} from "../common/piece-character";

// ---------------------------------------------------------------- QR code

function qrMatrix(text: string) {
  return encode(text, { ecc: "Q", border: 0 });
}

function modulesPath(data: boolean[][]) {
  let d = "";
  data.forEach((row, y) =>
    row.forEach((on, x) => {
      if (on) d += `M${x} ${y}h1v1h-1z`;
    })
  );
  return d;
}

/** Scannable QR code (crisp modules) in a hand-drawn frame, horse in the middle. */
export function QrCode({
  text,
  label,
  className,
}: {
  text: string;
  label: string;
  className?: string;
}) {
  const qr = useMemo(() => qrMatrix(text), [text]);
  const pad = 2;
  const vb = qr.size + pad * 2;
  return (
    <div
      className={cn("relative isolate aspect-square shrink-0 p-2", className)}
      data-qr-text={text}
      data-testid="room-qr"
    >
      <RoughBox bg="#fff" stroke="#2f2b3a" strokeWidth={2.2} />
      <svg
        aria-label={label}
        className="size-full"
        role="img"
        shapeRendering="crispEdges"
        viewBox={`${-pad} ${-pad} ${vb} ${vb}`}
      >
        <rect fill="#fff" height={vb} width={vb} x={-pad} y={-pad} />
        <path d={modulesPath(qr.data)} fill="#2f2b3a" />
      </svg>
      <span className="absolute top-1/2 left-1/2 grid size-[19%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md bg-white p-px">
        <PieceCharacter side="r" size={30} type="N" />
      </span>
    </div>
  );
}

/** Download the QR code as a PNG with the room code under it. */
export async function saveQrPng(
  text: string,
  { caption, file, locale }: { caption: string; file: string; locale: string }
) {
  const qr = qrMatrix(text);
  const scale = 16;
  const margin = 4 * scale;
  const qrPx = qr.size * scale;
  const w = qrPx + margin * 2;
  const h = w + 90;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#2f2b3a";
  qr.data.forEach((row, y) =>
    row.forEach((on, x) => {
      if (on)
        ctx.fillRect(margin + x * scale, margin + y * scale, scale, scale);
    })
  );
  // Horse in the middle (the QR uses level Q, so a small logo is safe).
  try {
    const img = await pieceCharacterCanvas("N", "r");
    const box = Math.round(qrPx * 0.19);
    const bx = margin + (qrPx - box) / 2;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(bx, bx, box, box);
    const s = Math.min(box / img.width, box / img.height) * 0.92;
    ctx.drawImage(
      img,
      bx + (box - img.width * s) / 2,
      bx + (box - img.height * s) / 2,
      img.width * s,
      img.height * s
    );
  } catch {
    // no logo, the code still scans
  }
  ctx.fillStyle = "#c8401f";
  ctx.font = await canvasFont("cute", 44, locale);
  ctx.textAlign = "center";
  ctx.fillText(caption, w / 2, w + 40);
  const blob = await new Promise<Blob | null>((r) =>
    canvas.toBlob(r, "image/png")
  );
  if (!blob) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
