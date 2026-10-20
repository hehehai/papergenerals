/**
 * Edits of a piece set in the workshop, as plain functions of the set: one
 * piece's strokes / stickers / picture / display / collage, putting a piece
 * back (undo), the collage mask budget, what to keep after saving.
 */
import {
  compactDesign,
  type ImageLayer,
  type PieceArt,
  type PieceCollage,
  type PieceDesign,
  type PieceDisplay,
  type PieceSetDesigns,
  type SetPieceType,
  type Sticker,
  stickersOf,
  type Stroke,
} from "@papergenerals/game";

export interface PieceEdit {
  strokes?: Stroke[];
  stickers?: Sticker[];
  /** null: remove the picture. */
  art?: PieceArt | null;
  display?: PieceDisplay;
  /** null: remove the collage. */
  collage?: PieceCollage | null;
}

/**
 * Piece `type` of the set with `edit` applied (nothing left = a classic
 * piece), or null when that changes nothing. `drawing`: the drawing style
 * (纸片 / 彩色铁丝) the piece goes back to when its picture goes.
 */
export function editPiece(
  d: PieceSetDesigns,
  type: SetPieceType,
  edit: PieceEdit,
  drawing: "sketch" | "wire" | undefined
): { designs: PieceSetDesigns; prev: PieceDesign | null } | null {
  const prev = d.pieces[type] ?? null;
  const s = edit.strokes ?? prev?.strokes ?? [],
    st = edit.stickers ?? stickersOf(prev);
  const art = edit.art === null ? undefined : (edit.art ?? prev?.art);
  let collage =
    edit.collage === null ? undefined : (edit.collage ?? prev?.collage);
  if (collage && edit.art && edit.art.kind !== "custom")
    collage = { ...collage, base: edit.art };
  let display = collage ? ("paper" as const) : (edit.display ?? prev?.display);
  if (display === "paper" && !art && !collage) display = drawing;
  const value =
    s.length || st.length || art || collage
      ? compactDesign({
          v: 1,
          style: "wire",
          strokes: s,
          ...(st.length ? { decor: { stickers: st } } : {}),
          ...(art ? { art } : {}),
          ...(display ? { display } : {}),
          ...(collage ? { collage } : {}),
        })
      : null;
  if (JSON.stringify(value) === JSON.stringify(prev)) return null;
  const pieces = { ...d.pieces };
  if (value) pieces[type] = value;
  else delete pieces[type];
  const { classicQueen: _, ...rest } = d;
  const designs = pieces.Q
    ? { ...rest, pieces }
    : { ...rest, pieces, classicQueen: true as const };
  return { designs, prev };
}

/** The set with piece `type` put back to `value` (undo / redo). */
export function restorePiece(
  d: PieceSetDesigns,
  type: SetPieceType,
  value: PieceDesign | null
): PieceSetDesigns {
  const pieces = { ...d.pieces };
  if (value) pieces[type] = value;
  else delete pieces[type];
  return { ...d, pieces, classicQueen: !pieces.Q || undefined };
}

/** Mask points of a piece's image layers (the set has a budget). */
export const maskPointsOf = (images: readonly ImageLayer[]) =>
  images.reduce(
    (sum, layer) =>
      sum + layer.mask.reduce((n, stroke) => n + stroke.pts.length, 0),
    0
  );

/** Mask points of every piece but `type`. */
export const otherMaskPoints = (d: PieceSetDesigns, type: SetPieceType) =>
  Object.entries(d.pieces).reduce(
    (sum, [slot, design]) =>
      slot === type ? sum : sum + maskPointsOf(design?.collage?.images ?? []),
    0
  );

/** Local image blobs (and uploaded drawings) the sets still use. */
export function blobsInUse(sets: PieceSetDesigns[]): Set<string> {
  const keep = new Set<string>();
  for (const design of sets.flatMap((s) => Object.values(s.pieces))) {
    if (design?.collage)
      for (const layer of design.collage.images) keep.add(layer.source);
    if (design?.art?.kind === "custom") {
      for (const url of [design.art.url, design.art.urlB]) {
        const id = /\/media\/custom\/([a-f0-9]{64})\.png$/.exec(url)?.[1];
        if (id) keep.add(id);
      }
    }
  }
  return keep;
}

/**
 * The set is still what was saved (`snapshot`): pieces (a collage's
 * rendered picture aside), animations and voices — edits made while saving
 * keep the set unsaved.
 */
export function sameEdits(
  snapshot: PieceSetDesigns,
  live: PieceSetDesigns
): boolean {
  return (
    Object.entries(snapshot.pieces).every(([t, d]) => {
      const now = live.pieces[t as SetPieceType];
      return (
        JSON.stringify({ ...d, art: d?.collage ? undefined : d?.art }) ===
        JSON.stringify({ ...now, art: now?.collage ? undefined : now?.art })
      );
    }) &&
    Object.keys(snapshot.pieces).length === Object.keys(live.pieces).length &&
    JSON.stringify(snapshot.anim) === JSON.stringify(live.anim) &&
    JSON.stringify(snapshot.sounds) === JSON.stringify(live.sounds)
  );
}
