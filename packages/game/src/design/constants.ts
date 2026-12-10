/**
 * Piece designs (棋子设计): the limits, ids and choices a design or a set is
 * made of — plain data, no validation code (that is schema.ts).
 */
import type { PieceType, Side } from "../board";
import { type Variant, variantInfo } from "../variant";

/**
 * A user-drawn piece is stored as vector strokes (not pixels): small, easy to
 * re-render in any style (3D wire, paper cut-out, …) and safe to send over the
 * wire. Coordinates are normalised to the drawing canvas, y pointing up.
 */
export const MAX_STROKES = 80;
export const MAX_POINTS_PER_STROKE = 400;
export const MAX_POINTS_TOTAL = 3000;

/**
 * The side colours ("auto" strokes and stickers): red = vermilion, black =
 * ballpoint blue. The web app's `INK.r` / `INK.b` (game/art.ts) are these.
 */
export const SIDE_INK = {
  r: "#d9480f",
  b: "#3b4cc0",
} as const satisfies Record<Side, string>;

/** A stroke's colour on one side: "auto" becomes the side colour. */
export const strokeColorOf = (color: "auto" | string, side: Side) =>
  color === "auto" ? SIDE_INK[side] : color;

export const pieceStyles = ["wire"] as const;

// ---------------------------------------------------------------- decorations
/** Doodle stickers that can be stuck onto any piece (drawn or classic). */
export const STICKER_IDS = [
  "tophat",
  "crown",
  "flower",
  "bow",
  "scarf",
  "glasses",
  "star",
  "heart",
  "sprout",
  "moustache",
  "partyhat",
  "santahat",
  "piratehat",
  "chefhat",
  "bunnyears",
  "catears",
  "halo",
  "strawhat",
  "gradcap",
  "sunglasses",
  "monocle",
  "blush",
  "eyepatch",
  "grin",
  "tongue",
  "lips",
  "bowtie",
  "necklace",
  "cape",
  "sword",
  "shield",
  "wand",
  "balloon",
  "medal",
  "book",
  "lantern",
  "hongbao",
  "fu",
  "firecracker",
  "mooncake",
  "pumpkin",
  "snowman",
  "giftbox",
  "cake",
  "sparkle",
  "zzz",
  "question",
  "exclaim",
  "note",
  "sweat",
  "haha",
  "flame",
  "rainbow",
  "witchhat",
  "ghost",
  "bat",
  "candy",
  "antlers",
  "candycane",
  "bell",
  "snowflake",
  "tigerhat",
  "tangerine",
  "yuanbao",
] as const;
export type StickerId = (typeof STICKER_IDS)[number];
export const MAX_STICKERS = 8;
export const STICKER_SCALE_MIN = 0.3;
export const STICKER_SCALE_MAX = 2;

// ---------------------------------------------------------------- pictures
/**
 * Only images served by our own media route may be referenced (never an
 * arbitrary URL: designs are sent to opponents and rendered on their screen).
 */
export const AI_MEDIA_URL_RE =
  /^\/media\/ai\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.(png|jpeg|jpg|webp)$/;

/**
 * Character art that ships with the app (drawn client-side, no network):
 * `{ kind: "builtin", id: "forest" }` = the 森林套装 character of the piece's
 * own type, in its side's colours. One id per built-in character set (套装,
 * apps/web/src/game/sets/<id>.ts) — append new ids, never rename or remove
 * one (saved sets and rooms refer to them). See docs/套装与贴纸开发.md.
 */
export const BUILTIN_ART_IDS = [
  "forest",
  "ocean",
  "sweets",
  "cats",
  "heroes",
  "space",
  "dinos",
  "xiyou",
  "inkspirits",
  "knights",
  "paperbots",
  "stationery",
] as const;
export type BuiltinArtId = (typeof BUILTIN_ART_IDS)[number];

/** Public, immutable renders. Original uploads never use this route. */
export const CUSTOM_MEDIA_URL_RE = /^\/media\/custom\/[a-f0-9]{64}\.png$/;
export const MAX_IMAGE_LAYERS = 6;
export const MAX_MASK_POINTS = 12000;
export const MAX_SET_MASK_POINTS = 24000;
/**
 * How a piece's figure is shown (append new values, never rename one):
 * - `"sketch"` 纸片: the drawing itself, cut out of paper like a sticker
 *   (white border, ink edge) and stood up as a standee. Needs strokes.
 * - `"wire"` 彩色铁丝: the strokes bent into a 3D colored-wire sculpture.
 * - `"paper"`: the picture in `art` (built-in, AI or custom render) as a
 *   paper standee. Editable custom art may temporarily use its collage draft.
 * Omitted = `"sketch"`: a drawing shows as a paper cut-out unless the player
 * explicitly picked the wire style. `art` without `display: "paper"` is kept
 * but not shown. Use `pieceLookOf` to know what is actually on screen.
 */
export const PIECE_DISPLAYS = ["wire", "paper", "sketch"] as const;
export type PieceDisplay = (typeof PIECE_DISPLAYS)[number];

/**
 * The pieces a set can draw (workshop slots, the keys of
 * `PieceSetDesigns.pieces`). One set serves all three games: chess pieces use
 * the slot of their xiangqi counterpart (K 帅 ↔ king, R 车 ↔ rook, N 马 ↔
 * knight, B 相 ↔ bishop, P 兵 ↔ pawn — see board.ts); A 仕 and C 炮 are
 * xiangqi only, Q (the queen) chess only, and G 金 / S 银 / L 香 shogi only.
 * Promoted shogi pieces (+R, +B, +S, +N, +L, +P) share their unpromoted slot.
 */
export type SetPieceType =
  | "K"
  | "A"
  | "B"
  | "N"
  | "R"
  | "C"
  | "P"
  | "Q"
  | "G"
  | "S"
  | "L";
export const SET_PIECE_TYPES: readonly SetPieceType[] = [
  "K",
  "A",
  "B",
  "N",
  "R",
  "C",
  "P",
  "Q",
  "G",
  "S",
  "L",
];

/** The set slot showing a board piece (promoted shogi pieces use their base slot). */
export const setPieceTypeOf = (type: PieceType): SetPieceType | null => {
  const base = type.startsWith("+") ? (type.slice(1) as PieceType) : type;
  return (SET_PIECE_TYPES as readonly PieceType[]).includes(base)
    ? (base as SetPieceType)
    : null;
};

/**
 * The set slots a game uses, in its display order: xiangqi K A B N R C P
 * (帅仕相马车炮兵), chess K Q R B N P (王后车象马兵), shogi K R B G S N L P
 * (玉飞角金银桂香步). The five shared slots are the same designs in all games.
 */
export const setPieceTypesOf = (variant: Variant): readonly SetPieceType[] => {
  const seen = new Set<SetPieceType>();
  const out: SetPieceType[] = [];
  for (const t of variantInfo(variant).pieceTypes) {
    const slot = setPieceTypeOf(t);
    if (slot && !seen.has(slot)) {
      seen.add(slot);
      out.push(slot);
    }
  }
  return out;
};

// ---------------------------------------------------------------- set-wide animations
export const IDLE_ANIMS = ["breathe", "sway", "bounce", "still"] as const;
export const CAPTURE_ANIMS = ["scribble", "crumple", "eraser"] as const;
export type IdleAnim = (typeof IDLE_ANIMS)[number];
export type CaptureAnim = (typeof CAPTURE_ANIMS)[number];
export const DEFAULT_PIECE_ANIM = {
  idle: "still",
  capture: "scribble",
} as const satisfies { idle: IdleAnim; capture: CaptureAnim };

// ---------------------------------------------------------------- piece voices
/**
 * The little voice a piece makes when it moves (synthesized in the browser,
 * no files). "default" = the piece type's own voice (owl hoo-hoo for 帅/将,
 * bee bzz for 仕/士, …); every piece may pick any preset.
 */
export const SOUND_PRESETS = [
  "default",
  "spring",
  "woodblock",
  "whistle",
  "drum",
  "bubble",
  "bell",
  "mute",
  "meow",
  "dingdong",
  "gong",
  "wardrum",
  "beep",
  "roar",
] as const;
export type SoundPresetId = (typeof SOUND_PRESETS)[number];
export type PieceSounds = Partial<Record<SetPieceType, SoundPresetId>>;
