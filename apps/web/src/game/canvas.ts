/**
 * 2D canvases for drawing: textures, cut-outs, thumbnails.
 *
 * `cpu`: CPU-backed (`willReadFrequently`), for canvases that are read back
 * (getImageData, toDataURL, drawn onto a CPU canvas) — reading a GPU canvas
 * waits for whatever WebGL work is queued in the GPU process (seconds while
 * the board's shaders compile at start-up). Canvases used as textures and
 * the 3D cut-outs stay on the GPU (rough.js hachures draw much faster
 * there). See docs/性能.md §3.6.
 */
export function makeCanvas(
  w: number,
  h: number,
  { cpu = false }: { cpu?: boolean } = {}
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  if (cpu) c.getContext("2d", { willReadFrequently: true });
  return c;
}

/** A CPU-backed canvas (drawn once, read back). */
export const cpuCanvas = (w: number, h: number) =>
  makeCanvas(w, h, { cpu: true });

/**
 * Clear a 2D canvas with a real draw op. A lone clearRect() can be dropped by
 * Chrome's deferred canvas when nothing else is drawn afterwards, leaving stale
 * pixels in later readbacks / texture uploads.
 */
export function wipe(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}
