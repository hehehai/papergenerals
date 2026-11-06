/**
 * 应节: when a holiday is near, its 一键装扮 theme moves to the front of the
 * workshop's theme row with a little 「应节」 badge. Pure date rules (local
 * calendar date of the device), no React; the panel calls `seasonalThemes`.
 *
 * Lunar holidays (春节 = 正月初一, 中秋 = 八月十五) move every year: their
 * Gregorian dates are in the table below (checked against a lunar calendar
 * library). Years outside the table simply have no 春节 / 中秋 window — add
 * the next years before 2036 runs out.
 */

/** Gregorian [month, day] of 春节 and 中秋 per year. */
export const LUNAR_HOLIDAYS: Record<
  number,
  { springFestival: [number, number]; midAutumn: [number, number] }
> = {
  2025: { springFestival: [1, 29], midAutumn: [10, 6] },
  2026: { springFestival: [2, 17], midAutumn: [9, 25] },
  2027: { springFestival: [2, 6], midAutumn: [9, 15] },
  2028: { springFestival: [1, 26], midAutumn: [10, 3] },
  2029: { springFestival: [2, 13], midAutumn: [9, 22] },
  2030: { springFestival: [2, 3], midAutumn: [9, 12] },
  2031: { springFestival: [1, 23], midAutumn: [10, 1] },
  2032: { springFestival: [2, 11], midAutumn: [9, 19] },
  2033: { springFestival: [1, 31], midAutumn: [9, 8] },
  2034: { springFestival: [2, 19], midAutumn: [9, 27] },
  2035: { springFestival: [2, 8], midAutumn: [9, 16] },
  2036: { springFestival: [1, 28], midAutumn: [10, 4] },
};

/**
 * A holiday theme's window: from `before` days before the day to `after`
 * days after it (春节 runs to 元宵, the 15th day).
 */
interface HolidayRule {
  /** The 一键装扮 theme id (DECOR_THEMES). */
  theme: string;
  /** The holiday's date in a given year, or null if unknown. */
  day: (year: number) => [number, number] | null;
  before: number;
  after: number;
}

export const HOLIDAY_RULES: readonly HolidayRule[] = [
  {
    theme: "spring-festival",
    day: (y) => LUNAR_HOLIDAYS[y]?.springFestival ?? null,
    before: 21,
    after: 15,
  },
  {
    theme: "mid-autumn",
    day: (y) => LUNAR_HOLIDAYS[y]?.midAutumn ?? null,
    before: 14,
    after: 2,
  },
  { theme: "halloween", day: () => [10, 31], before: 16, after: 1 },
  { theme: "christmas", day: () => [12, 25], before: 24, after: 6 },
];

const DAY = 86_400_000;
/** Days since the epoch of a local calendar date (DST-proof: UTC noon). */
const dayNumber = (y: number, m: number, d: number) =>
  Math.round(Date.UTC(y, m - 1, d, 12) / DAY);

/**
 * The holiday themes in season on `now` (local date), nearest holiday first.
 * Windows can cross the new year (春节 in late January is looked up in the
 * year before and after too).
 */
export function seasonalThemes(now: Date = new Date()): string[] {
  const today = dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const hits: { theme: string; dist: number }[] = [];
  for (const rule of HOLIDAY_RULES) {
    let best: number | null = null;
    for (const y of [
      now.getFullYear() - 1,
      now.getFullYear(),
      now.getFullYear() + 1,
    ]) {
      const md = rule.day(y);
      if (!md) continue;
      const diff = today - dayNumber(y, md[0], md[1]);
      if (diff >= -rule.before && diff <= rule.after)
        if (best === null || Math.abs(diff) < Math.abs(best)) best = diff;
    }
    if (best !== null) hits.push({ theme: rule.theme, dist: Math.abs(best) });
  }
  return hits.sort((a, b) => a.dist - b.dist).map((h) => h.theme);
}

/** Themes reordered: the ones in season first (in `seasonal` order). */
export function withSeasonalFirst<T extends { id: string }>(
  themes: readonly T[],
  seasonal: readonly string[]
): T[] {
  const rank = (t: T) => {
    const i = seasonal.indexOf(t.id);
    return i < 0 ? seasonal.length : i;
  };
  return themes
    .map((t, i) => ({ t, i }))
    .sort((a, b) => rank(a.t) - rank(b.t) || a.i - b.i)
    .map(({ t }) => t);
}
