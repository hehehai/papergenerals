import { CLASSIC_SET, DEFAULT_SET } from "@papergenerals/game";
import { Mesh, Scene, type WebGLRenderer } from "three";
import { expect, it } from "vite-plus/test";
import { demoGame } from "../../home-demo";
import { flatOpening } from "../opening";
import { BoardPieces } from "../pieces";

it.each(["chess", "xiangqi", "shogi"] as const)(
  "counts both sides of a flat %s opening",
  (variant) => {
    const { start, moves } = demoGame(variant);
    const perSide = variant === "shogi" ? 20 : 16;
    expect(flatOpening(start, perSide)).toBe(true);
    expect(flatOpening(moves[0]!.after, perSide)).toBe(true);
    start[0]![0] = null;
    expect(flatOpening(start, perSide)).toBe(false);
  }
);

it("requires all bases and actual Shogi card fronts in one main pass, not fallback sketches", () => {
  const page = new Mesh();
  const scene = new Scene();
  const views = new Map();
  const designs = { r: DEFAULT_SET, b: DEFAULT_SET };
  const pieces: BoardPieces = Object.assign(
    Object.create(BoardPieces.prototype),
    { views, designs }
  );
  const map = { image: { width: 128, height: 128 } };
  const material = { map, isMeshBasicMaterial: true };
  const bases = [];
  const fronts = [];
  const stickers = new Map<string, typeof map>();
  for (const p of demoGame("shogi").start.flat()) {
    if (!p) continue;
    const userData = { pid: p.id };
    const base = { userData };
    const figure = {};
    views.set(p.id, { ...p, base, figure, square: [1, 1] });
    bases.push({ object: base, material });
    const key = p.side + p.type;
    if (!stickers.has(key)) stickers.set(key, { ...map });
    const card = { name: "paper", parent: { parent: figure } };
    const front = {
      userData,
      customDepthMaterial: {},
      parent: { parent: card },
    };
    fronts.push({ object: front, material: { map: stickers.get(key) } });
  }
  const opaque = [{ object: page, material }, ...bases, ...fronts];
  const renderer = {
    getContext: () => ({ isContextLost: () => false }),
    renderLists: { get: () => ({ opaque }) },
  } as unknown as WebGLRenderer;
  const complete = () => pieces.submitted(20, renderer, scene, page);
  expect(complete()).toBe(true);
  const figure = fronts[0]!.object.parent.parent.parent;
  figure.parent = { parent: figure.parent };
  expect(complete()).toBe(false);
  opaque.splice(bases.length + 1);
  expect(complete()).toBe(false);
  designs.r = designs.b = CLASSIC_SET;
  expect(complete()).toBe(true);
  opaque.pop();
  expect(complete()).toBe(false);
});
