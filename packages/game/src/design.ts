import { z } from "zod";
import { PIECE_TYPES, type PieceType } from "./rules";

/**
 * A user-drawn piece is stored as vector strokes (not pixels): small, easy to
 * re-render in any style (3D wire, paper cut-out, …) and safe to send over the
 * wire. Coordinates are normalised to the drawing canvas, y pointing up.
 */
export const MAX_STROKES = 80;
export const MAX_POINTS_PER_STROKE = 400;
export const MAX_POINTS_TOTAL = 3000;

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

export const pieceStyles = ["wire"] as const;

export const pieceDesignSchema = z
  .object({
    v: z.literal(1),
    style: z.enum(pieceStyles).default("wire"),
    strokes: z.array(strokeSchema).min(1).max(MAX_STROKES),
  })
  .refine(
    (d) => d.strokes.reduce((n, s) => n + s.pts.length, 0) <= MAX_POINTS_TOTAL,
    { message: "Too many points" }
  );

export type Stroke = z.infer<typeof strokeSchema>;
export type PieceDesign = z.infer<typeof pieceDesignSchema>;

export const pieceTypeSchema = z.enum(
  PIECE_TYPES as [PieceType, ...PieceType[]]
);

/** A set maps piece types to designs; missing types use the classic piece. */
export const pieceSetDesignsSchema = z.partialRecord(
  pieceTypeSchema,
  pieceDesignSchema
);
export type PieceSetDesigns = Partial<Record<PieceType, PieceDesign>>;

/** Round coordinates to keep payloads small. */
export function compactDesign(design: PieceDesign): PieceDesign {
  const r = (n: number) => Math.round(n * 1000) / 1000;
  return {
    ...design,
    strokes: design.strokes.map((s) => ({
      ...s,
      pts: s.pts.map(([x, y]) => [r(x), r(y)] as [number, number]),
    })),
  };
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
});

/** The built-in "doodle" set shown to new players. */
export const SAMPLE_SET: PieceSetDesigns = {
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
};
