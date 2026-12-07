/**
 * Colored-pencil editorial illustrations of the second batch of player pages
 * (threads/98.md): each page has up to 3 transparent 352×352 WebP illustrations
 * (at most 25,000 bytes each) with bilingual alt text, and no orphan files.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vite-plus/test";
import juditPolgar from "@/components/features/content/judit-polgar.content";
import mikhailTal from "@/components/features/content/mikhail-tal.content";
import paulMorphy from "@/components/features/content/paul-morphy.content";

const DIR = path.join(__dirname, "../../../public/images/content");
type Pair = { translation: { zh: string; en: string } };

/** Canvas size of an extended (VP8X) WebP, the kind with alpha. */
function webpSize(buf: Buffer) {
  expect(buf.subarray(0, 4).toString()).toBe("RIFF");
  expect(buf.subarray(8, 16).toString()).toBe("WEBPVP8X");
  return {
    width: 1 + buf.readUIntLE(24, 3),
    height: 1 + buf.readUIntLE(27, 3),
  };
}

describe.each([
  ["polgar", ["queen", "desk", "crowns"], juditPolgar.content.art],
  ["morphy", ["ship", "opening", "opera"], paulMorphy.content.art],
  ["tal", ["hat", "forest", "scale"], mikhailTal.content.art],
] as const)(
  "players batch 2 (%s): editorial illustrations",
  (slug, ids, art) => {
    it("has at most 3 illustrations per article", () => {
      expect(ids.length).toBeLessThanOrEqual(3);
    });

    it.each(ids)(
      "%s has a small 352×352 transparent WebP and bilingual alt text",
      (id) => {
        const file = path.join(DIR, `player-${slug}-${id}.webp`);
        const buf = fs.readFileSync(file);
        expect(buf.length).toBeLessThanOrEqual(25_000);
        expect(webpSize(buf)).toEqual({ width: 352, height: 352 });
        const alt = (art as unknown as Record<string, Pair>)[id]!;
        expect(alt.translation.zh.length).toBeGreaterThan(10);
        expect(alt.translation.en.length).toBeGreaterThan(20);
        expect(/[\u4e00-\u9fff]/.test(alt.translation.en)).toBe(false);
      }
    );

    it("has no orphan illustration files", () => {
      const files = fs
        .readdirSync(DIR)
        .filter((f) => f.startsWith(`player-${slug}-`) && f.endsWith(".webp"))
        .map((f) => f.slice(`player-${slug}-`.length, -".webp".length));
      expect(files.sort()).toEqual([...ids].sort());
    });
  }
);
