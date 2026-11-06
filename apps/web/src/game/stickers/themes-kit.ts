/**
 * The building blocks of 一键装扮 themes (themes.ts, themes-festive.ts):
 * where stickers go on a piece (its anchors) and a sticker placed by width
 * relative to an anchor. See docs/套装与贴纸开发.md.
 */
import {
  type Sticker,
  STICKER_SCALE_MAX,
  STICKER_SCALE_MIN,
  type SetPieceType,
  type StickerId,
} from "@papergenerals/game";

export type P = [number, number];

/** Where stickers go on one piece, in drawing-canvas coords (0..1, y up). */
export interface PieceAnchors {
  /** Top of the head (a hat's brim). */
  top: P;
  /** Between the eyes. */
  eyes: P;
  /** Under the nose / the mouth. */
  mouth: P;
  /** Neck / chest. */
  neck: P;
  /** Head width (canvas units). */
  head: number;
  /** The character already wears a tall hat: themes skip their hats. */
  hat?: boolean;
}

export interface DecorTheme {
  /** Also the key of its name in stickers.content.ts `themes` (「绅士」). */
  id: string;
  emoji?: string;
  /** The stickers for one piece type (replacing its current stickers). */
  apply: (type: SetPieceType, at: PieceAnchors) => Sticker[];
}

// ---------------------------------------------------------------- helpers

/** Width (canvas units) of a scale-1 sticker's art (≈ 84 of 116 units). */
const ART_W = (0.3 * 84) / 116;
const clampScale = (s: number) =>
  Math.round(
    Math.min(STICKER_SCALE_MAX, Math.max(STICKER_SCALE_MIN, s)) * 100
  ) / 100;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * A sticker whose art is `width` canvas units wide, with its centre moved by
 * `dy` art-widths (positive = up) from the anchor point.
 */
export function placed(
  id: StickerId,
  [x, y]: P,
  width: number,
  o: { dy?: number; dx?: number; rot?: number; color?: Sticker["color"] } = {}
): Sticker {
  const scale = clampScale(width / ART_W);
  const w = scale * ART_W;
  return {
    id,
    x: clamp01(x + (o.dx ?? 0) * w),
    y: clamp01(y + (o.dy ?? 0) * w),
    scale,
    rot: o.rot ?? 0,
    ...(o.color ? { color: o.color } : {}),
  };
}
