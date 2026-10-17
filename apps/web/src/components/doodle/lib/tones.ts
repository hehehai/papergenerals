/**
 * Colored-pencil palettes taken from the mockups (docs/design/mockups).
 * `fill` = hachure pencil color, `bg` = flat paper tint under it,
 * `stroke` = ink line, `text` = label color,
 * `accent` = saturated pen color for underlines / loops.
 */
export const TONES = {
  red: {
    fill: "#f39a6a",
    bg: "#fde6d4",
    stroke: "#8f3a20",
    text: "#2f2b3a",
    accent: "#e0572e",
  },
  blue: {
    fill: "#8a9ae0",
    bg: "#e6eafb",
    stroke: "#232b6e",
    text: "#2f2b3a",
    accent: "#4357b8",
  },
  green: {
    fill: "#9cc77a",
    bg: "#e8f5dc",
    stroke: "#3f6a2a",
    text: "#2f2b3a",
    accent: "#3f8a3a",
  },
  yellow: {
    fill: "#f3c24a",
    bg: "#fff4d4",
    stroke: "#8a6a10",
    text: "#2f2b3a",
    accent: "#c99a10",
  },
  purple: {
    fill: "#b9a0e8",
    bg: "#efe8fb",
    stroke: "#4a3a80",
    text: "#2f2b3a",
    accent: "#6a4ab8",
  },
  pink: {
    fill: "#f2a0a8",
    bg: "#fde4e7",
    stroke: "#a64a5a",
    text: "#2f2b3a",
    accent: "#d0607a",
  },
  plain: {
    fill: undefined,
    bg: "#fffdf6",
    stroke: "#4a4558",
    text: "#2f2b3a",
    accent: "#2f2b3a",
  },
  /** Muted / secondary: thin grey pencil outline, no fill. */
  ghost: {
    fill: undefined,
    bg: undefined,
    stroke: "#9a93a0",
    text: "#6a6470",
    accent: "#9a93a0",
  },
  /** Disabled look from mockup 02 (开始对局（等待对手）). */
  disabled: {
    fill: "#c8c4cc",
    bg: "#eceaee",
    stroke: "#9a93a0",
    text: "#8a8494",
    accent: "#9a93a0",
  },
} as const;

export type Tone = keyof typeof TONES;
/** Tones offered to callers (disabled is applied automatically). */
export type DoodleTone = Exclude<Tone, "disabled">;
/** "orange" is accepted as an alias of red (the mockups' 快速匹配 orange). */
export type DoodleToneInput = DoodleTone | "orange";

export function resolveTone(tone: DoodleToneInput | undefined): DoodleTone {
  if (!tone) return "plain";
  return tone === "orange" ? "red" : tone;
}

/** Paper / ink tokens (mirrors --dd-* CSS variables in doodle.css). */
export const PAPER = {
  paper: "#f4efe3",
  paper2: "#fbf7ec",
  card: "rgba(253,250,242,.94)",
  white: "#fffdf6",
  ink: "#2f2b3a",
  pencil: "#5a5560",
  faint: "#9a93a0",
  red: "#e0572e",
  redLine: "#a63a1f",
  blue: "#3c4fae",
  blueLine: "#252f78",
  yellow: "#ffe27a",
  green: "#7fae5a",
  pink: "#f2a0a8",
} as const;
