/**
 * The emote contract: each emote draws itself with the set kit's pen
 * (sets/kit.ts) in a box of ±EMOTE_HALF units centred on (0, 0), y down;
 * ./render.ts cuts it out of paper (white border, ink edge) like the
 * pieces. Group files (praise.ts …) export one `EmoteDraw` per id.
 */
import type { EmoteId } from "@papergenerals/game";
import type { Pen } from "../sets/kit";

/**
 * Draw an emote's frame `f` (0, 1, 2 — EMOTE_FRAMES): a little flipbook.
 * Every frame is redrawn with its own pencil seed (the lines boil like the
 * board's) and may move things a bit (a hop, a falling tear…).
 */
export type EmoteDraw = (pen: Pen, f: number) => void;

/** Frames per emote (one sprite sheet each). */
export const EMOTE_FRAMES = 3;

/** -1, 0, 1 for the three frames (a back-and-forth). */
export const swing = (f: number) => [0, 1, -1][f % 3]!;

/** Half the drawing box (units): the art stays within ±48 plus border. */
export const EMOTE_HALF = 54;

export type EmoteDraws<K extends EmoteId> = Record<K, EmoteDraw>;

/** Type helper for group files. */
export const defineEmotes = <K extends EmoteId>(d: EmoteDraws<K>) => d;
