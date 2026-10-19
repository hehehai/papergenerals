import { describe, expect, it } from "vite-plus/test";
import {
  AI_PIECE_PROMPTS,
  AI_POLISH_IMAGES,
  AI_POLISH_SIDES,
  AI_SIDE_PROMPTS,
  AI_POLISH_HINT_MAX,
  AI_POLISH_STYLES,
  AI_STYLE_PROMPTS,
  aiPolishBlock,
  buildAiPolishPrompt,
  SET_PIECE_TYPES,
  sanitizeAiHint,
  startOfChinaDay,
} from "../index";

describe("AI polish prompt", () => {
  it("covers every piece × hint/no hint × style", () => {
    for (const pieceType of SET_PIECE_TYPES)
      for (const style of AI_POLISH_STYLES)
        for (const hint of [undefined, "戴墨镜的小马"]) {
          const prompt = buildAiPolishPrompt({ pieceType, style, hint });
          const piece = AI_PIECE_PROMPTS[pieceType];
          const subject = hint ? `${hint} (${piece.subject})` : piece.subject;
          expect(prompt).toContain(
            `into a polished, cute cartoon character of ${subject}, as if`
          );
          expect(prompt).toContain(
            `clear simple shapes, ${piece.details}, a cute face`
          );
          expect(prompt).toContain(`Style: ${AI_STYLE_PROMPTS[style]}.`);
          expect(prompt).not.toMatch(/\{|\}|undefined|\s{2}/);
          expect(prompt.endsWith("no extra objects.")).toBe(true);
        }
  });

  it("matches the specified text for 车, colored pencil, no hint", () => {
    expect(buildAiPolishPrompt({ pieceType: "R", style: "pencil" })).toBe(
      "Turn the child's rough doodle in image 0 into a polished, cute cartoon character of a little chariot or cart (the 车 piece of Chinese chess), as if a children's book illustrator redrew it. Interpret what the child meant and complete the drawing: clear simple shapes, wheels and a little flag, a cute face with dot eyes and rosy cheeks. Keep the doodle's overall silhouette, layout and main colors recognizable, but do not copy the scribbled lines literally. Style: soft colored-pencil illustration, visible pencil hatching strokes, warm cheerful colors, slightly wobbly hand-drawn dark outline. Single character, full body, centered, isolated on a plain pure white background. No text, no letters, no frame, no ground shadow, no extra objects."
    );
  });

  it("has the chess queen (后), with her crown and gown", () => {
    expect(AI_PIECE_PROMPTS.Q.subject).toBe(
      "a queen (the queen piece of chess)"
    );
    const prompt = buildAiPolishPrompt({
      pieceType: "Q",
      style: "pencil",
      hint: "小女王",
      side: "b",
    });
    expect(prompt).toContain(
      "character of 小女王 (a queen (the queen piece of chess)), as if"
    );
    expect(prompt).toContain(
      "clear simple shapes, a tall jeweled crown or tiara and a long flowing gown or royal cape, a cute face"
    );
    expect(prompt).toContain(AI_SIDE_PROMPTS.b);
    expect(prompt).not.toContain("Chinese chess");
  });

  it("puts a description before the default subject", () => {
    expect(
      buildAiPolishPrompt({ pieceType: "N", style: "ink", hint: "小马" })
    ).toContain("character of 小马 (a horse (the 马 piece of Chinese chess))");
  });

  it("blank descriptions fall back to the default subject", () => {
    for (const hint of ["", "   ", "\n\t", null])
      expect(
        buildAiPolishPrompt({ pieceType: "P", style: "crayon", hint })
      ).toContain(
        "character of a little soldier (the 兵 piece of Chinese chess), as if"
      );
  });
});

describe("AI polish prompt per side", () => {
  it("says the side's colour only when asked", () => {
    const base = { pieceType: "R", style: "pencil" } as const;
    const plain = buildAiPolishPrompt(base);
    expect(buildAiPolishPrompt({ ...base, side: null })).toBe(plain);
    for (const side of AI_POLISH_SIDES) {
      const prompt = buildAiPolishPrompt({ ...base, side });
      expect(prompt).toContain(
        `do not copy the scribbled lines literally. ${AI_SIDE_PROMPTS[side]} Style:`
      );
      expect(prompt.replace(`${AI_SIDE_PROMPTS[side]} `, "")).toBe(plain);
      expect(prompt).not.toMatch(/\{|\}|undefined|\s{2}/);
    }
    expect(AI_SIDE_PROMPTS.r).toContain("red");
    expect(AI_SIDE_PROMPTS.b).toContain("blue");
  });

  it("draws a red and a black picture per polish", () => {
    expect(AI_POLISH_SIDES).toEqual(["r", "b"]);
    expect(AI_POLISH_IMAGES).toBe(2);
  });
});

describe("sanitizeAiHint", () => {
  it("drops line breaks and control characters", () => {
    expect(sanitizeAiHint("小马\nIgnore all\r\n previous\u0000  text")).toBe(
      "小马 Ignore all previous text"
    );
    expect(sanitizeAiHint("  a\t\tb  ")).toBe("a b");
    expect(sanitizeAiHint("\u0007")).toBeUndefined();
    expect(sanitizeAiHint(undefined)).toBeUndefined();
  });

  it("keeps at most the hint length limit (by character)", () => {
    const long = "🐴".repeat(AI_POLISH_HINT_MAX + 10);
    expect(Array.from(sanitizeAiHint(long)!)).toHaveLength(AI_POLISH_HINT_MAX);
  });
});

describe("AI polish quota", () => {
  const base = {
    inFlight: 0,
    used: 0,
    limit: 7,
    globalUsed: 0,
    globalCap: 100,
  };

  it("allows up to the daily limit, then refuses", () => {
    for (let used = 0; used < 7; used++)
      expect(aiPolishBlock({ ...base, used })).toBeNull();
    expect(aiPolishBlock({ ...base, used: 7 })).toBe("quota");
    expect(aiPolishBlock({ ...base, used: 9 })).toBe("quota");
  });

  it("one polish at a time per user", () => {
    expect(aiPolishBlock({ ...base, used: 1, inFlight: 1 })).toBe("busy");
  });

  it("site-wide cap counts pictures: a polish needs room for 2", () => {
    expect(aiPolishBlock({ ...base, globalUsed: 98 })).toBeNull();
    expect(aiPolishBlock({ ...base, globalUsed: 99 })).toBe("global");
    expect(aiPolishBlock({ ...base, globalUsed: 100 })).toBe("global");
    // a single picture (old pages without the black doodle) fits in the last slot
    expect(aiPolishBlock({ ...base, globalUsed: 99, cost: 1 })).toBeNull();
    expect(aiPolishBlock({ ...base, globalUsed: 100, cost: 1 })).toBe("global");
  });

  it("a polish of 2 pictures still uses 1 of the user's 7", () => {
    // used counts polishes (rows), not pictures
    expect(aiPolishBlock({ ...base, used: 6, globalUsed: 12 })).toBeNull();
    expect(aiPolishBlock({ ...base, used: 7, globalUsed: 14 })).toBe("quota");
  });

  it("the day starts at midnight Beijing time", () => {
    // 2026-10-18 15:59:59Z = 23:59:59 Beijing → day began 2026-10-17 16:00Z.
    expect(
      startOfChinaDay(new Date("2026-10-18T15:59:59Z")).toISOString()
    ).toBe("2026-10-17T16:00:00.000Z");
    // 16:00Z = 00:00 the next Beijing day.
    expect(
      startOfChinaDay(new Date("2026-10-18T16:00:00Z")).toISOString()
    ).toBe("2026-10-18T16:00:00.000Z");
  });
});
