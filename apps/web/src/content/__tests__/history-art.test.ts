/**
 * The timeline pictures of the two history pages (threads/61.md): every
 * stop has its WebP (352×352, at most 25,000 bytes) and an alt text in both
 * languages, and no picture is left over.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vite-plus/test";
import historyChess from "@/components/features/content/history-chess.content";
import historyXiangqi from "@/components/features/content/history-xiangqi.content";
import { TIMELINE as CHESS } from "../history-chess";
import { TIMELINE as XIANGQI } from "../history-xiangqi";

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
  ["chess", CHESS.map((e) => e.id), historyChess.content.timeline.items],
  ["xiangqi", XIANGQI.map((e) => e.id), historyXiangqi.content.timeline.items],
] as const)("history of %s: timeline pictures", (variant, ids, items) => {
  it.each(ids)("%s has a small 352×352 picture and an alt text", (id) => {
    const file = path.join(DIR, `history-${variant}-${id}.webp`);
    const buf = fs.readFileSync(file);
    expect(buf.length).toBeLessThanOrEqual(25_000);
    expect(webpSize(buf)).toEqual({ width: 352, height: 352 });
    const alt = (items as unknown as Record<string, { alt: Pair }>)[id]!.alt;
    expect(alt.translation.zh.length).toBeGreaterThan(10);
    expect(alt.translation.en.length).toBeGreaterThan(20);
  });

  it("has no pictures for stops that are gone", () => {
    const files = fs
      .readdirSync(DIR)
      .filter((f) => f.startsWith(`history-${variant}-`) && f.endsWith(".webp"))
      .map((f) => f.slice(`history-${variant}-`.length, -".webp".length));
    expect(files.sort()).toEqual([...ids].sort());
  });
});
