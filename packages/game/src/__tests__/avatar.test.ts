import { describe, expect, it } from "vite-plus/test";
import {
  AVATAR_BASES,
  AVATAR_BGS,
  AVATAR_COLORS,
  AVATAR_EXPRS,
  AVATAR_HEADWEAR,
  AVATAR_JSON_MAX,
  type AvatarConfig,
  avatarConfigSchema,
  avatarFromSeed,
  avatarOf,
  guestAvatarSeed,
  headwearSticker,
  MAX_AVATAR_STICKERS,
  parseAvatar,
  randomAvatar,
  ROBOT_AVATAR,
  serializeAvatar,
  STICKER_IDS,
} from "../index";

const sample: AvatarConfig = {
  v: 1,
  base: "fox",
  expr: "wink",
  bg: "rays",
  color: "sky",
  stickers: [{ id: "crown", x: 0.5, y: 0.84, scale: 1.6, rot: 0.1 }],
};

describe("avatar config", () => {
  it("has about 30 elements", () => {
    const n =
      AVATAR_BASES.length +
      AVATAR_EXPRS.length +
      AVATAR_BGS.length +
      AVATAR_COLORS.length;
    expect(AVATAR_BASES).toHaveLength(12);
    expect(n).toBe(30);
  });

  it("accepts a valid config (colour and stickers optional)", () => {
    expect(avatarConfigSchema.parse(sample)).toEqual(sample);
    const bare = avatarConfigSchema.parse({
      v: 1,
      base: "cat",
      expr: "smile",
      bg: "grid",
    });
    expect(bare.stickers).toEqual([]);
    expect(bare.color).toBeUndefined();
  });

  it("rejects unknown ids", () => {
    for (const bad of [
      { ...sample, base: "dragon" },
      { ...sample, expr: "angry" },
      { ...sample, bg: "plaid" },
      { ...sample, color: "gold" },
      { ...sample, stickers: [{ ...sample.stickers[0], id: "unicorn" }] },
      { ...sample, v: 2 },
    ])
      expect(avatarConfigSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects out-of-range stickers and too many of them", () => {
    const s = sample.stickers[0]!;
    for (const bad of [
      { ...s, x: 1.2 },
      { ...s, y: -0.1 },
      { ...s, scale: 5 },
      { ...s, rot: 20 },
      { ...s, color: "red" },
    ])
      expect(
        avatarConfigSchema.safeParse({ ...sample, stickers: [bad] }).success
      ).toBe(false);
    const max = Array.from({ length: MAX_AVATAR_STICKERS }, () => s);
    expect(
      avatarConfigSchema.safeParse({ ...sample, stickers: max }).success
    ).toBe(true);
    expect(
      avatarConfigSchema.safeParse({ ...sample, stickers: [...max, s] }).success
    ).toBe(false);
  });

  it("parses JSON text and objects; null for junk", () => {
    expect(parseAvatar(serializeAvatar(sample))).toEqual(sample);
    expect(parseAvatar(sample)).toEqual(sample);
    expect(parseAvatar(null)).toBeNull();
    expect(parseAvatar(undefined)).toBeNull();
    expect(parseAvatar("")).toBeNull();
    expect(parseAvatar("{not json")).toBeNull();
    expect(parseAvatar('{"v":1}')).toBeNull();
    expect(parseAvatar(`"${"x".repeat(AVATAR_JSON_MAX)}"`)).toBeNull();
  });

  it("serializes compactly with rounded numbers", () => {
    const text = serializeAvatar({
      ...sample,
      stickers: [{ ...sample.stickers[0]!, x: 0.123456789 }],
    });
    expect(text).toContain('"x":0.123');
    expect(text.length).toBeLessThan(200);
    // three stickers with colours still fit easily
    const big = serializeAvatar({
      ...sample,
      stickers: Array.from({ length: 3 }, () => ({
        ...sample.stickers[0]!,
        color: "#abcdef",
      })),
    });
    expect(big.length).toBeLessThan(AVATAR_JSON_MAX / 2);
  });
});

describe("random avatars", () => {
  it("are always valid", () => {
    for (let i = 0; i < 500; i++) {
      const a = randomAvatar();
      expect(avatarConfigSchema.safeParse(a).success).toBe(true);
      expect(a.stickers.length).toBeLessThanOrEqual(1);
      for (const s of a.stickers)
        expect(AVATAR_HEADWEAR as readonly string[]).toContain(s.id);
    }
  });

  it("cover every element", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      const a = avatarFromSeed(`u${i}`);
      seen.add(`b:${a.base}`).add(`e:${a.expr}`).add(`g:${a.bg}`);
      if (a.color) seen.add(`c:${a.color}`);
    }
    expect(seen.size).toBe(30);
  });

  it("keep hats off the bunny's ears", () => {
    for (let i = 0; i < 200; i++)
      expect(["flower", "bow", "sprout"]).toContain(
        headwearSticker("bunny").id
      );
  });

  it("only use real sticker ids", () => {
    for (const id of AVATAR_HEADWEAR)
      expect(STICKER_IDS as readonly string[]).toContain(id);
  });
});

describe("fixed avatars (guests, older accounts)", () => {
  it("are the same for the same id, every time", () => {
    expect(avatarFromSeed("user_123")).toEqual(avatarFromSeed("user_123"));
    const guest = guestAvatarSeed("abcdef1234567890");
    expect(guest).toBe("guest:abcdef1234567890");
    expect(avatarFromSeed(guest)).toEqual(avatarFromSeed(guest));
  });

  it("differ between ids", () => {
    const keys = new Set(
      Array.from({ length: 200 }, (_, i) =>
        serializeAvatar(avatarFromSeed(`guest:${i}`))
      )
    );
    expect(keys.size).toBeGreaterThan(190);
  });

  it("avatarOf prefers a valid saved avatar", () => {
    expect(avatarOf({ id: "a", avatar: serializeAvatar(sample) })).toEqual(
      sample
    );
    expect(avatarOf({ id: "a", avatar: null })).toEqual(avatarFromSeed("a"));
    expect(avatarOf({ id: "a", avatar: '{"v":1,"base":"x"}' })).toEqual(
      avatarFromSeed("a")
    );
    expect(avatarOf({ id: "a" })).toEqual(avatarFromSeed("a"));
  });

  it("the robot is a valid fixed avatar", () => {
    expect(avatarConfigSchema.parse(ROBOT_AVATAR)).toEqual(ROBOT_AVATAR);
    expect(ROBOT_AVATAR.base).toBe("robot");
  });
});
