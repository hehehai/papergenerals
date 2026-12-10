import type { Side } from "./board";
import type { SetPieceType } from "./design";

/**
 * AI line-art polish (doubao-seedream via aihubmix): styles, the prompt and
 * the per-user limits. Shared by the API (builds the prompt, counts quota)
 * and the web panel (labels, limits).
 */

export const AI_POLISH_STYLES = ["pencil", "crayon", "ink"] as const;
export type AiPolishStyle = (typeof AI_POLISH_STYLES)[number];

/** Max length of the player's "画的是" description (characters). */
export const AI_POLISH_HINT_MAX = 40;

/**
 * Pictures one polish draws: the red side's and the black side's (the same
 * doodle with its "auto" strokes in each side's colour). A polish uses 1 of
 * the player's daily polishes; the site-wide daily cap counts pictures.
 */
export const AI_POLISH_SIDES = ["r", "b"] as const satisfies readonly Side[];
export const AI_POLISH_IMAGES = AI_POLISH_SIDES.length;

/** A polish still `pending` after this long is treated as dead (not counted). */
export const AI_POLISH_PENDING_TTL_MS = 3 * 60_000;

export const AI_STYLE_PROMPTS: Record<AiPolishStyle, string> = {
  pencil:
    "soft colored-pencil illustration, visible pencil hatching strokes, warm cheerful colors, slightly wobbly hand-drawn dark outline",
  crayon:
    "wax crayon drawing, chunky waxy strokes, bright playful colors, thick hand-drawn outline",
  ink: "ballpoint pen and watercolor doodle, blue ink linework with light watercolor washes",
};

/** What each piece is, and the details that make it read as that piece. */
export const AI_PIECE_PROMPTS: Record<
  SetPieceType,
  { subject: string; details: string }
> = {
  K: {
    subject: "a king or general (the 帅 piece of Chinese chess)",
    details: "a little crown",
  },
  A: {
    subject: "a royal guard (the 仕 piece of Chinese chess)",
    details: "a helmet, holding a spear and a small shield",
  },
  B: {
    subject: "an elephant (the 相 piece of Chinese chess)",
    details: "big ears and a trunk",
  },
  N: {
    subject: "a horse (the 马 piece of Chinese chess)",
    details: "a mane and four legs",
  },
  R: {
    subject: "a little chariot or cart (the 车 piece of Chinese chess)",
    details: "wheels and a little flag",
  },
  C: {
    subject: "a cannon (the 炮 piece of Chinese chess)",
    details: "a barrel on wheels and a puff of smoke",
  },
  P: {
    subject: "a little soldier (the 兵 piece of Chinese chess)",
    details: "a small helmet or cap",
  },
  Q: {
    subject: "a queen (the queen piece of chess)",
    details:
      "a tall jeweled crown or tiara and a long flowing gown or royal cape",
  },
  G: {
    subject: "a gold general guardian (the Gold piece of Japanese shogi)",
    details: "a golden ribbon headband or collar bell",
  },
  S: {
    subject: "a silver general scout (the Silver piece of Japanese shogi)",
    details: "a small silver-blue folded origami paper cap",
  },
  L: {
    subject: "a forward-charging lancer (the Lance piece of Japanese shogi)",
    details: "an eager straight-ahead charging pose",
  },
};

/**
 * The player's description, made safe to splice into the prompt: control
 * characters and line breaks become spaces, runs of spaces collapse, and it
 * is cut to `AI_POLISH_HINT_MAX` characters. Empty → `undefined`.
 */
export function sanitizeAiHint(hint: string | null | undefined) {
  if (!hint) return undefined;
  const clean = Array.from(
    // oxlint-disable-next-line no-control-regex -- stripping them is the point
    hint.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, " ")
  )
    .slice(0, AI_POLISH_HINT_MAX)
    .join("")
    .replace(/\s+/g, " ")
    .trim();
  return clean || undefined;
}

/**
 * The side's colour, said in the prompt when the doodle has side-coloured
 * ("auto") strokes: the doodle alone is not always enough — the colored-pencil
 * style asks for "warm cheerful colors", which pulls a blue doodle back
 * towards orange, and on the board the two sides must not look alike.
 */
export const AI_SIDE_PROMPTS: Record<Side, string> = {
  r: "Team color: this piece plays for the red side, so keep vermilion red-orange, like the doodle's lines, as the character's main color.",
  b: "Team color: this piece plays for the blue side, so make blue, like the doodle's lines, the character's main color.",
};

/**
 * The prompt sent with the doodle (image 0). `side`: the side the picture is
 * drawn for, when the doodle is drawn in that side's colour (adds
 * `AI_SIDE_PROMPTS[side]`).
 */
export function buildAiPolishPrompt(input: {
  pieceType: SetPieceType;
  style: AiPolishStyle;
  hint?: string | null;
  side?: Side | null;
}) {
  const piece = AI_PIECE_PROMPTS[input.pieceType];
  const hint = sanitizeAiHint(input.hint);
  const subject = hint ? `${hint} (${piece.subject})` : piece.subject;
  const team = input.side ? `${AI_SIDE_PROMPTS[input.side]} ` : "";
  return (
    `Turn the child's rough doodle in image 0 into a polished, cute cartoon character of ${subject}, ` +
    "as if a children's book illustrator redrew it. Interpret what the child meant and complete the drawing: " +
    `clear simple shapes, ${piece.details}, a cute face with dot eyes and rosy cheeks. ` +
    "Keep the doodle's overall silhouette, layout and main colors recognizable, but do not copy the scribbled lines literally. " +
    team +
    `Style: ${AI_STYLE_PROMPTS[input.style]}. ` +
    "Single character, full body, centered, isolated on a plain pure white background. " +
    "No text, no letters, no frame, no ground shadow, no extra objects."
  );
}

export type AiPolishBlock =
  | "busy" // this user already has a polish in flight
  | "quota" // daily per-user quota used up
  | "global"; // site-wide daily cap reached

/**
 * Whether a new polish may start. `used` counts today's succeeded + live
 * pending polishes of the user (one per polish, however many pictures);
 * `globalUsed` the pictures of all of them site-wide (the rows' `cost`);
 * `inFlight` is this user's live pending ones. `cost`: the pictures the new
 * polish would draw (default `AI_POLISH_IMAGES`) — it must fit under the cap.
 */
export function aiPolishBlock(counts: {
  inFlight: number;
  used: number;
  limit: number;
  globalUsed: number;
  globalCap: number;
  cost?: number;
}): AiPolishBlock | null {
  if (counts.inFlight > 0) return "busy";
  if (counts.used >= counts.limit) return "quota";
  if (counts.globalUsed + (counts.cost ?? AI_POLISH_IMAGES) > counts.globalCap)
    return "global";
  return null;
}

/** Start of today in Beijing time (UTC+8, no DST), as a Date. */
export function startOfChinaDay(now = new Date()) {
  const offset = 8 * 60 * 60_000;
  const local = new Date(now.getTime() + offset);
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() - offset);
}
