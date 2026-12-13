/**
 * SEO crawl-budget guard (threads/114.md, threads/122.md): every content-page
 * "Play on from here against the computer" link (`/ai?play=…&fen=…`) must carry
 * `rel="nofollow"` so search engines do not waste crawl budget on 40+ FEN URLs.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";
import { aiLinkRel, aiSearch } from "../ai-link";

const CONTENT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("ai-link nofollow guard", () => {
  it("builds rel with nofollow (and noopener for new tabs)", () => {
    expect(aiLinkRel()).toBe("nofollow");
    expect(aiLinkRel(false)).toBe("nofollow");
    expect(aiLinkRel(true)).toBe("nofollow noopener");
    expect(aiSearch("chess", "8/8/8/8/8/8/8/8 w - - 0 1", "r")).toEqual({
      play: "chess",
      fen: "8/8/8/8/8/8/8/8 w - - 0 1",
      side: "r",
    });
  });

  it("every LocalizedLink using aiSearch() in content components sets rel=nofollow", () => {
    const tsxFiles = readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".tsx"));
    const checked: string[] = [];

    for (const file of tsxFiles) {
      const src = readFileSync(join(CONTENT_DIR, file), "utf8");
      if (!src.includes("aiSearch(")) continue;

      const blocks = src.match(/<LocalizedLink[\s\S]*?>/g) ?? [];
      const fenLinks = blocks.filter((b) => b.includes("aiSearch("));
      expect(
        fenLinks.length,
        `${file} imports aiSearch but has no LocalizedLink using it`
      ).toBeGreaterThan(0);

      for (const link of fenLinks) {
        const hasNofollow =
          /rel=\{aiLinkRel\(/.test(link) ||
          /rel=["'][^"']*\bnofollow\b/.test(link);
        expect(
          hasNofollow,
          `${file} has an /ai?fen= LocalizedLink missing rel="nofollow":\n${link}`
        ).toBe(true);
      }
      checked.push(file);
    }

    expect(checked).toEqual(
      expect.arrayContaining(["board-island.tsx", "endgame-sections.tsx"])
    );
  });

  it.each(["king-and-rook-page.tsx", "king-and-queen-page.tsx"])(
    "%s uses the shared endgame practice links",
    (file) => {
      const src = readFileSync(join(CONTENT_DIR, file), "utf8");
      expect(src).toContain('from "./endgame-sections"');
      expect(src).toContain("endgameBlocks(");
      expect(src).toMatch(/<EndgameSections\b[\s\S]*?\bpractice\(/);
    }
  );
});
