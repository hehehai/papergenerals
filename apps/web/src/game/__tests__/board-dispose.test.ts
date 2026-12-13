import { expect, it, vi } from "vite-plus/test";
import { boardGeometry } from "../board-geometry";
import { BoardScene } from "../board-scene";
import { drawPaper, NO_LABELS } from "../board/paper";

it("ignores late page turns on a disposed board", () => {
  const scene = Object.assign(Object.create(BoardScene.prototype), {
    disposed: true,
    geo: boardGeometry("chess"),
  }) as BoardScene;
  scene.setVariant("shogi");
  expect(scene.variant).toBe("chess");
  scene.dispose();
});

it("does not try to draw a page with a zero grid step", () => {
  const getContext = vi.fn();
  for (const [width, height] of [
    [0, 100],
    [100, 0],
  ]) {
    const canvas = {
      width,
      height,
      getContext,
    } as unknown as HTMLCanvasElement;
    drawPaper(canvas, boardGeometry("shogi"), "ja", NO_LABELS);
  }
  expect(getContext).not.toHaveBeenCalled();
});
