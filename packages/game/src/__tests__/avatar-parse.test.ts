import { describe, expect, it } from "vite-plus/test";
import { AVATAR_JSON_MAX, parseAvatar, randomAvatar } from "../avatar";
import { avatarConfigSchema } from "../avatar-schema";
import { mulberry32 } from "../xiangqi/engine/search";

/** What the zod schema says about `value` (parseAvatar must agree). */
const viaZod = (value: unknown) => {
  const r = avatarConfigSchema.safeParse(value);
  return r.success ? r.data : null;
};

const ODD_VALUES: unknown[] = [
  undefined,
  null,
  0,
  1,
  2,
  -1,
  0.5,
  1.5,
  -0,
  Number.NaN,
  Number.POSITIVE_INFINITY,
  -7,
  7,
  "",
  "auto",
  "#ff0000",
  "#FF00AA",
  "#ff00",
  "red",
  "cat",
  "smile",
  "grid",
  "sky",
  "crown",
  true,
  false,
  [],
  [1],
  {},
  { a: 1 },
];

describe("parseAvatar agrees with avatarConfigSchema", () => {
  it("on random avatars and every way to break them", () => {
    const rand = mulberry32(42);
    const pick = <T>(list: readonly T[]) =>
      list[Math.floor(rand() * list.length)]!;
    let checked = 0;
    for (let i = 0; i < 4000; i++) {
      const a = JSON.parse(JSON.stringify(randomAvatar(rand))) as Record<
        string,
        unknown
      >;
      if (rand() < 0.3)
        (a.stickers as unknown[]).push(
          ...JSON.parse(JSON.stringify(randomAvatar(rand).stickers))
        );
      // one or two changes
      for (let k = rand() < 0.5 ? 1 : 2; k > 0; k--) {
        const r = rand();
        if (r < 0.35) {
          const key = pick([
            "v",
            "base",
            "expr",
            "bg",
            "color",
            "stickers",
            "x",
          ]);
          if (rand() < 0.3) delete a[key];
          else a[key] = pick(ODD_VALUES);
        } else if (
          r < 0.75 &&
          Array.isArray(a.stickers) &&
          typeof a.stickers[0] === "object" &&
          a.stickers[0] !== null
        ) {
          const s = a.stickers[0] as Record<string, unknown>;
          const key = pick(["id", "x", "y", "scale", "rot", "color", "z"]);
          if (rand() < 0.3) delete s[key];
          else s[key] = pick(ODD_VALUES);
        } else if (r < 0.85) a.stickers = pick(ODD_VALUES);
        // else: unchanged (valid)
      }
      expect(parseAvatar(a)).toStrictEqual(viaZod(a));
      checked++;
    }
    expect(checked).toBe(4000);
  });

  it("on odd inputs", () => {
    for (const v of [...ODD_VALUES, new Date(), [{ v: 1 }]])
      expect(parseAvatar(v)).toStrictEqual(
        v == null || v === "" ? null : viaZod(typeof v === "string" ? null : v)
      );
  });

  it("parses JSON text, rejects long or broken text", () => {
    const a = randomAvatar(mulberry32(7));
    expect(parseAvatar(JSON.stringify(a))).toStrictEqual(viaZod(a));
    expect(parseAvatar("{not json")).toBeNull();
    expect(parseAvatar(" ".repeat(AVATAR_JSON_MAX + 1))).toBeNull();
  });

  it("keeps an optional colour given as undefined, like zod", () => {
    const a = {
      v: 1,
      base: "cat",
      expr: "smile",
      bg: "grid",
      color: undefined,
    };
    expect(parseAvatar(a)).toStrictEqual(viaZod(a));
    expect(Object.keys(parseAvatar(a)!)).toEqual(Object.keys(viaZod(a)!));
  });
});
