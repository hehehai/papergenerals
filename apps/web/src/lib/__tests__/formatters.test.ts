import { format } from "date-fns";
import { ja, zhCN } from "date-fns/locale";
import { describe, expect, it } from "vite-plus/test";
import { formatDate, formatDateTime } from "../formatters";

describe("fixed local date formats", () => {
  it.each(["en", "zh", "ja"])("matches date-fns in %s", (lang) => {
    const opts =
      lang === "en" ? undefined : { locale: lang === "ja" ? ja : zhCN };
    const date = lang === "en" ? "MMM d, yyyy" : "yyyy年M月d日"; // i18n-keep: reference date pattern
    const time = date + (lang === "en" ? ", HH:mm" : " HH:mm");
    const values = [
      ...Array.from({ length: 12 }, (_, m) => new Date(2024, m, 1, 0, 5)),
      new Date(2024, 1, 29, 23, 59),
      "2026-01-01T00:00:00Z",
      Date.UTC(2025, 11, 31, 23, 59),
      "0001-01-01T00:00:00Z",
    ];
    for (const value of values) {
      const local = new Date(value);
      expect(formatDate(value, "", lang)).toBe(format(local, date, opts));
      expect(formatDateTime(value, "", lang)).toBe(format(local, time, opts));
    }
  });

  it("keeps the fallback for missing or invalid dates", () => {
    for (const value of [null, undefined, 0, "", "bad", new Date(NaN)]) {
      expect(formatDate(value, "—")).toBe("—");
      expect(formatDateTime(value, "—")).toBe("—");
    }
  });
});
