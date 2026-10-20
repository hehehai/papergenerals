import type { PieceDesign, Side } from "@papergenerals/game";
import { drawStrokes } from "./draw-strokes";

const INPUT_PX = 512;

/**
 * The doodle as the model sees it: strokes in their colours on white, the
 * "auto" ones in `side`'s colour (one picture is drawn per side).
 */
export function renderPolishInput(design: PieceDesign, side: Side) {
  const c = document.createElement("canvas");
  c.width = c.height = INPUT_PX;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, INPUT_PX, INPUT_PX);
  drawStrokes(ctx, design, side, INPUT_PX, 1.4);
  return c.toDataURL("image/png");
}
