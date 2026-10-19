import { z } from "zod";
import type { PieceType, Side } from "./board";
import { type Variant, variantInfo } from "./variant";

/**
 * A user-drawn piece is stored as vector strokes (not pixels): small, easy to
 * re-render in any style (3D wire, paper cut-out, …) and safe to send over the
 * wire. Coordinates are normalised to the drawing canvas, y pointing up.
 */
export const MAX_STROKES = 80;
export const MAX_POINTS_PER_STROKE = 400;
export const MAX_POINTS_TOTAL = 3000;

const coord = z.number().min(-0.05).max(1.05);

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

export const strokeSchema = z.object({
  pts: z
    .array(z.tuple([coord, coord]))
    .min(2)
    .max(MAX_POINTS_PER_STROKE),
  /** "auto" = the side colour (vermilion / ballpoint blue). */
  color: z.union([z.literal("auto"), z.string().regex(/^#[0-9a-fA-F]{6}$/)]),
  width: z.number().min(0.3).max(3),
});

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
] as const;
export type StickerId = (typeof STICKER_IDS)[number];
export const MAX_STICKERS = 8;
export const STICKER_SCALE_MIN = 0.3;
export const STICKER_SCALE_MAX = 2;

const colorSchema = z.union([
  z.literal("auto"),
  z.string().regex(/^#[0-9a-fA-F]{6}$/),
]);

export const stickerSchema = z.object({
  id: z.enum(STICKER_IDS),
  /** Centre in drawing-canvas coordinates (0..1, y up), like strokes. */
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  scale: z.number().min(STICKER_SCALE_MIN).max(STICKER_SCALE_MAX),
  /** Radians, counter-clockwise. */
  rot: z
    .number()
    .min(-Math.PI * 2)
    .max(Math.PI * 2),
  /** Main tint; omitted = the sticker's own colour, "auto" = side colour. */
  color: colorSchema.optional(),
});
export type Sticker = z.infer<typeof stickerSchema>;

export const pieceDecorSchema = z.object({
  stickers: z.array(stickerSchema).max(MAX_STICKERS).default([]),
});
export type PieceDecor = z.infer<typeof pieceDecorSchema>;

// ---------------------------------------------------------------- AI art
/**
 * Only images served by our own media route may be referenced (never an
 * arbitrary URL: designs are sent to opponents and rendered on their screen).
 */
export const AI_MEDIA_URL_RE =
  /^\/media\/ai\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.(png|jpeg|jpg|webp)$/;

/**
 * A picture of the piece (AI polish result) shown as a paper standee. One
 * polish draws two pictures from the same doodle: `url` with the "auto"
 * strokes in the red side's vermilion, `urlB` in the black side's blue.
 * Designs from before that have only `url`; both sides then show it (use
 * `aiArtUrlOf`).
 */
export const aiPieceArtSchema = z.object({
  kind: z.literal("paper"),
  /** The red side's picture (and the black side's, without `urlB`). */
  url: z.string().max(200).regex(AI_MEDIA_URL_RE),
  /** The black side's picture. */
  urlB: z.string().max(200).regex(AI_MEDIA_URL_RE).optional(),
  /** The generation the image came from (ai_generations.id). */
  aiId: z
    .string()
    .regex(/^[A-Za-z0-9_-]{1,64}$/)
    .optional(),
});
export type AiPieceArt = z.infer<typeof aiPieceArtSchema>;

/** The picture an AI art shows on one side (old single-picture art: `url`). */
export const aiArtUrlOf = (art: AiPieceArt | CustomPieceArt, side: Side) =>
  side === "b" && art.urlB ? art.urlB : art.url;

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
] as const;
export type BuiltinArtId = (typeof BUILTIN_ART_IDS)[number];
export const builtinPieceArtSchema = z.object({
  kind: z.literal("builtin"),
  id: z.enum(BUILTIN_ART_IDS),
});
export type BuiltinPieceArt = z.infer<typeof builtinPieceArtSchema>;

/** Public, immutable renders. Original uploads never use this route. */
export const CUSTOM_MEDIA_URL_RE = /^\/media\/custom\/[a-f0-9]{64}\.png$/;
export const customPieceArtSchema = z.object({
  kind: z.literal("custom"),
  url: z.string().regex(CUSTOM_MEDIA_URL_RE),
  urlB: z.string().regex(CUSTOM_MEDIA_URL_RE),
});
export type CustomPieceArt = z.infer<typeof customPieceArtSchema>;
export const MAX_IMAGE_LAYERS = 6;
export const MAX_MASK_POINTS = 12000;
export const MAX_SET_MASK_POINTS = 24000;
const unit = z.number().min(0).max(1);
export const imageMaskStrokeSchema = z.object({
  mode: z.enum(["erase", "restore"]),
  // Image-local coordinates, y down; unaffected by placement transforms.
  pts: z
    .array(z.tuple([unit, unit]))
    .min(1)
    .max(1000),
  radius: z.number().min(0.002).max(0.25),
});
export const imageLayerSchema = z
  .object({
    id: z.string().uuid(),
    source: z.string().regex(/^[a-f0-9]{64}$/),
    name: z.string().max(100),
    aspect: z.number().min(0.01).max(100),
    x: unit,
    y: unit,
    width: z.number().min(0.05).max(2),
    rot: z
      .number()
      .min(-Math.PI * 2)
      .max(Math.PI * 2),
    aboveInk: z.boolean().default(false),
    crop: z
      .object({ x: unit, y: unit, w: unit.min(0.01), h: unit.min(0.01) })
      .refine((c) => c.x + c.w <= 1.000001 && c.y + c.h <= 1.000001),
    mask: z.array(imageMaskStrokeSchema).max(300).default([]),
  })
  .refine(
    (l) => l.mask.reduce((n, s) => n + s.pts.length, 0) <= MAX_MASK_POINTS
  );
export type ImageLayer = z.infer<typeof imageLayerSchema>;
export type ImageMaskStroke = z.infer<typeof imageMaskStrokeSchema>;
export const collageSchema = z
  .object({
    images: z.array(imageLayerSchema).min(1).max(MAX_IMAGE_LAYERS),
    base: z
      .discriminatedUnion("kind", [aiPieceArtSchema, builtinPieceArtSchema])
      .optional(),
  })
  .refine((c) => new Set(c.images.map((l) => l.id)).size === c.images.length);
export type PieceCollage = z.infer<typeof collageSchema>;

/** The picture a piece can stand up as a paper standee. */
export const pieceArtSchema = z.discriminatedUnion("kind", [
  aiPieceArtSchema,
  builtinPieceArtSchema,
  customPieceArtSchema,
]);
export type PieceArt = z.infer<typeof pieceArtSchema>;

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
 * One piece type of a set: a drawing (strokes), an AI picture (art),
 * decorations — any combination of them, but not nothing.
 * `strokes: []` + stickers = the classic disc piece wearing stickers.
 * Old saved designs (`{ v, style, strokes }` with ≥1 stroke) parse unchanged.
 */
export const pieceDesignSchema = z
  .object({
    v: z.literal(1),
    style: z.enum(pieceStyles).default("wire"),
    strokes: z.array(strokeSchema).max(MAX_STROKES).default([]),
    decor: pieceDecorSchema.optional(),
    art: pieceArtSchema.optional(),
    /** Private editable source; stripped before any room message. */
    collage: collageSchema.optional(),
    /** Omitted = "sketch" (see PIECE_DISPLAYS). "paper" needs `art`. */
    display: z.enum(PIECE_DISPLAYS).optional(),
  })
  .refine(
    (d) => d.strokes.reduce((n, s) => n + s.pts.length, 0) <= MAX_POINTS_TOTAL,
    { message: "Too many points" }
  )
  .refine(
    (d) =>
      d.strokes.length > 0 ||
      (d.decor?.stickers.length ?? 0) > 0 ||
      !!d.art ||
      !!d.collage,
    { message: "Empty design" }
  )
  .refine((d) => d.display !== "paper" || !!d.art || !!d.collage, {
    message: "Paper display needs art",
  });

export type Stroke = z.infer<typeof strokeSchema>;
export type PieceDesign = z.infer<typeof pieceDesignSchema>;

/**
 * The pieces a set can draw (workshop slots, the keys of
 * `PieceSetDesigns.pieces`). One set serves both games: chess pieces use
 * the slot of their xiangqi counterpart (K 帅 ↔ king, R 车 ↔ rook, N 马 ↔
 * knight, B 相 ↔ bishop, P 兵 ↔ pawn — see board.ts); A 仕 and C 炮 are
 * xiangqi only and Q (the queen) chess only. Sets saved before the queen
 * existed have no Q: see `withDerivedQueen`.
 */
export type SetPieceType = "K" | "A" | "B" | "N" | "R" | "C" | "P" | "Q";
export const SET_PIECE_TYPES: readonly SetPieceType[] = [
  "K",
  "A",
  "B",
  "N",
  "R",
  "C",
  "P",
  "Q",
];

/** The set slot showing a board piece (every piece letter has one). */
export const setPieceTypeOf = (type: PieceType): SetPieceType | null =>
  (SET_PIECE_TYPES as readonly PieceType[]).includes(type)
    ? (type as SetPieceType)
    : null;

/**
 * The set slots a game uses, in its display order: xiangqi K A B N R C P
 * (帅仕相马车炮兵), chess K Q R B N P (王后车象马兵). The five shared slots are
 * the same designs in both games.
 */
export const setPieceTypesOf = (variant: Variant): readonly SetPieceType[] =>
  variantInfo(variant).pieceTypes.flatMap((t) => setPieceTypeOf(t) ?? []);

export const pieceTypeSchema = z.enum(
  SET_PIECE_TYPES as [SetPieceType, ...SetPieceType[]]
);

// ---------------------------------------------------------------- set-wide animations
export const IDLE_ANIMS = ["breathe", "sway", "bounce", "still"] as const;
export const CAPTURE_ANIMS = ["scribble", "crumple", "eraser"] as const;
export type IdleAnim = (typeof IDLE_ANIMS)[number];
export type CaptureAnim = (typeof CAPTURE_ANIMS)[number];
export const DEFAULT_PIECE_ANIM = {
  idle: "sway",
  capture: "scribble",
} as const satisfies { idle: IdleAnim; capture: CaptureAnim };

export const pieceAnimSchema = z.object({
  idle: z.enum(IDLE_ANIMS).default(DEFAULT_PIECE_ANIM.idle),
  /** Played when THIS set's pieces capture an enemy piece. */
  capture: z.enum(CAPTURE_ANIMS).default(DEFAULT_PIECE_ANIM.capture),
});
export type PieceAnim = z.infer<typeof pieceAnimSchema>;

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

/**
 * Lenient on purpose: sets travel to opponents, and a preset id this client
 * does not know (newer client) must not invalidate the whole set — it falls
 * back to "default"; anything malformed drops the voices only.
 */
export const pieceSoundsSchema = z
  .partialRecord(pieceTypeSchema, z.enum(SOUND_PRESETS).catch("default"))
  .optional()
  .catch(undefined);

/** The preset a set gives one of its pieces. */
export const soundPresetOf = (
  set: { sounds?: PieceSounds } | null | undefined,
  type: PieceType
): SoundPresetId => {
  const slot = setPieceTypeOf(type);
  return (slot && set?.sounds?.[slot]) ?? "default";
};

/**
 * Sets used to be a bare `{ [pieceType]: design }` record. They are now
 * `{ pieces, anim }`; the legacy shape (anything without a `pieces` key, e.g.
 * rows already in D1 or a room's persisted state) is wrapped transparently.
 */
function migrateLegacySet(raw: unknown) {
  if (
    raw &&
    typeof raw === "object" &&
    !Array.isArray(raw) &&
    !("pieces" in raw) &&
    !("anim" in raw) &&
    !("sounds" in raw)
  )
    return { pieces: raw };
  return raw;
}

const pieceSetObjectSchema = z
  .object({
    /** Missing types use the classic piece (the queen: see `withDerivedQueen`). */
    pieces: z.partialRecord(pieceTypeSchema, pieceDesignSchema).default({}),
    anim: pieceAnimSchema.default({ ...DEFAULT_PIECE_ANIM }),
    /** Optional per-piece voices; missing = "default". */
    sounds: pieceSoundsSchema,
    /** The player chose the classic queen (no Q on purpose, not an old set). */
    classicQueen: z.literal(true).optional().catch(undefined),
  })
  .superRefine((set, ctx) => {
    let points = 0;
    for (const [slot, design] of Object.entries(set.pieces)) {
      const n =
        design?.collage?.images.reduce(
          (sum, image) =>
            sum +
            image.mask.reduce((count, stroke) => count + stroke.pts.length, 0),
          0
        ) ?? 0;
      points += n;
      if (points > MAX_SET_MASK_POINTS) {
        ctx.addIssue({
          code: "custom",
          path: ["pieces", slot, "collage"],
          message: "Too many image edits in piece set",
        });
        break;
      }
    }
  });

export const pieceSetDesignsSchema = z
  .preprocess(migrateLegacySet, pieceSetObjectSchema)
  .transform((set) => withDerivedQueen(set));

export interface PieceSetDesigns {
  pieces: Partial<Record<SetPieceType, PieceDesign>>;
  anim: PieceAnim;
  sounds?: PieceSounds;
  /**
   * Set when the set has no queen on purpose (the player picked the classic
   * queen in the workshop). Without it, a set with no Q is one saved before
   * the queen existed and gets one derived (`derivedQueen`).
   */
  classicQueen?: true;
}

/**
 * The queen of a set saved before the queen slot existed (phase ⑥): sets
 * built on a built-in character set get that set's queen — the set its king
 * shows, else the set most of its pieces show (at least half of them); an
 * untouched 线条套装 gets the sample queen doodle. Hand-drawn, AI and classic
 * sets keep the classic queen (null). Never applies when the set has a Q or
 * `classicQueen`.
 */
export function derivedQueen(
  set: Pick<PieceSetDesigns, "pieces" | "classicQueen">
): PieceDesign | null {
  if (set.pieces.Q || set.classicQueen) return null;
  if (isSampleSet(set.pieces)) return SAMPLE_PIECES.Q ?? null;
  const builtinOf = (d: PieceDesign | undefined) =>
    d?.display === "paper" && d.art?.kind === "builtin" ? d.art.id : null;
  const king = builtinOf(set.pieces.K);
  if (king) return builtinDesign(king);
  const designs = Object.values(set.pieces).filter((d) => !!d);
  const counts = new Map<BuiltinArtId, number>();
  for (const d of designs) {
    const id = builtinOf(d);
    if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  let best: BuiltinArtId | null = null;
  let n = 0;
  for (const [id, c] of counts)
    if (c > n) {
      best = id;
      n = c;
    }
  return best && n * 2 >= designs.length ? builtinDesign(best) : null;
}

/** An old 线条套装: nothing but the sample doodles (as shipped). */
function isSampleSet(pieces: PieceSetDesigns["pieces"]) {
  const entries = Object.entries(pieces);
  const key = (d: PieceDesign | undefined) =>
    d ? JSON.stringify(compactDesign(d)) : "";
  return (
    entries.length > 0 &&
    entries.every(
      ([t, d]) =>
        !!SAMPLE_PIECES[t as SetPieceType] &&
        key(d) === key(SAMPLE_PIECES[t as SetPieceType])
    )
  );
}

/** The set with its derived queen filled in (unchanged when none). */
export function withDerivedQueen<T extends PieceSetDesigns>(set: T): T {
  const queen = derivedQueen(set);
  return queen ? { ...set, pieces: { ...set.pieces, Q: queen } } : set;
}

/** Parse (and migrate) a stored / received set; null when invalid. */
export function normalizePieceSet(raw: unknown): PieceSetDesigns | null {
  if (raw == null) return null;
  const parsed = pieceSetDesignsSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export const emptyPieceSet = (): PieceSetDesigns => ({
  pieces: {},
  anim: { ...DEFAULT_PIECE_ANIM },
});

/** The design a set gives a board piece (null: the classic disc). */
export const designOf = (
  set: Pick<PieceSetDesigns, "pieces" | "classicQueen"> | null | undefined,
  type: PieceType
): PieceDesign | null => {
  const slot = setPieceTypeOf(type);
  if (!slot || !set) return null;
  return set.pieces[slot] || (slot === "Q" ? derivedQueen(set) : null);
};

/** True when the design has a hand-drawn figure (not just stickers). */
export const hasDrawing = (d: PieceDesign | null | undefined) =>
  !!d && d.strokes.length > 0;
export const stickersOf = (d: PieceDesign | null | undefined): Sticker[] =>
  d?.decor?.stickers ?? [];
/**
 * What a piece shows on the board: its `art` picture ("paper"), its drawing
 * as a paper cut-out ("sketch", the default for drawings) or as 3D wire
 * ("wire"), or nothing but the classic disc ("classic" — stickers may still
 * stand on it).
 */
export type PieceLook = "paper" | "sketch" | "wire" | "classic";
export function pieceLookOf(d: PieceDesign | null | undefined): PieceLook {
  if (!d) return "classic";
  if (d.display === "paper" && d.art) return "paper";
  if (!hasDrawing(d)) return "classic";
  return d.display === "wire" ? "wire" : "sketch";
}
/** The drawing style a piece is set to (when it shows its drawing). */
export const drawingDisplayOf = (
  d: PieceDesign | null | undefined
): "sketch" | "wire" => (d?.display === "wire" ? "wire" : "sketch");
/** The paper standee art to show, when the piece is set to display it. */
export const paperArtOf = (
  d: PieceDesign | null | undefined
): PieceArt | null => (d?.display === "paper" && d.art ? d.art : null);
/** The piece's AI picture (shown or not). */
export const aiArtOf = (
  d: PieceDesign | null | undefined
): AiPieceArt | null => (d?.art?.kind === "paper" ? d.art : null);
/** The built-in character the piece is set to show, if any. */
export const builtinArtOf = (
  d: PieceDesign | null | undefined
): BuiltinPieceArt | null => {
  const art = paperArtOf(d);
  return art?.kind === "builtin" ? art : null;
};

/** Round coordinates to keep payloads small. */
export function compactDesign(design: PieceDesign): PieceDesign {
  const r = (n: number) => Math.round(n * 1000) / 1000;
  const out: PieceDesign = {
    ...design,
    strokes: design.strokes.map((s) => ({
      ...s,
      pts: s.pts.map(([x, y]) => [r(x), r(y)] as [number, number]),
    })),
  };
  if (design.collage)
    out.collage = {
      ...design.collage,
      images: design.collage.images.map((image) => ({
        ...image,
        x: r(image.x),
        y: r(image.y),
        width: r(image.width),
        rot: r(image.rot),
        crop: {
          x: r(image.crop.x),
          y: r(image.crop.y),
          w: r(image.crop.w),
          h: r(image.crop.h),
        },
        mask: image.mask.map((stroke) => ({
          ...stroke,
          radius: r(stroke.radius),
          pts: stroke.pts.map(([x, y]) => [r(x), r(y)] as [number, number]),
        })),
      })),
    };
  if (design.decor)
    out.decor = {
      stickers: design.decor.stickers.map((s) => ({
        ...s,
        x: r(s.x),
        y: r(s.y),
        scale: r(s.scale),
        rot: r(s.rot),
      })),
    };
  return out;
}

// ---------------------------------------------------------------- samples
type Pts = [number, number][];
const arc = (
  cx: number,
  cy: number,
  r: number,
  a0 = 0,
  a1 = Math.PI * 2,
  n = 18
): Pts =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
const design = (...strokes: Pts[]): PieceDesign => ({
  v: 1,
  style: "wire",
  strokes: strokes.map((pts) => ({ pts, color: "auto", width: 1 })),
  // 线条套装 is the colored-wire showcase (drawings default to "sketch")
  display: "wire",
});

const SAMPLE_PIECES: PieceSetDesigns["pieces"] = {
  N: design(
    [
      [0.28, 0.5],
      [0.36, 0.58],
      [0.5, 0.6],
      [0.62, 0.59],
      [0.7, 0.52],
      [0.68, 0.43],
      [0.56, 0.39],
      [0.42, 0.39],
      [0.31, 0.42],
      [0.28, 0.5],
    ],
    [
      [0.62, 0.58],
      [0.64, 0.7],
      [0.69, 0.81],
      [0.77, 0.86],
      [0.87, 0.83],
      [0.92, 0.76],
      [0.88, 0.71],
      [0.79, 0.71],
      [0.73, 0.66],
      [0.7, 0.55],
    ],
    [
      [0.72, 0.84],
      [0.72, 0.93],
      [0.78, 0.87],
    ],
    [
      [0.66, 0.79],
      [0.6, 0.77],
      [0.64, 0.72],
      [0.58, 0.69],
      [0.62, 0.64],
      [0.57, 0.6],
    ],
    [
      [0.8, 0.79],
      [0.82, 0.8],
      [0.81, 0.78],
      [0.8, 0.79],
    ],
    [
      [0.64, 0.41],
      [0.66, 0.26],
      [0.7, 0.2],
    ],
    [
      [0.57, 0.39],
      [0.56, 0.24],
      [0.6, 0.19],
    ],
    [
      [0.41, 0.39],
      [0.41, 0.24],
      [0.45, 0.19],
    ],
    [
      [0.33, 0.42],
      [0.3, 0.26],
      [0.34, 0.2],
    ],
    [
      [0.28, 0.52],
      [0.19, 0.57],
      [0.14, 0.5],
      [0.19, 0.42],
      [0.15, 0.33],
    ]
  ),
  P: design(
    [...arc(0.5, 0.52, 0.27, 0, Math.PI, 16), [0.5, 0.5], [0.77, 0.52]],
    [
      [0.4, 0.51],
      [0.38, 0.32],
      [0.42, 0.24],
      [0.58, 0.24],
      [0.62, 0.32],
      [0.6, 0.51],
    ],
    arc(0.44, 0.4, 0.018, 0, 6.3, 6),
    arc(0.56, 0.4, 0.018, 0, 6.3, 6),
    [
      [0.46, 0.33],
      [0.5, 0.31],
      [0.54, 0.33],
    ],
    arc(0.4, 0.65, 0.05, 0, 6.3, 8),
    arc(0.6, 0.69, 0.04, 0, 6.3, 8)
  ),
  R: design(
    [
      [0.2, 0.42],
      [0.8, 0.42],
      [0.82, 0.64],
      [0.18, 0.64],
      [0.2, 0.42],
    ],
    [
      [0.3, 0.64],
      [0.3, 0.42],
    ],
    [
      [0.5, 0.64],
      [0.5, 0.42],
    ],
    [
      [0.7, 0.64],
      [0.7, 0.42],
    ],
    arc(0.32, 0.33, 0.1, 0, 6.3, 14),
    arc(0.68, 0.33, 0.1, 0, 6.3, 14),
    [
      [0.74, 0.64],
      [0.74, 0.92],
    ],
    [
      [0.74, 0.92],
      [0.9, 0.86],
      [0.74, 0.8],
    ]
  ),
  C: design(
    [
      [0.28, 0.44],
      [0.8, 0.64],
      [0.76, 0.75],
      [0.24, 0.55],
      [0.28, 0.44],
    ],
    arc(0.8, 0.7, 0.055, 0, 6.3, 10),
    arc(0.4, 0.34, 0.14, 0, 6.3, 16),
    [
      [0.4, 0.2],
      [0.4, 0.48],
    ],
    [
      [0.26, 0.34],
      [0.54, 0.34],
    ],
    arc(0.9, 0.84, 0.04, 0, 6.3, 8),
    arc(0.84, 0.92, 0.03, 0, 6.3, 8)
  ),
  // the chess queen: crown, round face, a long gown and a sceptre
  Q: design(
    [
      [0.44, 0.5],
      [0.3, 0.24],
      [0.36, 0.21],
      [0.43, 0.24],
      [0.5, 0.21],
      [0.57, 0.24],
      [0.64, 0.21],
      [0.7, 0.24],
      [0.56, 0.5],
      [0.44, 0.5],
    ],
    arc(0.5, 0.6, 0.1, -Math.PI / 2, Math.PI * 1.5, 20),
    [
      [0.41, 0.69],
      [0.39, 0.82],
      [0.45, 0.75],
      [0.5, 0.86],
      [0.55, 0.75],
      [0.61, 0.82],
      [0.59, 0.69],
    ],
    arc(0.46, 0.61, 0.015, 0, 6.3, 6),
    arc(0.54, 0.61, 0.015, 0, 6.3, 6),
    [
      [0.47, 0.56],
      [0.5, 0.545],
      [0.53, 0.56],
    ],
    [
      [0.44, 0.46],
      [0.36, 0.4],
      [0.34, 0.33],
    ],
    [
      [0.56, 0.46],
      [0.64, 0.44],
      [0.68, 0.48],
    ],
    [
      [0.69, 0.26],
      [0.69, 0.62],
    ],
    arc(0.69, 0.66, 0.035, 0, 6.3, 10)
  ),
};

/**
 * 线条套装: the hand-drawn doodles as 3D wire (horse, soldier, chariot,
 * cannon, and the chess queen).
 */
export const SAMPLE_SET: PieceSetDesigns = {
  pieces: SAMPLE_PIECES,
  anim: { ...DEFAULT_PIECE_ANIM },
};

/** A piece showing a built-in character as its paper standee. */
export const builtinDesign = (id: BuiltinArtId = "forest"): PieceDesign => ({
  v: 1,
  style: "wire",
  strokes: [],
  art: { kind: "builtin", id },
  display: "paper",
});

/** A built-in character set: all 8 pieces show that set's characters. */
export const builtinSet = (id: BuiltinArtId): PieceSetDesigns => ({
  pieces: Object.fromEntries(
    SET_PIECE_TYPES.map((t) => [t, builtinDesign(id)])
  ) as PieceSetDesigns["pieces"],
  anim: { ...DEFAULT_PIECE_ANIM },
});

/**
 * 森林套装: the colored-pencil cartoon characters (owl general, bee guards,
 * elephants, horses, carts, cannons, mushroom soldiers) — the default set.
 */
export const FOREST_SET: PieceSetDesigns = builtinSet("forest");

/** The set players start with (guests, new accounts, the computer in /ai). */
export const DEFAULT_SET = FOREST_SET;

/** 经典棋子: no figures, the plain wooden discs. */
export const CLASSIC_SET: PieceSetDesigns = {
  pieces: {},
  anim: { ...DEFAULT_PIECE_ANIM },
};

/**
 * Starting sets offered in the workshop: every built-in character set (in
 * `BUILTIN_ART_IDS` order), then 线条套装 and 经典棋子. Names, hints and
 * categories are display data of the web app (game/sets/index.ts).
 */
export const BUILTIN_SETS: readonly {
  id: BuiltinSetId;
  set: PieceSetDesigns;
}[] = [
  ...BUILTIN_ART_IDS.map((id) => ({ id, set: builtinSet(id) })),
  { id: "lines", set: SAMPLE_SET },
  { id: "classic", set: CLASSIC_SET },
];
export type BuiltinSetId = BuiltinArtId | "lines" | "classic";

/** Only the finished picture is shared; erased original pixels stay private. */
export function publicPieceSet(
  designs: PieceSetDesigns | null
): PieceSetDesigns | null {
  if (!designs) return null;
  return {
    ...designs,
    pieces: Object.fromEntries(
      Object.entries(designs.pieces)
        .filter(([, d]) => !d?.collage || d.art?.kind === "custom")
        .map(([type, d]) => {
          const { collage: _private, ...publicDesign } = d!;
          return [type, publicDesign];
        })
    ),
  };
}
