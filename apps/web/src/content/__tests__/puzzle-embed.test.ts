/**
 * The 每日一题 widget (/embed/puzzle, lib/embed.ts): which puzzle it shows
 * — today's of the asked game, the same one /puzzles shows — and that it
 * changes with the UTC day.
 */
import { describe, expect, it } from "vite-plus/test";
import { EMBED_PATH, embedCode, embedVariant, isEmbedPath } from "@/lib/embed";
import { utcDay } from "../puzzles/daily";
import { dailyPuzzlesOf } from "../puzzles/today";

describe("embed widget", () => {
  it("shows the asked game's puzzle (chess when unsure)", () => {
    expect(embedVariant("xiangqi")).toBe("xiangqi");
    expect(embedVariant("chess")).toBe("chess");
    for (const v of [undefined, "", "go", 1, ["xiangqi"]])
      expect(embedVariant(v)).toBe("chess");
  });

  it("changes puzzle at midnight UTC, the same as /puzzles", async () => {
    const midnight = Date.parse("2026-11-13T00:00:00Z");
    const before = utcDay(midnight - 1);
    const after = utcDay(midnight);
    expect([before, after]).toEqual(["2026-11-12", "2026-11-13"]);
    const [a, a2, b] = await Promise.all([
      dailyPuzzlesOf(before),
      dailyPuzzlesOf(before),
      dailyPuzzlesOf(after),
    ]);
    for (const v of ["chess", "xiangqi"] as const) {
      // the same all day long, for everyone
      expect(a2[v].id).toBe(a[v].id);
      // a new one the next day
      expect(b[v].id).not.toBe(a[v].id);
      expect(a[v].variant).toBe(v);
      expect(a[v].answer.en).toBeTruthy();
      expect(a[v].answer.zh).toBeTruthy();
    }
    // Thursday ★★, Friday ★
    expect(a.chess.level).toBe(2);
    expect(b.chess.level).toBe(1);
  });

  it("a week of days: never the same puzzle twice in a row", async () => {
    let last = await dailyPuzzlesOf("2026-11-01");
    for (let d = 2; d <= 15; d++) {
      const day = `2026-11-${String(d).padStart(2, "0")}`;
      const next = await dailyPuzzlesOf(day);
      expect(next.chess.id).not.toBe(last.chess.id);
      expect(next.xiangqi.id).not.toBe(last.xiangqi.id);
      last = next;
    }
  });

  it("embed paths: /embed/… and /zh/embed/… only", () => {
    expect(isEmbedPath("/embed/puzzle")).toBe(true);
    expect(isEmbedPath("/zh/embed/puzzle")).toBe(true);
    for (const p of [
      "/embedded",
      "/embed/nope",
      "/embed/puzzle/x",
      "/zh/embed",
      "/puzzles",
      "/en/embed/puzzle",
      "/x/embed/puzzle",
    ])
      expect(isEmbedPath(p), p).toBe(false);
    expect(EMBED_PATH.source).toContain("embed");
  });

  it("the iframe code people copy", () => {
    const code = embedCode("xiangqi", "zh", "每日象棋题", "每日一题来自"); // i18n-keep: same
    expect(code).toBe(
      '<iframe src="https://papergenerals.com/zh/embed/puzzle?variant=xiangqi" width="400" height="700" title="每日象棋题" loading="lazy" style="border:0;max-width:100%"></iframe>\n<p>每日一题来自<a href="https://papergenerals.com/zh/puzzles">纸上谈兵</a></p>' // i18n-keep: same
    );
    const en = embedCode(
      "chess",
      "en",
      "Daily chess puzzle · Paper Generals",
      "Daily puzzle by"
    );
    expect(en).toContain(
      'src="https://papergenerals.com/embed/puzzle?variant=chess"'
    );
    // The credit link says only the brand (no keyword anchor).
    expect(en).toContain(
      '<p>Daily puzzle by <a href="https://papergenerals.com/puzzles">Paper Generals</a></p>'
    );
  });
});
