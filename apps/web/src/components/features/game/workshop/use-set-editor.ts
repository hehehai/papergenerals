/**
 * The piece set being edited in the workshop: the set itself (the account's
 * or this device's), edits of one piece with undo / redo per piece (a drag
 * is one step), the drawing style / AI picture a piece goes back to, the
 * set-wide animations and voices, and saving (pictures uploaded first, then
 * the account and this device).
 */
import {
  aiArtOf,
  type AiPieceArt,
  drawingDisplayOf,
  emptyPieceSet,
  type ImageLayer,
  MAX_SET_MASK_POINTS,
  type PieceDesign,
  type PieceDisplay,
  type PieceSetDesigns,
  type PieceSounds,
  type SetPieceType,
  type SoundPresetId,
  type Stroke,
} from "@papergenerals/game";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { loadLocalDesigns, saveLocalDesigns } from "@/game/local-designs";
import { pruneImageBlobs } from "@/game/image-assets";
import { saveCollages } from "@/game/save-collages";
import { isUploadQuotaError } from "@/lib/app-error";
import { isOnline } from "@/pwa/online";
import {
  blobsInUse,
  editPiece,
  maskPointsOf,
  otherMaskPoints,
  type PieceEdit,
  restorePiece,
  sameEdits,
} from "./workshop-edit";

interface History {
  type: SetPieceType;
  past: (PieceDesign | null)[];
  future: (PieceDesign | null)[];
}

/** `local`: offline, kept on this device only (the account / uploads wait). */
export type SaveState = "idle" | "saving" | "saved" | "local" | "error";

export function useSetEditor({
  type,
  remoteDesigns,
  signedIn,
  onSaveRemote,
  onRestore,
}: {
  /** The piece on the canvas (undo / redo work on it). */
  type: SetPieceType;
  remoteDesigns?: PieceSetDesigns | null;
  signedIn: boolean;
  onSaveRemote?: (designs: PieceSetDesigns) => Promise<void>;
  /** A piece was put back by undo / redo (drop the selection). */
  onRestore: () => void;
}) {
  const [designs, setDesigns] = useState<PieceSetDesigns>(emptyPieceSet);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<SaveState>("idle");
  /** Why the last save failed (an API error: e.g. the daily upload quota). */
  const [saveError, setSaveError] = useState<unknown>(null);
  const [history, setHistory] = useState<History>({
    type,
    past: [],
    future: [],
  });
  /** The set right now, for handlers between renders. */
  const live = useRef(designs);
  useLayoutEffect(() => {
    live.current = designs;
  });

  /** Start from a saved set (the account's, else this device's). */
  const load = (saved: PieceSetDesigns) => setDesigns(saved);
  useEffect(() => {
    load(remoteDesigns ?? loadLocalDesigns());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteDesigns]);

  // A drag (sticker, image, eraser) is one undo step.
  const gesture = useRef(false);
  const gestureRecorded = useRef(false);
  const beginGesture = () => {
    gesture.current = true;
    gestureRecorded.current = false;
  };
  const endGesture = () => {
    gesture.current = false;
    gestureRecorded.current = false;
  };

  const current: PieceDesign | null = designs.pieces[type] ?? null;
  const strokes = current?.strokes ?? [];
  const hist: History =
    history.type === type ? history : { type, past: [], future: [] };

  const touched = () => {
    setDirty(true);
    setSaving("idle");
  };
  const commit = (next: PieceSetDesigns) => {
    live.current = next;
    setDesigns(next);
    touched();
  };

  /**
   * The drawing style (纸片 / 彩色铁丝) of pieces that show a picture now,
   * to go back to; missing = 纸片.
   */
  const drawStash = useRef<Partial<Record<SetPieceType, "sketch" | "wire">>>(
    {}
  );
  /** AI pictures set aside this session while a piece shows its character. */
  const aiStash = useRef<Partial<Record<SetPieceType, AiPieceArt>>>({});

  /**
   * Change a piece (default: the current one): its strokes, stickers, AI
   * picture (null = remove) and/or display. Nothing left = classic piece.
   */
  const update = (edit: PieceEdit, forType: SetPieceType = type) => {
    const res = editPiece(
      live.current,
      forType,
      edit,
      drawStash.current[forType]
    );
    if (!res) return;
    if (forType === type && (!gesture.current || !gestureRecorded.current)) {
      setHistory((h) => ({
        type,
        past: [...(h.type === type ? h.past : []).slice(-49), res.prev],
        future: [],
      }));
      if (gesture.current) gestureRecorded.current = true;
    }
    commit(res.designs);
  };
  const editStrokes = (next: Stroke[], extra?: { display?: PieceDisplay }) =>
    update({ strokes: next, ...extra });

  const canUndo = hist.past.length > 0 || strokes.length > 0;
  const canRedo = hist.future.length > 0;
  const restore = (value: PieceDesign | null) => {
    endGesture();
    commit(restorePiece(live.current, type, value));
    onRestore();
  };
  const undo = () => {
    if (!canUndo) return;
    const previous = hist.past.length
      ? hist.past.at(-1)!
      : current
        ? { ...current, strokes: strokes.slice(0, -1) }
        : null;
    setHistory({
      type,
      past: hist.past.slice(0, -1),
      future: [...hist.future, current],
    });
    restore(previous);
  };
  const redo = () => {
    if (!canRedo) return;
    setHistory({
      type,
      past: [...hist.past, current],
      future: hist.future.slice(0, -1),
    });
    restore(hist.future.at(-1)!);
  };

  /** Remember piece `t`'s drawing style before it shows a picture. */
  const stashDrawing = (t: SetPieceType) => {
    const d = designs.pieces[t] ?? null;
    if (d?.display !== "paper") drawStash.current[t] = drawingDisplayOf(d);
  };
  /** The drawing style piece `t` goes back to. */
  const drawingStyle = (t: SetPieceType) => {
    const d = designs.pieces[t] ?? null;
    return d?.display === "paper"
      ? (drawStash.current[t] ?? "sketch")
      : drawingDisplayOf(d);
  };
  /** Piece `t` shows its drawing in this style from now on. */
  const showDrawing = (t: SetPieceType, style: "sketch" | "wire") => {
    drawStash.current[t] = style;
    update({ display: style }, t);
  };
  /** Set piece `t`'s AI picture aside (it shows a character now). */
  const stashAi = (t: SetPieceType) => {
    const ai = aiArtOf(designs.pieces[t] ?? null);
    if (ai) aiStash.current[t] = ai;
  };
  const stashedAi = (t: SetPieceType) => aiStash.current[t];
  const hasAi = (t: SetPieceType) =>
    !!aiStash.current[t] || !!aiArtOf(designs.pieces[t] ?? null);

  /**
   * The current piece's image layers (null = remove the collage); false
   * when the set would have too many mask points.
   */
  const setImages = (images: ImageLayer[]) => {
    const d = live.current.pieces[type];
    if (
      otherMaskPoints(live.current, type) + maskPointsOf(images) >
      MAX_SET_MASK_POINTS
    )
      return false;
    if (!images.length) {
      update({
        collage: null,
        art: d?.collage?.base ?? null,
        display: d?.collage?.base ? "paper" : "sketch",
      });
      return true;
    }
    const base =
      d?.collage?.base ??
      (d?.display === "paper" && d.art?.kind !== "custom" ? d.art : undefined);
    update({
      collage: { images, ...(base ? { base } : {}) },
      display: "paper",
    });
    return true;
  };

  /** A whole set (a character set brings its suggested voices, or none). */
  const pickSet = (
    pieces: PieceSetDesigns["pieces"],
    sounds: PieceSounds | undefined
  ) => {
    const { pieces: _oldPieces, ...rest } = live.current;
    const next = {
      ...rest,
      pieces,
      sounds:
        sounds === undefined
          ? live.current.sounds
          : Object.keys(sounds).length
            ? sounds
            : undefined,
    };
    live.current = next;
    setDesigns(next);
    setHistory({ type, past: [], future: [] });
    touched();
  };

  const setAnim = (patch: Partial<PieceSetDesigns["anim"]>) => {
    setDesigns((d) => ({ ...d, anim: { ...d.anim, ...patch } }));
    touched();
  };
  const setSound = (preset: SoundPresetId) => {
    setDesigns((d) => {
      const sounds = { ...d.sounds };
      if (preset === "default") delete sounds[type];
      else sounds[type] = preset;
      return { ...d, sounds: Object.keys(sounds).length ? sounds : undefined };
    });
    touched();
  };

  /** Save the set; resolves true when nothing is left unsaved. */
  const save = async (): Promise<boolean> => {
    if (saving === "saving") return false;
    const snapshot = live.current;
    setSaving("saving");
    setSaveError(null);
    if (!isOnline()) {
      // Offline: pictures can't be uploaded nor the account reached — keep
      // the set on this device (saving again online finishes the job).
      saveLocalDesigns(snapshot);
      setDirty(false);
      setSaving("local");
      return true;
    }
    try {
      const finished = await saveCollages(snapshot, signedIn);
      if (onSaveRemote) await onSaveRemote(finished);
      saveLocalDesigns(finished);
      const keep = blobsInUse([finished, live.current]);
      void pruneImageBlobs(keep).catch(() => undefined);
      // Edits made while uploading must remain dirty and must not be overwritten.
      if (sameEdits(snapshot, live.current)) {
        live.current = finished;
        setDesigns(finished);
        setDirty(false);
        setSaving("saved");
        return true;
      }
      setSaving("idle");
      return false;
    } catch (error) {
      // Out of today's uploads: keep the work on this device at least (like
      // offline); saving again tomorrow uploads the pictures.
      if (isUploadQuotaError(error)) saveLocalDesigns(snapshot);
      setSaveError(error);
      setSaving("error");
      return false;
    }
  };

  return {
    designs,
    setDesigns,
    current,
    dirty,
    saving,
    saveError,
    canUndo,
    canRedo,
    beginGesture,
    endGesture,
    update,
    editStrokes,
    undo,
    redo,
    stashDrawing,
    drawingStyle,
    showDrawing,
    stashAi,
    stashedAi,
    hasAi,
    setImages,
    pickSet,
    setAnim,
    setSound,
    save,
  };
}

export type SetEditor = ReturnType<typeof useSetEditor>;
