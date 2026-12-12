import { describe, expect, it } from "vite-plus/test";
import { resolveLocalizedParam } from "@/components/i18n/localized-link";
import { localeParams } from "../locale-params";

describe("localeParams", () => {
  it("normalizes empty string and undefined to { locale: undefined }", () => {
    expect(localeParams.parse({ locale: "" })).toEqual({ locale: undefined });
    expect(localeParams.parse({ locale: undefined })).toEqual({
      locale: undefined,
    });
    expect(localeParams.parse({})).toEqual({ locale: undefined });
  });

  it("accepts valid locales and rejects unknown segments", () => {
    expect(localeParams.parse({ locale: "en" })).toEqual({ locale: "en" });
    expect(localeParams.parse({ locale: "zh" })).toEqual({ locale: "zh" });
    expect(localeParams.parse({ locale: "ja" })).toEqual({ locale: "ja" });
    expect(localeParams.parse({ locale: "fr" })).toBe(false);
    expect(localeParams.parse({ locale: "not-a-locale" })).toBe(false);
  });

  it("stringifies empty locale as undefined and preserves non-empty locales", () => {
    expect(localeParams.stringify({ locale: "" })).toEqual({
      locale: undefined,
    });
    expect(localeParams.stringify({ locale: undefined })).toEqual({
      locale: undefined,
    });
    expect(localeParams.stringify({ locale: "ja" })).toEqual({ locale: "ja" });
    expect(localeParams.stringify({ locale: "zh" })).toEqual({ locale: "zh" });
  });
});

describe("LocalizedLink resolveLocalizedParam", () => {
  it("never returns empty string for English links", () => {
    expect(resolveLocalizedParam("/", "en")).toBeUndefined();
    expect(resolveLocalizedParam("/rules/chess", "en")).toBeUndefined();
    expect(
      resolveLocalizedParam("/games/chess/opera-game", "en")
    ).toBeUndefined();
  });

  it("keeps zh prefix for Chinese links", () => {
    expect(resolveLocalizedParam("/", "zh")).toBe("zh");
    expect(resolveLocalizedParam("/rules/xiangqi", "zh")).toBe("zh");
    expect(resolveLocalizedParam("/games/chess/opera-game", "zh")).toBe("zh");
  });

  it("keeps ja prefix for translated pages and falls back to undefined (not empty string) for untranslated pages", () => {
    expect(resolveLocalizedParam("/", "ja")).toBe("ja");
    expect(resolveLocalizedParam("/rules/xiangqi", "ja")).toBe("ja");
    expect(resolveLocalizedParam("/rules/chess", "ja")).toBe("ja");
    expect(resolveLocalizedParam("/games", "ja")).toBe("ja");
    expect(resolveLocalizedParam("/for-parents", "ja")).toBe("ja");
    expect(
      resolveLocalizedParam("/games/chess/opera-game", "ja")
    ).toBeUndefined();
    expect(
      resolveLocalizedParam("/rules/chess/castling", "ja")
    ).toBeUndefined();
    expect(resolveLocalizedParam("/players/paul-morphy", "ja")).toBeUndefined();
  });
});
