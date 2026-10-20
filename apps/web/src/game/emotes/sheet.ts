/**
 * Layout of the emote sprite sheet (emotes.webp, made by
 * scripts/emotes.mjs from ./render.ts): 128 px cells (2× of the 64 px
 * chat size), EMOTE_COLS per row, in EMOTE_IDS order.
 */
import { EMOTE_IDS, type EmoteId, emoteIndex } from "@papergenerals/game";

export const EMOTE_CELL = 128;
export const EMOTE_COLS = 6;
export const EMOTE_ROWS = Math.ceil(EMOTE_IDS.length / EMOTE_COLS);

/** Column and row of an emote in the sheet. */
export function emoteCell(id: EmoteId): { col: number; row: number } {
  const i = emoteIndex(id);
  return { col: i % EMOTE_COLS, row: Math.floor(i / EMOTE_COLS) };
}
