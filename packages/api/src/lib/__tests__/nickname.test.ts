import {
  charCount,
  cleanNickname,
  GUEST_NAME_MAX,
  NICKNAME_MAX,
  nicknameProblem,
  sanitizeNickname,
  updateProfileSchema,
  userCreateSchema,
  signUpSchema,
} from "@papergenerals/common";
import { describe, expect, it } from "vite-plus/test";

const ZW = String.fromCharCode(0x200b); // zero-width space
const ZWJ = String.fromCharCode(0x200d);
const RLO = String.fromCharCode(0x202e); // right-to-left override
const BOM = String.fromCharCode(0xfeff);
const HANGUL_FILLER = String.fromCharCode(0x3164);

describe("nicknames", () => {
  it("drops control, zero-width and direction characters", () => {
    expect(cleanNickname(`小${ZW}明${ZWJ}${BOM}`)).toBe("小明");
    expect(cleanNickname(`${RLO}evil\u0000name\u0007`)).toBe("evilname");
    expect(cleanNickname(HANGUL_FILLER)).toBe("");
    expect(cleanNickname(`${ZW}${ZW}`)).toBe("");
  });
  it("folds whitespace and trims", () => {
    expect(cleanNickname("  小\t\n明 　 同学  ")).toBe("小 明 同学");
  });
  it("counts characters, not UTF-16 units, and cuts at 20", () => {
    expect(charCount("小明🙂")).toBe(3);
    const long = "棋".repeat(25);
    expect(charCount(sanitizeNickname(long))).toBe(NICKNAME_MAX);
    const emoji = "🙂".repeat(21);
    expect(sanitizeNickname(emoji)).toBe("🙂".repeat(20));
    expect(sanitizeNickname("a".repeat(30), GUEST_NAME_MAX)).toHaveLength(16);
    expect(sanitizeNickname(undefined)).toBe("");
  });
  it("says what's wrong", () => {
    expect(nicknameProblem(` ${ZW} `)).toBe("empty");
    expect(nicknameProblem("棋".repeat(21))).toBe("too_long");
    expect(nicknameProblem(`${"棋".repeat(20)}${ZW}`)).toBeNull();
  });
  it("profile, sign-up and admin schemas use the same rule", () => {
    expect(updateProfileSchema.parse({ name: ` 小${ZW}明 ` }).name).toBe(
      "小明"
    );
    expect(
      updateProfileSchema.safeParse({ name: "棋".repeat(21) }).success
    ).toBe(false);
    expect(updateProfileSchema.safeParse({ name: ZW }).success).toBe(false);
    expect(
      signUpSchema.safeParse({
        name: "棋".repeat(21),
        email: "a@b.cn",
        password: "Abcdefg1",
        passwordConfirmation: "Abcdefg1",
        image: null,
      }).success
    ).toBe(false);
    expect(
      userCreateSchema.safeParse({
        name: "棋".repeat(21),
        email: "a@b.cn",
        password: "12345678",
      }).success
    ).toBe(false);
  });
});
