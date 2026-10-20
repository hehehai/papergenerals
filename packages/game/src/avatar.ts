import type { z } from "zod";
import type { avatarConfigSchema } from "./avatar-schema";
import {
  type Sticker,
  STICKER_IDS,
  STICKER_SCALE_MAX,
  STICKER_SCALE_MIN,
  type StickerId,
} from "./design";

/**
 * 手绘组合头像: a player's avatar is a tiny config — a character (base), an
 * expression, a paper background, an optional colour for the character and
 * up to three doodle stickers — drawn client-side in the colored-pencil look
 * (apps/web/src/game/avatar/). Stored as JSON in `user.avatar`, sent in room
 * player infos and the public room list.
 *
 * Ids are part of saved data: append new ones, never rename or remove one.
 */
export const AVATAR_BASES = [
  "cat",
  "owl",
  "bear",
  "bunny",
  "frog",
  "panda",
  "fox",
  "dog",
  "chick",
  "bunkid",
  "hatkid",
  "robot",
] as const;
export type AvatarBase = (typeof AVATAR_BASES)[number];

export const AVATAR_EXPRS = [
  "smile",
  "laugh",
  "wink",
  "wow",
  "sleepy",
  "cool",
] as const;
export type AvatarExpr = (typeof AVATAR_EXPRS)[number];

export const AVATAR_BGS = [
  "grid",
  "dots",
  "stripes",
  "rays",
  "stars",
  "waves",
] as const;
export type AvatarBg = (typeof AVATAR_BGS)[number];

/** Character colours; omitted = the character's own colour. */
export const AVATAR_COLORS = [
  "ginger",
  "cream",
  "silver",
  "pink",
  "sky",
  "mint",
] as const;
export type AvatarColor = (typeof AVATAR_COLORS)[number];

export const MAX_AVATAR_STICKERS = 3;
/** Longest accepted JSON text (a full config is ≈ 350 chars). */
export const AVATAR_JSON_MAX = 1000;

/**
 * A player's avatar. Stickers use the piece-sticker shape: centre in 0..1
 * of the avatar square, y up; scale 1 = 30% of the avatar's width.
 * Validated by `parseAvatar` (here: no zod, it runs on every page) and by
 * `avatarConfigSchema` (avatar-schema.ts: the API), which agree.
 */
export type AvatarConfig = z.infer<typeof avatarConfigSchema>;

/**
 * Where the head sits on every character (all bases are drawn to these
 * proportions, so a hat or glasses fit any of them): 0..1, y up.
 */
export const AVATAR_ANCHORS = {
  /** Brim of a hat. */
  top: [0.5, 0.8],
  /** Between the eyes. */
  eyes: [0.5, 0.5],
  /** Under the chin (bow tie, medal). */
  neck: [0.5, 0.22],
} as const;

/** Headwear stickers that suit every character (random avatars). */
export const AVATAR_HEADWEAR = [
  "crown",
  "partyhat",
  "tophat",
  "flower",
  "bow",
  "halo",
  "strawhat",
  "gradcap",
  "santahat",
  "chefhat",
  "sprout",
  "piratehat",
] as const satisfies readonly StickerId[];

/** Characters with tall ears: a hat would hide them, so no hats there. */
const EARS_UP: readonly AvatarBase[] = ["bunny"];
const SMALL_HEADWEAR: readonly StickerId[] = ["flower", "bow", "sprout"];

/** Validate anything (JSON text or object); null when missing or invalid. */
export function parseAvatar(raw: unknown): AvatarConfig | null {
  if (raw == null || raw === "") return null;
  let value = raw;
  if (typeof raw === "string") {
    if (raw.length > AVATAR_JSON_MAX) return null;
    try {
      value = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  return avatarConfigOf(value);
}

// The checks of `avatarConfigSchema` without zod (same results, tested in
// avatar.test.ts): the header and every avatar on every page parse with it.
type Obj = Record<string, unknown>;
const isObject = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isNumberIn = (v: unknown, min: number, max: number): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const isOneOf = <T extends string>(list: readonly T[], v: unknown): v is T =>
  typeof v === "string" && (list as readonly string[]).includes(v);
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

function stickerOf(v: unknown): Sticker | null {
  if (!isObject(v)) return null;
  const { id, x, y, scale, rot, color } = v;
  if (
    !isOneOf(STICKER_IDS, id) ||
    !isNumberIn(x, 0, 1) ||
    !isNumberIn(y, 0, 1) ||
    !isNumberIn(scale, STICKER_SCALE_MIN, STICKER_SCALE_MAX) ||
    !isNumberIn(rot, -Math.PI * 2, Math.PI * 2)
  )
    return null;
  if (
    color !== undefined &&
    color !== "auto" &&
    !(typeof color === "string" && HEX_COLOR.test(color))
  )
    return null;
  const out: Sticker = { id, x, y, scale, rot };
  if ("color" in v) out.color = color as Sticker["color"];
  return out;
}

function avatarConfigOf(v: unknown): AvatarConfig | null {
  if (!isObject(v)) return null;
  const { base, expr, bg, color, stickers } = v;
  if (
    v.v !== 1 ||
    !isOneOf(AVATAR_BASES, base) ||
    !isOneOf(AVATAR_EXPRS, expr) ||
    !isOneOf(AVATAR_BGS, bg) ||
    (color !== undefined && !isOneOf(AVATAR_COLORS, color))
  )
    return null;
  const list: Sticker[] = [];
  if (stickers !== undefined) {
    if (!Array.isArray(stickers) || stickers.length > MAX_AVATAR_STICKERS)
      return null;
    for (const s of stickers) {
      const sticker = stickerOf(s);
      if (!sticker) return null;
      list.push(sticker);
    }
  }
  // Keys in the schema's order; an optional key given as undefined stays.
  const out = { v: 1, base, expr, bg } as AvatarConfig;
  if ("color" in v) out.color = color as AvatarConfig["color"];
  out.stickers = list;
  return out;
}

/** Compact JSON for storage (fixed key order, rounded numbers). */
export function serializeAvatar(config: AvatarConfig): string {
  const r = (n: number) => Math.round(n * 1000) / 1000;
  return JSON.stringify({
    v: 1,
    base: config.base,
    expr: config.expr,
    bg: config.bg,
    ...(config.color ? { color: config.color } : {}),
    stickers: config.stickers.map((s) => ({
      id: s.id,
      x: r(s.x),
      y: r(s.y),
      scale: r(s.scale),
      rot: r(s.rot),
      ...(s.color ? { color: s.color } : {}),
    })),
  });
}

// ---------------------------------------------------------------- random

/** FNV-1a 32-bit hash. */
function hash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: small seeded PRNG in [0, 1). */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(list: readonly T[], rand: () => number): T =>
  list[Math.min(list.length - 1, Math.floor(rand() * list.length))]!;

/** A headwear sticker sitting on the head of `base`. */
export function headwearSticker(
  base: AvatarBase,
  rand: () => number = Math.random
): Sticker {
  const ids = EARS_UP.includes(base) ? SMALL_HEADWEAR : AVATAR_HEADWEAR;
  const id = pick(ids, rand);
  const r = (n: number) => Math.round(n * 1000) / 1000;
  const small = SMALL_HEADWEAR.includes(id);
  const sideways = small && rand() < 0.6;
  const dir = rand() < 0.5 ? -1 : 1;
  return {
    id,
    x: r(sideways ? 0.5 + dir * 0.2 : 0.5 + (rand() - 0.5) * 0.06),
    y: r(sideways ? 0.76 : small ? 0.85 : AVATAR_ANCHORS.top[1] + 0.04),
    scale: r(small ? 0.9 + rand() * 0.2 : 1.55 + rand() * 0.2),
    rot: r((sideways ? -dir * 0.35 : 0) + (rand() - 0.5) * 0.3),
  };
}

/**
 * A random avatar: any character, expression, background and colour (or
 * the character's own colour), and a headwear sticker about half the time.
 */
export function randomAvatar(rand: () => number = Math.random): AvatarConfig {
  const base = pick(AVATAR_BASES, rand);
  const expr = pick(AVATAR_EXPRS, rand);
  const bg = pick(AVATAR_BGS, rand);
  const c = Math.floor(rand() * (AVATAR_COLORS.length + 2));
  const color = c < AVATAR_COLORS.length ? AVATAR_COLORS[c] : undefined;
  const stickers = rand() < 0.5 ? [headwearSticker(base, rand)] : [];
  return { v: 1, base, expr, bg, ...(color ? { color } : {}), stickers };
}

/**
 * The fixed avatar of someone who has none saved (guests, older accounts):
 * derived from their id (`user.id`, or `guest:<guestId>`), the same on
 * every device and after every reload. Never written to the database.
 */
export function avatarFromSeed(seed: string): AvatarConfig {
  return randomAvatar(seeded(hash(seed)));
}

/** The id a guest's fixed avatar is derived from (= their room identity id). */
export const guestAvatarSeed = (guestId: string) => `guest:${guestId}`;

/** A player's avatar: the saved one if valid, else the fixed one of their id. */
export function avatarOf(player: {
  id: string;
  avatar?: unknown;
}): AvatarConfig {
  return parseAvatar(player.avatar) ?? avatarFromSeed(player.id);
}

/** The computer opponent in 人机对战: a little robot. */
export const ROBOT_AVATAR: AvatarConfig = {
  v: 1,
  base: "robot",
  expr: "cool",
  bg: "rays",
  color: "sky",
  stickers: [],
};
