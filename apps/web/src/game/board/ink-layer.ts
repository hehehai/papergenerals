import { makeCanvas, wipe } from "../canvas";

/** Transparent ink. Size the backing store only on first use; clearing an
 * already empty layer does not touch the canvas or wake the board. */
export class InkLayer {
  readonly canvas = makeCanvas(1, 1);
  active = false;

  constructor(private target: HTMLCanvasElement) {}

  /** Start or continue drawing. `scale` maps overlay px onto flat boards. */
  draw(scale = 1) {
    const c = this.canvas;
    const ctx = c.getContext("2d")!;
    if (!this.active) {
      const { width, height } = this.target;
      if (c.width !== width || c.height !== height) {
        c.width = width;
        c.height = height;
      } else wipe(ctx);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      this.active = true;
    }
    return ctx;
  }

  clear() {
    const hadInk = this.active;
    this.active = false;
    return hadInk;
  }

  paint(ctx: CanvasRenderingContext2D) {
    if (this.active) ctx.drawImage(this.canvas, 0, 0);
  }
}
