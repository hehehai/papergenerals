/**
 * The xiangqi board's words (file numbers, the river) are written for the
 * side at the bottom of the screen: a board seen by Black is turned round
 * as a whole, so for `facing: "b"` each word is drawn turned half a circle
 * in its own place, and reads upright after the turn (Black's 9 stays a 9,
 * not a 6). Red's view is unchanged.
 */
import { describe, expect, it } from "vite-plus/test";
import { drawXiangqiBoard, setSeed } from "../art";

type Word = { text: string; x: number; y: number; rot: number };

/** A canvas context that only records the words (and where they are). */
function recorder() {
  const words: Word[] = [];
  let x = 0;
  let y = 0;
  let rot = 0;
  const stack: [number, number, number][] = [];
  const ctx = new Proxy(
    {
      save: () => stack.push([x, y, rot]),
      restore: () => ([x, y, rot] = stack.pop() ?? [0, 0, 0]),
      translate: (dx: number, dy: number) => {
        x += dx;
        y += dy;
      },
      rotate: (r: number) => {
        rot += r;
      },
      fillText: (text: string, dx: number) => {
        if (dx === 0) words.push({ text, x, y, rot });
      },
      measureText: () => ({ width: 10 }),
      createPattern: () => null,
      createLinearGradient: () => ({ addColorStop() {} }),
    } as Record<string, unknown>,
    {
      get: (t, k: string) => (k in t ? t[k] : () => {}),
      set: () => true,
    }
  );
  return { ctx: ctx as unknown as CanvasRenderingContext2D, words };
}

const draw = (facing: "r" | "b", locale: "zh" | "en") => {
  setSeed(977);
  const { ctx, words } = recorder();
  drawXiangqiBoard(ctx, 100, 100, 50, locale, facing);
  return words;
};

describe("xiangqi board words", () => {
  for (const locale of ["zh", "en"] as const) {
    it(`${locale}: Red's view writes them upright, Black's view half-turned in the same places`, () => {
      const red = draw("r", locale);
      const black = draw("b", locale);
      // 9 + 9 file numbers, 楚河 漢界 (+ "river" on English boards)
      expect(red.length).toBe(locale === "en" ? 21 : 20);
      expect(black.map((w) => w.text)).toEqual(red.map((w) => w.text));
      red.forEach((r, i) => {
        const b = black[i]!;
        expect(Math.abs(r.rot)).toBeLessThan(0.1);
        expect(b.rot - r.rot).toBeCloseTo(Math.PI);
        expect(b.x).toBeCloseTo(r.x);
        expect(b.y).toBeCloseTo(r.y);
      });
    });
  }
});
