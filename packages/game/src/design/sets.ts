/**
 * Piece sets: what a set shows for each piece (designOf, the derived queen
 * of old sets), what a design shows (pieceLookOf, its picture, stickers),
 * compacting and sharing a set.
 */
import type { PieceType, Side } from "../board";
import {
  type BuiltinArtId,
  DEFAULT_PIECE_ANIM,
  type PieceSounds,
  type SetPieceType,
  type SoundPresetId,
  setPieceTypeOf,
} from "./constants";
import { builtinDesign, LEGACY_SAMPLE_P, SAMPLE_PIECES } from "./samples";
import type {
  AiPieceArt,
  BuiltinPieceArt,
  CustomPieceArt,
  PieceAnim,
  PieceArt,
  PieceDesign,
  Sticker,
} from "./schema";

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

/** The picture an AI art shows on one side (old single-picture art: `url`). */
export const aiArtUrlOf = (art: AiPieceArt | CustomPieceArt, side: Side) =>
  side === "b" && art.urlB ? art.urlB : art.url;

/** The preset a set gives one of its pieces. */
export const soundPresetOf = (
  set: { sounds?: PieceSounds } | null | undefined,
  type: PieceType
): SoundPresetId => {
  const slot = setPieceTypeOf(type);
  return (slot && set?.sounds?.[slot]) ?? "default";
};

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
        (key(d) === key(SAMPLE_PIECES[t as SetPieceType]) ||
          (t === "P" && key(d) === key(LEGACY_SAMPLE_P)))
    )
  );
}

/** The set with its derived queen filled in (unchanged when none). */
export function withDerivedQueen<T extends PieceSetDesigns>(set: T): T {
  const queen = derivedQueen(set);
  return queen ? { ...set, pieces: { ...set.pieces, Q: queen } } : set;
}

export const emptyPieceSet = (): PieceSetDesigns => ({
  pieces: {},
  anim: { ...DEFAULT_PIECE_ANIM },
});

const SHOGI_EXTRA_SLOTS = new Set<SetPieceType>(["G", "S", "L"]);

/**
 * Built-in fallback for Shogi-only slots (G, S, L) on sets saved before
 * Shogi workshop slots existed: if the set is based on a built-in character
 * set, inherit that set's art so existing users immediately get standees.
 */
function derivedShogiSlot(
  set: Pick<PieceSetDesigns, "pieces">
): PieceDesign | null {
  const builtinOf = (d: PieceDesign | undefined) =>
    d?.display === "paper" && d.art?.kind === "builtin" ? d.art.id : null;
  const king = builtinOf(set.pieces.K);
  if (king) return builtinDesign(king);
  return null;
}

/** The design a set gives a board piece (null: the classic disc). */
export const designOf = (
  set: Pick<PieceSetDesigns, "pieces" | "classicQueen"> | null | undefined,
  type: PieceType
): PieceDesign | null => {
  const slot = setPieceTypeOf(type);
  if (!slot || !set) return null;
  if (set.pieces[slot]) return set.pieces[slot]!;
  if (slot === "Q") return derivedQueen(set);
  if (SHOGI_EXTRA_SLOTS.has(slot)) return derivedShogiSlot(set);
  return null;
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
