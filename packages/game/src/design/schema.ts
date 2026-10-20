/**
 * Validation of piece designs and sets (zod): everything a design or a set
 * may contain, checked where one is received or loaded (the API, rooms,
 * this device's saved set). Types of designs come from here.
 */
import { z } from "zod";
import {
  AI_MEDIA_URL_RE,
  BUILTIN_ART_IDS,
  CAPTURE_ANIMS,
  CUSTOM_MEDIA_URL_RE,
  DEFAULT_PIECE_ANIM,
  IDLE_ANIMS,
  MAX_IMAGE_LAYERS,
  MAX_MASK_POINTS,
  MAX_POINTS_PER_STROKE,
  MAX_POINTS_TOTAL,
  MAX_SET_MASK_POINTS,
  MAX_STICKERS,
  MAX_STROKES,
  PIECE_DISPLAYS,
  pieceStyles,
  SET_PIECE_TYPES,
  type SetPieceType,
  SOUND_PRESETS,
  STICKER_IDS,
  STICKER_SCALE_MAX,
  STICKER_SCALE_MIN,
} from "./constants";
import { type PieceSetDesigns, withDerivedQueen } from "./sets";

const coord = z.number().min(-0.05).max(1.05);

export const strokeSchema = z.object({
  pts: z
    .array(z.tuple([coord, coord]))
    .min(2)
    .max(MAX_POINTS_PER_STROKE),
  /** "auto" = the side colour (vermilion / ballpoint blue). */
  color: z.union([z.literal("auto"), z.string().regex(/^#[0-9a-fA-F]{6}$/)]),
  width: z.number().min(0.3).max(3),
});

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

export const builtinPieceArtSchema = z.object({
  kind: z.literal("builtin"),
  id: z.enum(BUILTIN_ART_IDS),
});
export type BuiltinPieceArt = z.infer<typeof builtinPieceArtSchema>;

export const customPieceArtSchema = z.object({
  kind: z.literal("custom"),
  url: z.string().regex(CUSTOM_MEDIA_URL_RE),
  urlB: z.string().regex(CUSTOM_MEDIA_URL_RE),
});
export type CustomPieceArt = z.infer<typeof customPieceArtSchema>;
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

export const pieceTypeSchema = z.enum(
  SET_PIECE_TYPES as [SetPieceType, ...SetPieceType[]]
);

export const pieceAnimSchema = z.object({
  idle: z.enum(IDLE_ANIMS).default(DEFAULT_PIECE_ANIM.idle),
  /** Played when THIS set's pieces capture an enemy piece. */
  capture: z.enum(CAPTURE_ANIMS).default(DEFAULT_PIECE_ANIM.capture),
});
export type PieceAnim = z.infer<typeof pieceAnimSchema>;

/**
 * Lenient on purpose: sets travel to opponents, and a preset id this client
 * does not know (newer client) must not invalidate the whole set — it falls
 * back to "default"; anything malformed drops the voices only.
 */
export const pieceSoundsSchema = z
  .partialRecord(pieceTypeSchema, z.enum(SOUND_PRESETS).catch("default"))
  .optional()
  .catch(undefined);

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

/** Parse (and migrate) a stored / received set; null when invalid. */
export function normalizePieceSet(raw: unknown): PieceSetDesigns | null {
  if (raw == null) return null;
  const parsed = pieceSetDesignsSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}
