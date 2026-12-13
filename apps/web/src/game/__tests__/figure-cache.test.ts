import { Group } from "three";
import { describe, expect, it } from "vite-plus/test";
import { ArtCache } from "../art-cache";
import { FigureCache } from "../figure-cache";
import { disposeFigure } from "../figure3d";

describe("figure resource ownership", () => {
  it("refreshes frequently used artwork without destroying borrowed canvases", () => {
    const cache = new ArtCache<object>(2);
    const shared = { width: 512 };
    cache.set("old", shared);
    cache.set("new", {});
    expect(cache.get("old")).toBe(shared);
    cache.set("third", {});
    expect(cache.has("old")).toBe(true);
    expect(cache.has("new")).toBe(false);
    cache.set("fourth", {});
    expect(cache.has("old")).toBe(false);
    expect(shared.width).toBe(512);
  });

  it("shares within a renderer, not between renderers, and pins all live users", () => {
    const freed: object[] = [];
    const pool = () =>
      new FigureCache(
        1,
        (art: string) => ({ art }),
        (m) => freed.push(m)
      );
    const board = pool();
    const preview = pool();
    const pawn = new Group();
    const other = new Group();
    const card = board.borrow("pawn", pawn);
    expect(board.borrow("pawn", other)).toBe(card);
    const shown = preview.borrow("pawn", new Group());
    expect(shown).not.toBe(card);
    preview.dispose();
    expect(freed[0]).toBe(shown);
    const king = board.borrow("king", new Group());
    disposeFigure(new Group().add(pawn));
    disposeFigure(pawn);
    expect(freed).toHaveLength(1);
    disposeFigure(other);
    expect(freed[1]).toBe(card);
    board.dispose();
    expect(freed[2]).toBe(king);
    expect(freed).toHaveLength(3);
  });
});
