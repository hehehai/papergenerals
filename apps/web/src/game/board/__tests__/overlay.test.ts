import { Group } from "three";
import { expect, it, vi } from "vite-plus/test";
import { boardGeometry } from "../../board-geometry";
import { BoardOverlay } from "../overlay";

it("batches the overlay once per changed frame, skipping empty layers and unchanged dots", () => {
  const drawImage = vi.fn();
  const canvases: HTMLCanvasElement[] = [];
  vi.stubGlobal("document", {
    createElement() {
      const canvas = {} as HTMLCanvasElement;
      const ctx = new Proxy(
        { canvas, drawImage },
        {
          get: (target, key) => Reflect.get(target, key) ?? (() => {}),
        }
      );
      Object.assign(canvas, { getContext: () => ctx });
      canvases.push(canvas);
      return canvas;
    },
  });
  try {
    const overlay = new BoardOverlay(
      new Group(),
      boardGeometry("chess"),
      vi.fn()
    );
    overlay.setCheck(null);
    overlay.clearTrails();
    overlay.clearTargets();
    overlay.flush();
    expect(drawImage).not.toHaveBeenCalled();
    const reveal = overlay.drawTrail([0, 0], [0, 1], "r", 0);
    overlay.setCheck([4, 0]);
    overlay.setCheck(null);
    for (let i = 0; i <= 60; i++) {
      reveal(i / 60);
      overlay.flush();
    }
    // Start ring + four dots. No lesson or hint layers at full resolution.
    expect(drawImage).toHaveBeenCalledTimes(5);
    expect(canvases.filter((c) => c.width > 1)).toHaveLength(3);
    overlay.dispose();
  } finally {
    vi.unstubAllGlobals();
  }
});
