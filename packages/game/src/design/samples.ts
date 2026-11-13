/**
 * The sets that ship with the app: 线条套装 (the sample doodles as 3D
 * wire), the built-in character sets, 经典棋子 and the default set.
 */
import {
  BUILTIN_ART_IDS,
  type BuiltinArtId,
  DEFAULT_PIECE_ANIM,
  SET_PIECE_TYPES,
} from "./constants";
import type { PieceDesign } from "./schema";
import type { PieceSetDesigns } from "./sets";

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

/**
 * The 线条套装 soldier before it became an acorn (2026-11): sets saved with
 * it still count as the untouched sample set (see `isSampleSet`).
 */
export const LEGACY_SAMPLE_P: PieceDesign = design(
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
  );

export const SAMPLE_PIECES: PieceSetDesigns["pieces"] = {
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
  // 橡果兵: the cup (dome + scalloped rim) with a curly stalk and two
  // criss-cross scales, the nut below it, a face
  P: design(
    [
      ...arc(0.5, 0.56, 0.24, 0, Math.PI, 16),
      ...Array.from({ length: 12 }, (_, i): [number, number] => [
        0.26 + (i + 1) * 0.04,
        i % 2 ? 0.56 : 0.52,
      ]),
    ],
    [
      [0.5, 0.8],
      [0.51, 0.85],
      [0.54, 0.88],
      [0.58, 0.88],
    ],
    [
      [0.36, 0.6],
      [0.47, 0.78],
    ],
    [
      [0.64, 0.6],
      [0.53, 0.78],
    ],
    [
      [0.3, 0.53],
      [0.29, 0.42],
      [0.33, 0.31],
      [0.41, 0.23],
      [0.5, 0.19],
      [0.59, 0.23],
      [0.67, 0.31],
      [0.71, 0.42],
      [0.7, 0.53],
    ],
    arc(0.43, 0.42, 0.018, 0, 6.3, 6),
    arc(0.57, 0.42, 0.018, 0, 6.3, 6),
    [
      [0.46, 0.35],
      [0.5, 0.33],
      [0.54, 0.35],
    ]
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
 * elephants, horses, carts, cannons, acorn soldiers) — the default set.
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
