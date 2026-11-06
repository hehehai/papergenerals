import { describe, expect, it } from "vite-plus/test";
import {
  HOLIDAY_RULES,
  LUNAR_HOLIDAYS,
  seasonalThemes,
  withSeasonalFirst,
} from "../stickers/holidays";

const on = (y: number, m: number, d: number) => new Date(y, m - 1, d, 9);

describe("应节 themes", () => {
  it("has 春节 and 中秋 for the coming years, in the right season", () => {
    for (const y of Object.keys(LUNAR_HOLIDAYS).map(Number)) {
      const h = LUNAR_HOLIDAYS[y]!;
      expect(h).toBeDefined();
      // 春节 falls between Jan 21 and Feb 20, 中秋 between Sep 7 and Oct 8
      const sf = h.springFestival[0] * 100 + h.springFestival[1];
      const ma = h.midAutumn[0] * 100 + h.midAutumn[1];
      expect(sf).toBeGreaterThanOrEqual(121);
      expect(sf).toBeLessThanOrEqual(220);
      expect(ma).toBeGreaterThanOrEqual(907);
      expect(ma).toBeLessThanOrEqual(1008);
    }
    // the whole table, checked against a lunar calendar: a typo fails here
    expect(
      Object.entries(LUNAR_HOLIDAYS).map(
        ([y, h]) =>
          `${y} ${h.springFestival.join("/")} ${h.midAutumn.join("/")}`
      )
    ).toEqual([
      "2025 1/29 10/6",
      "2026 2/17 9/25",
      "2027 2/6 9/15",
      "2028 1/26 10/3",
      "2029 2/13 9/22",
      "2030 2/3 9/12",
      "2031 1/23 10/1",
      "2032 2/11 9/19",
      "2033 1/31 9/8",
      "2034 2/19 9/27",
      "2035 2/8 9/16",
      "2036 1/28 10/4",
    ]);
  });

  it("covers at least the next three years (extend the table in time)", () => {
    const years = Object.keys(LUNAR_HOLIDAYS).map(Number);
    expect(Math.max(...years)).toBeGreaterThanOrEqual(
      new Date().getFullYear() + 3
    );
  });

  it("puts the nearest holiday first", () => {
    expect(seasonalThemes(on(2026, 10, 25))).toEqual(["halloween"]);
    expect(seasonalThemes(on(2026, 12, 20))).toEqual(["christmas"]);
    expect(seasonalThemes(on(2026, 12, 31))).toEqual(["christmas"]);
    expect(seasonalThemes(on(2026, 7, 1))).toEqual([]);
    // 2027-02-06 is 春节: three weeks before, through 元宵
    expect(seasonalThemes(on(2027, 1, 16))).toEqual(["spring-festival"]);
    expect(seasonalThemes(on(2027, 2, 21))).toEqual(["spring-festival"]);
    expect(seasonalThemes(on(2027, 2, 22))).toEqual([]);
    // 2028-01-26 is 春节: its window starts on Jan 5
    expect(seasonalThemes(on(2028, 1, 5))).toEqual(["spring-festival"]);
    expect(seasonalThemes(on(2028, 1, 4))).toEqual([]);
    // 中秋 2028 is Oct 3, close to Halloween's window (Oct 15)
    expect(seasonalThemes(on(2028, 10, 1))).toEqual(["mid-autumn"]);
    expect(seasonalThemes(on(2028, 10, 16))).toEqual(["halloween"]);
  });

  it("only uses existing theme ids and keeps the others in order", () => {
    expect(HOLIDAY_RULES.map((r) => r.theme)).toEqual([
      "spring-festival",
      "mid-autumn",
      "halloween",
      "christmas",
    ]);
    const themes = ["gentleman", "garden", "christmas", "halloween"].map(
      (id) => ({ id })
    );
    expect(withSeasonalFirst(themes, ["halloween"]).map((t) => t.id)).toEqual([
      "halloween",
      "gentleman",
      "garden",
      "christmas",
    ]);
    expect(withSeasonalFirst(themes, []).map((t) => t.id)).toEqual([
      "gentleman",
      "garden",
      "christmas",
      "halloween",
    ]);
  });
});
