/**
 * 一键装扮: dress-up themes that put stickers on all 7 pieces at once (the
 * workshop's 装饰 tab). A theme only says *which* stickers go *where* on a
 * piece — relative to the piece's anchors (head top, eyes, mouth, neck), so
 * the same theme fits a drawn horse, the forest owl or the ocean octopus.
 * See docs/套装与贴纸开发.md.
 *
 * Adding a theme: one entry in `DECOR_THEMES` (or a new file whose themes are
 * spread into it). Use only ids from `STICKER_IDS`; keep ≤ MAX_STICKERS per
 * piece (applying clips to it anyway).
 */
import {
  hasDrawing,
  MAX_STICKERS,
  type PieceDesign,
  type SetPieceType,
  paperArtOf,
  type Sticker,
  type StickerId,
} from "@papergenerals/game";
import { CLASSIC_DISC_TOP } from "../draw-strokes";
import { getLoadedSet } from "../sets";
import { characterAnchors } from "../sets/cutout";
import { STICKER_CATEGORIES, stickerIdsOf } from ".";
import { FESTIVE_THEMES } from "./themes-festive";
import { type DecorTheme, type PieceAnchors, placed } from "./themes-kit";

export type { DecorTheme, PieceAnchors } from "./themes-kit";

// ---------------------------------------------------------------- anchors

/** Anchors of a piece as it looks now (character, drawing, classic disc). */
function pieceAnchors(
  design: PieceDesign | null,
  type: SetPieceType
): PieceAnchors {
  const art = paperArtOf(design);
  if (art?.kind === "builtin") {
    const def = getLoadedSet(art.id);
    if (def) return characterAnchors(def, type);
  }
  if (design && hasDrawing(design)) {
    let x0 = 1;
    let x1 = 0;
    let y0 = 1;
    let y1 = 0;
    for (const s of design.strokes)
      for (const [x, y] of s.pts) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
    const cx = (x0 + x1) / 2;
    const h = y1 - y0;
    return {
      top: [cx, y1 - h * 0.04],
      eyes: [cx, y1 - h * 0.25],
      mouth: [cx, y1 - h * 0.36],
      neck: [cx, y1 - h * 0.5],
      head: Math.max(0.2, (x1 - x0) * 0.5),
    };
  }
  // classic disc (or an AI picture): stickers stand on / above the disc
  const base = CLASSIC_DISC_TOP;
  return {
    top: [0.5, base + 0.36],
    eyes: [0.5, base + 0.24],
    mouth: [0.5, base + 0.17],
    neck: [0.5, base + 0.1],
    head: 0.36,
  };
}

// ---------------------------------------------------------------- themes

const FLOWER_COLORS = ["#f06595", "#fab005", "#cc5de8", "#ff8787"];

export const DECOR_THEMES: DecorTheme[] = [
  {
    id: "gentleman",
    emoji: "🎩",
    apply: (type, at) => {
      if (type === "K" || type === "A")
        return [
          placed("tophat", at.top, at.head * 0.9, { dy: 0.3 }),
          placed("moustache", at.mouth, at.head * 0.65),
        ];
      // the lady of the party: a bow on her head and pearls
      if (type === "Q")
        return [
          placed("bow", at.top, at.head * 0.55, {
            dx: 0.5,
            dy: 0.15,
            rot: -0.2,
            color: "#2b2420",
          }),
          placed("necklace", at.neck, at.head * 0.6),
        ];
      return [placed("bow", at.neck, at.head * 0.6, { color: "#2b2420" })];
    },
  },
  {
    id: "garden",
    emoji: "🌷",
    apply: (type, at) => {
      const i = "KABNRCPQ".indexOf(type);
      const color = FLOWER_COLORS[i % FLOWER_COLORS.length];
      if (type === "P" || type === "B")
        return [
          placed("sprout", at.top, at.head * 0.6, { dy: 0.35 }),
          placed("flower", at.neck, at.head * 0.4, {
            dx: 1.1,
            color: "#fab005",
          }),
        ];
      return [
        placed("flower", at.top, at.head * 0.55, {
          dx: -0.45,
          dy: 0.3,
          rot: 0.3,
          color,
        }),
        placed("sprout", at.top, at.head * 0.4, { dx: 0.4, dy: 0.35 }),
      ];
    },
  },
  ...FESTIVE_THEMES,
];

/**
 * Hat stickers (worn on the head): left out on characters that already wear
 * a tall hat (`CharacterAnchors.hat`, e.g. the knights set's wizard).
 */
const HATS = new Set<StickerId>([
  ...stickerIdsOf(STICKER_CATEGORIES.find((c) => c.id === "headwear")!),
  "witchhat",
  "tigerhat",
  "antlers",
]);

/** The stickers a theme gives every piece type (≤ MAX_STICKERS each). */
export function applyTheme(
  theme: DecorTheme,
  type: SetPieceType,
  design: PieceDesign | null
): Sticker[] {
  const at = pieceAnchors(design, type);
  const out = theme.apply(type, at);
  return (at.hat ? out.filter((s) => !HATS.has(s.id)) : out).slice(
    0,
    MAX_STICKERS
  );
}
