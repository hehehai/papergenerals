/**
 * 森林套装 — the colored-pencil cartoon characters from the design mockups
 * (docs/design/mockups/doodles.js), drawn client-side with rough.js:
 * 帅/将 crowned owl · 仕/士 bee guard · 相/象 little elephant · 马 little
 * horse · 车 little cart · 炮 little cannon · 兵/卒 mushroom soldier.
 *
 * Each character is drawn three times from the same code: twice as a flat
 * silhouette with a fat round stroke (= the shape dilated: the white cut-out
 * border and the ink outline around it) and once as the art itself (hachure
 * fills = colored pencil, wobbly outlines, a face with blush). The result is
 * a paper cut-out (front / back / edge canvases, like an AI picture after
 * `makeCutout`) used by the 3D standee and by 2D illustrations.
 *
 * Deterministic: fixed rough.js seeds per piece type and side. No three.js
 * here, so 2D-only pages can use it cheaply.
 */
import type { PieceType, Side } from "@papergenerals/game";
import rough from "roughjs";
import type { RoughCanvas } from "roughjs/bin/canvas";
import type { Options } from "roughjs/bin/core";
import type { PaperCutout } from "./paper3d";

// ---------------------------------------------------------------- palette

interface Pal {
  main: string;
  light: string;
  dark: string;
  line: string;
}
const PAL: Record<Side, Pal> = {
  // red side: orange / vermilion colored pencil
  r: { main: "#e8643a", light: "#fcd2b2", dark: "#b8401f", line: "#8f3a20" },
  // black side: ballpoint blue
  b: { main: "#4d62c4", light: "#d6dcf7", dark: "#2a3488", line: "#232b6e" },
};
const YEL = { fill: "#e9a92c", light: "#fde38e", line: "#8a6a20" };
const CREAM = { fill: "#e3b98a", light: "#fdf0da" };
const WOOD = { fill: "#7a5a3a", light: "#dcb88e", line: "#4e3620" };
const STEEL = { fill: "#9aa0aa", light: "#e3e7ee", line: "#555a66" };
const LEAF = { fill: "#7fae5a", light: "#cde8ad", line: "#4f7a34" };
const INK = "#2b2430";
const BLUSH = "#f08c8c";

// ---------------------------------------------------------------- pen

/**
 * "art" draws the character; "sil" fills every shape flat and strokes it
 * `grow` units wider (the caller sets the colour) — the dilated silhouette.
 */
interface Pen {
  ctx: CanvasRenderingContext2D;
  rc: RoughCanvas;
  mode: "art" | "sil";
  grow: number;
  seed: number;
}

interface BlobOpts {
  fill?: string;
  light?: string;
  stroke?: string;
  sw?: number;
  gap?: number;
  rough?: number;
  fw?: number;
  angle?: number;
  bow?: number;
  op?: number;
}

function opts(pen: Pen, o: Options): Options {
  return {
    roughness: 1,
    bowing: 0.8,
    strokeWidth: 1.5,
    hachureGap: 3,
    fillWeight: 1,
    hachureAngle: -41,
    seed: pen.seed++,
    ...o,
  };
}

/** Ellipse as an SVG path (centre, radii). */
const E = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx},${cy} A${rx},${ry} 0 1 0 ${cx + rx},${cy} A${rx},${ry} 0 1 0 ${cx - rx},${cy} Z`;

/** Solid underlay + hachure fill + rough outline (or its silhouette). */
function blob(pen: Pen, d: string, o: BlobOpts = {}) {
  const { ctx } = pen;
  const path = new Path2D(d);
  const sw = o.sw ?? 1.8;
  if (pen.mode === "sil") {
    if (o.fill || o.light) ctx.fill(path);
    if (o.stroke || o.fill || o.light) {
      ctx.lineWidth = pen.grow + (o.stroke ? sw : 0);
      ctx.stroke(path);
    }
    return;
  }
  if (o.light) {
    ctx.save();
    ctx.globalAlpha = o.op ?? 1;
    ctx.fillStyle = o.light;
    ctx.fill(path);
    ctx.restore();
  }
  if (!o.fill && !o.stroke) return;
  pen.rc.path(
    d,
    opts(pen, {
      fill: o.fill,
      fillStyle: "hachure",
      stroke: o.stroke ?? "none",
      strokeWidth: sw,
      hachureGap: o.gap ?? 3.4,
      roughness: o.rough ?? 1,
      fillWeight: o.fw ?? 1,
      hachureAngle: o.angle ?? -41,
      bowing: o.bow ?? 0.8,
    })
  );
}

/** A rough polyline (spear shafts, flag poles…). */
function line(
  pen: Pen,
  pts: [number, number][],
  o: { stroke?: string; sw?: number; rough?: number } = {}
) {
  const sw = o.sw ?? 1.8;
  if (pen.mode === "sil") {
    const { ctx } = pen;
    ctx.lineWidth = pen.grow + sw;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    return;
  }
  pen.rc.linearPath(
    pts,
    opts(pen, {
      stroke: o.stroke ?? INK,
      strokeWidth: sw,
      roughness: o.rough ?? 0.9,
      bowing: 1,
    })
  );
}

/** A clean round-capped ink line (faces, small details). Art only. */
function plain(pen: Pen, d: string, stroke: string, width: number) {
  if (pen.mode === "sil") return;
  const { ctx } = pen;
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(d));
  ctx.restore();
}

/**
 * A flat filled ellipse (eyes, spots, blush). Art only, unless `solid`: it
 * then also sticks out of the silhouette (antenna tips…).
 */
function dot(
  pen: Pen,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  alpha = 1,
  solid = false
) {
  const { ctx } = pen;
  if (pen.mode === "sil") {
    if (!solid) return;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = pen.grow;
    ctx.stroke();
    return;
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw `fn` clipped to a shape (art only — it stays inside anyway). */
function clipped(pen: Pen, d: string, fn: () => void) {
  if (pen.mode === "sil") return;
  pen.ctx.save();
  pen.ctx.clip(new Path2D(d));
  fn();
  pen.ctx.restore();
}

function group(pen: Pen, tx: number, ty: number, rot: number, fn: () => void) {
  pen.ctx.save();
  pen.ctx.translate(tx, ty);
  pen.ctx.rotate(rot);
  fn();
  pen.ctx.restore();
}

// ---------------------------------------------------------------- faces

type Mood = "happy" | "smug" | "joy";

function face(pen: Pen, x: number, y: number, s = 1, mood: Mood = "happy") {
  const eyeDx = 7.2 * s;
  if (mood === "joy") {
    for (const dx of [-eyeDx, eyeDx])
      plain(
        pen,
        `M${x + dx - 3.2 * s},${y + 1 * s} Q${x + dx},${y - 3.8 * s} ${x + dx + 3.2 * s},${y + 1 * s}`,
        INK,
        1.9 * s
      );
  } else
    for (const dx of [-eyeDx, eyeDx]) {
      dot(pen, x + dx, y, 3 * s, 3.7 * s, INK);
      dot(pen, x + dx + 1 * s, y - 1.5 * s, 1.15 * s, 1.15 * s, "#fff");
    }
  for (const dx of [-12.5 * s, 12.5 * s])
    dot(pen, x + dx, y + 5.2 * s, 4 * s, 2.5 * s, BLUSH, 0.6);
  if (mood === "joy") {
    if (pen.mode === "art")
      blobFill(
        pen,
        `M${x - 3.2 * s},${y + 4 * s} Q${x},${y + 10.5 * s} ${x + 3.2 * s},${y + 4 * s} Z`,
        "#c2414b"
      );
  } else
    plain(
      pen,
      `M${x - 3.3 * s},${y + 4.2 * s} Q${x},${y + 8 * s} ${x + 3.3 * s},${y + 4.2 * s}`,
      INK,
      1.6 * s
    );
}

function blobFill(pen: Pen, d: string, fill: string) {
  pen.ctx.save();
  pen.ctx.fillStyle = fill;
  pen.ctx.fill(new Path2D(d));
  pen.ctx.restore();
}

// ---------------------------------------------------------------- bodies
// Mockup units: the figure stands on y = 0 and grows upward (negative y).

type Body = (pen: Pen, p: Pal) => void;

/** 兵 / 卒 — mushroom soldier with a spear. */
const mushroom: Body = (pen, p) => {
  line(
    pen,
    [
      [23, 1],
      [26, -60],
    ],
    { stroke: WOOD.fill, sw: 2.6 }
  );
  blob(pen, "M26,-58 L21.5,-65 L26.5,-76 L31,-64 Z", {
    fill: STEEL.fill,
    light: STEEL.light,
    stroke: STEEL.line,
    sw: 1.4,
    gap: 2.2,
  });
  // stem / body
  blob(pen, "M-15,0 C-19,-20 -15,-38 0,-40 C15,-38 19,-20 15,0 Q0,4 -15,0 Z", {
    fill: CREAM.fill,
    light: CREAM.light,
    stroke: p.line,
    sw: 1.9,
  });
  // little arm holding the spear
  blob(pen, "M13,-19 Q19,-21 23.5,-25", { stroke: p.line, sw: 1.8 });
  dot(pen, 23.5, -24, 2.6, 2.6, CREAM.fill);
  // cap
  blob(
    pen,
    "M-30,-34 C-31,-61 -14,-73 0,-73 C14,-73 31,-61 30,-34 Q0,-25 -30,-34 Z",
    { fill: p.main, light: p.light, stroke: p.line, sw: 2.1 }
  );
  for (const [x, y, r] of [
    [-14, -55, 5.2],
    [5, -64, 4.4],
    [17, -48, 4.2],
    [-1, -46, 3.2],
    [-22, -41, 2.8],
  ] as const)
    dot(pen, x, y, r, r * 0.85, "#fffaf0", 0.95);
  face(pen, 0, -20, 0.98);
};

/** 马 — little horse facing right. */
const horse: Body = (pen, p) => {
  // tail
  blob(pen, "M-22,-30 C-35,-34 -38,-21 -31,-12", {
    stroke: p.dark,
    sw: 3.4,
    rough: 0.6,
  });
  for (const x of [-17, -8, 7, 15])
    blob(
      pen,
      `M${x - 3.2},-21 L${x - 3.2},-1 L${x + 3.2},-1 L${x + 3.2},-21 Z`,
      {
        fill: p.main,
        light: p.light,
        stroke: p.line,
        sw: 1.5,
        gap: 2.4,
      }
    );
  if (pen.mode === "art")
    for (const x of [-17, -8, 7, 15]) {
      pen.ctx.fillStyle = p.dark;
      pen.ctx.beginPath();
      pen.ctx.roundRect(x - 3.7, -4.5, 7.4, 4.5, 1.5);
      pen.ctx.fill();
    }
  blob(pen, E(-2, -28, 23, 13), {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.9,
  });
  // neck + head
  blob(
    pen,
    "M6,-34 C4,-48 6,-60 13,-68 C19,-76 33,-76 36.5,-67 C38.5,-60 33,-55.5 27,-56 C23,-50 22,-42 22,-34 Z",
    { fill: p.main, light: p.light, stroke: p.line, sw: 1.9 }
  );
  // ear
  blob(pen, "M14,-71 L17,-84 L23.5,-72 Z", {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 1.5,
    gap: 2.2,
  });
  // mane
  blob(
    pen,
    "M13,-70 L5,-66 L9,-61 L2,-56 L6,-51 L1,-45 L6,-40 L10,-50 L10,-62 Z",
    {
      fill: p.dark,
      light: p.dark,
      stroke: p.line,
      sw: 1.3,
      gap: 2,
    }
  );
  // nostril + face (on the head)
  dot(pen, 33.5, -61.5, 1.4, 1.2, INK);
  face(pen, 24, -66, 0.78);
};

/** 车 — little cart with a flag. */
const cart: Body = (pen, p) => {
  line(
    pen,
    [
      [16, -48],
      [16, -80],
    ],
    { stroke: WOOD.fill, sw: 2.4 }
  );
  blob(pen, "M16,-80 Q26,-78 34,-73.5 Q25,-69 16,-67 Z", {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.4,
    gap: 2.2,
  });
  blob(pen, "M-28,-50 L28,-50 L26,-14 Q0,-10 -26,-14 Z", {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 2,
  });
  blob(pen, "M-31,-55 L31,-55 L29,-47 L-29,-47 Z", {
    fill: p.dark,
    light: p.main,
    stroke: p.line,
    sw: 1.7,
    gap: 2.4,
  });
  for (const x of [-15, 15]) {
    blob(pen, E(x, -12, 11.5, 11.5), {
      fill: WOOD.fill,
      light: WOOD.light,
      stroke: WOOD.line,
      sw: 1.8,
      gap: 2.6,
    });
    for (let a = 0; a < 3; a++) {
      const t = (a * Math.PI) / 3 + 0.3;
      plain(
        pen,
        `M${x + Math.cos(t) * 9.5},${-12 + Math.sin(t) * 9.5} L${x - Math.cos(t) * 9.5},${-12 - Math.sin(t) * 9.5}`,
        WOOD.line,
        1.3
      );
    }
    dot(pen, x, -12, 3.2, 3.2, WOOD.line);
  }
  face(pen, 0, -34, 1);
};

/** 炮 — little cannon with a puff of smoke. */
const cannon: Body = (pen, p) => {
  // cannonballs (tucked against the wheel so the cut-out stays one piece)
  for (const [x, y] of [
    [14, -5],
    [22.5, -5],
    [18.2, -12.5],
  ] as const)
    blob(pen, E(x, y, 4.6, 4.6), {
      fill: "#555",
      light: "#a4a4ac",
      stroke: "#333",
      sw: 1.3,
      gap: 2,
    });
  // puff of smoke at the muzzle
  blob(
    pen,
    "M20,-50 q-3,-8 5,-9 q1,-8 9,-5 q8,-3 8,6 q6,4 0,9 q-5,5 -11,1 q-8,3 -11,-2 Z",
    { light: "#ffffff", stroke: "#8f8898", sw: 1.4, rough: 0.7 }
  );
  group(pen, -2, -36, (-24 * Math.PI) / 180, () => {
    blob(pen, "M-27,-13 Q-31,0 -27,13 L22,11 L22,-11 Z", {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 2,
    });
    blob(pen, "M-21,-12.8 L-21,12.8 M12,-11.2 L12,11.2", {
      stroke: p.dark,
      sw: 2.4,
    });
    blob(pen, E(24, 0, 5.5, 13), {
      fill: p.dark,
      light: p.dark,
      stroke: p.line,
      sw: 1.7,
      gap: 2,
    });
    dot(pen, 25, 0, 2.5, 8, "#2a1f22");
    face(pen, -4, -1.5, 0.88);
  });
  blob(pen, E(-6, -16, 15.5, 15.5), {
    fill: WOOD.fill,
    light: WOOD.light,
    stroke: WOOD.line,
    sw: 1.9,
    gap: 2.6,
  });
  for (let a = 0; a < 4; a++) {
    const t = (a * Math.PI) / 4;
    plain(
      pen,
      `M${-6 + Math.cos(t) * 12.5},${-16 + Math.sin(t) * 12.5} L${-6 - Math.cos(t) * 12.5},${-16 - Math.sin(t) * 12.5}`,
      WOOD.line,
      1.3
    );
  }
  dot(pen, -6, -16, 3.8, 3.8, WOOD.line);
};

/** 帅 / 将 — crowned owl. */
const owl: Body = (pen, p) => {
  blob(pen, "M-25,0 C-31,-30 -26,-64 0,-66 C26,-64 31,-30 25,0 Q0,5 -25,0 Z", {
    fill: p.main,
    light: p.light,
    stroke: p.line,
    sw: 2.1,
  });
  // ear tufts
  for (const s of [-1, 1])
    blob(pen, `M${s * 24},-58 L${s * 28},-75 L${s * 14},-64 Z`, {
      fill: p.dark,
      light: p.main,
      stroke: p.line,
      sw: 1.6,
      gap: 2,
    });
  // belly with little feather ticks
  blob(pen, E(0, -20, 15, 16), {
    light: "#fdf2e0",
    stroke: p.line,
    sw: 1.3,
    rough: 0.7,
    op: 0.95,
  });
  for (const [x, y] of [
    [-6, -26],
    [5, -24],
    [-2, -16],
    [8, -14],
    [-9, -12],
  ] as const)
    plain(
      pen,
      `M${x - 2.6},${y - 1.5} L${x},${y + 1.1} L${x + 2.6},${y - 1.5}`,
      p.dark,
      1.4
    );
  // wings
  for (const s of [-1, 1])
    blob(pen, `M${s * 24},-36 Q${s * 34},-20 ${s * 22},-6`, {
      stroke: p.line,
      sw: 1.9,
    });
  // big owl eyes
  for (const x of [-10, 10]) {
    blob(pen, E(x, -46, 9.2, 9.2), {
      light: "#fffdf7",
      stroke: p.line,
      sw: 1.6,
      rough: 0.6,
    });
    dot(pen, x + 1, -45, 4.8, 4.8, INK);
    dot(pen, x + 2.5, -47.2, 1.7, 1.7, "#fff");
  }
  blob(pen, "M-4,-38 L4,-38 L0,-31 Z", {
    fill: YEL.fill,
    light: YEL.light,
    stroke: YEL.line,
    sw: 1.3,
    gap: 2,
  });
  for (const x of [-17.5, 17.5]) dot(pen, x, -35.5, 3.8, 2.4, BLUSH, 0.6);
  // crown
  blob(
    pen,
    "M-14,-63 L-15.5,-81 L-7,-72.5 L0,-86 L7,-72.5 L15.5,-81 L14,-63 Q0,-60 -14,-63 Z",
    { fill: YEL.fill, light: YEL.light, stroke: YEL.line, sw: 1.7, gap: 2.4 }
  );
  dot(pen, 0, -69, 2.8, 2.8, "#d6343e");
};

/** 仕 / 士 — bee guard with a spear. */
const bee: Body = (pen, p) => {
  // wings (pale blue pencil, so they read on the white cut-out border)
  for (const s of [-1, 1])
    blob(pen, E(s * 20, -58, 13, 9), {
      fill: "#8fb6e0",
      light: "#e4f0fb",
      stroke: "#5f7396",
      sw: 1.4,
      rough: 0.7,
      gap: 3.6,
      fw: 0.8,
    });
  line(
    pen,
    [
      [23, 1],
      [26, -72],
    ],
    { stroke: WOOD.fill, sw: 2.6 }
  );
  blob(pen, "M26,-70 L21.5,-77 L26.5,-88 L31,-76 Z", {
    fill: STEEL.fill,
    light: STEEL.light,
    stroke: STEEL.line,
    sw: 1.4,
    gap: 2.2,
  });
  const body = E(0, -32, 20.5, 28.5);
  blob(pen, body, { fill: YEL.fill, light: YEL.light });
  clipped(pen, body, () => {
    for (const y of [-30, -16])
      blob(
        pen,
        `M-24,${y - 4} Q0,${y} 24,${y - 4} L24,${y + 3.5} Q0,${y + 7.5} -24,${y + 3.5} Z`,
        { fill: p.dark, light: p.main, gap: 2.2 }
      );
  });
  blob(pen, body, { stroke: p.line, sw: 2.1 });
  // antennae
  for (const s of [-1, 1]) {
    blob(pen, `M${s * 5},-59 Q${s * 8},-71 ${s * 13},-73`, {
      stroke: p.line,
      sw: 1.7,
    });
    dot(pen, s * 13.5, -73.5, 2.7, 2.7, p.dark, 1, true);
  }
  // arm holding the spear
  blob(pen, "M18,-28 Q24,-30 24,-36", { stroke: p.line, sw: 1.8 });
  face(pen, 0, -44, 0.95);
};

/** 相 / 象 — little elephant with a sprout. */
const elephant: Body = (pen, p) => {
  for (const x of [-12, 12])
    blob(pen, `M${x - 6},-10 L${x - 6},0 L${x + 6},0 L${x + 6},-10 Z`, {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 1.6,
      gap: 2.4,
    });
  for (const s of [-1, 1])
    blob(pen, E(s * 25, -38, 12.5, 16.5), {
      fill: p.dark,
      light: p.main,
      stroke: p.line,
      sw: 1.8,
      gap: 2.6,
    });
  for (const s of [-1, 1]) dot(pen, s * 26, -38, 6.3, 9.5, "#f6a6a6", 0.55);
  blob(
    pen,
    "M-23,-6 C-28,-30 -22,-54 0,-55 C22,-54 28,-30 23,-6 Q0,0 -23,-6 Z",
    {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 2.1,
    }
  );
  // trunk
  blob(
    pen,
    "M-5,-36 C-8,-22 -5,-13 5,-11 C11,-10 13,-16 8,-17 C4,-18 3,-23 5,-36 Z",
    { fill: p.main, light: p.light, stroke: p.line, sw: 1.7, gap: 2.4 }
  );
  // tusks
  for (const s of [-1, 1])
    plain(pen, `M${s * 8},-30 Q${s * 11.5},-24 ${s * 9},-19.5`, "#b8a88e", 2.8);
  // sprout
  blob(pen, "M0,-55 C-2,-63 4,-67 6,-62.5 C10,-67 15,-60.5 8,-57", {
    fill: LEAF.fill,
    light: LEAF.light,
    stroke: LEAF.line,
    sw: 1.4,
    gap: 2,
  });
  face(pen, 0, -41, 0.95);
};

const BODIES: Record<PieceType, Body> = {
  K: owl,
  A: bee,
  B: elephant,
  N: horse,
  R: cart,
  C: cannon,
  P: mushroom,
};

/** What each character is called (cards, tiles, alt text). */
export const FOREST_NAMES: Record<PieceType, string> = {
  K: "猫头鹰王",
  A: "蜜蜂卫士",
  B: "小象",
  N: "小马",
  R: "小木车",
  C: "小火炮",
  P: "蘑菇兵",
};

// ---------------------------------------------------------------- canvases

/** Drawing box in mockup units (every character fits, border included). */
const BOX = { x0: -50, x1: 52, y0: -96, y1: 8 };
/** Canvas pixels per mockup unit (≈ 620 px tall canvases). */
const PX = 6;
/** White cut-out border and ink outline, in mockup units. */
const BORDER = 3.2;
const OUTLINE = 1.1;
/**
 * Placement on the 0..1 drawing canvas (y up) — the space stickers and wire
 * strokes use: 1 canvas = 100 units, feet on y = FEET. With the 3D standee's
 * k = 1.2 the owl stands ≈ 1.05 tall, like a wire figure.
 */
const UNIT = 1 / 100;
const FEET = 0.08;

const PAPER_WHITE = "#fffdf8";
const PAPER_BACK = "#efe6d2";
const PAPER_EDGE = "#cdbd9c";
const CUT_INK = "#2b2420";

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

const seedOf = (type: PieceType, side: Side) =>
  (type.charCodeAt(0) * 131 + (side === "r" ? 7 : 911)) % 2_000_000;

/** Draw a character in "art" or "sil" mode onto a fresh box canvas. */
function render(
  type: PieceType,
  side: Side,
  mode: "art" | "sil",
  grow = 0,
  color = "#000",
  /** CPU-backed canvas: it gets scanned with getImageData. */
  readback = false
) {
  const c = canvas((BOX.x1 - BOX.x0) * PX, (BOX.y1 - BOX.y0) * PX);
  const ctx = c.getContext("2d", { willReadFrequently: readback })!;
  ctx.setTransform(PX, 0, 0, PX, -BOX.x0 * PX, -BOX.y0 * PX);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  const pen: Pen = {
    ctx,
    rc: rough.canvas(c),
    mode,
    grow,
    seed: seedOf(type, side),
  };
  BODIES[type](pen, PAL[side]);
  return c;
}

/** Bounding box of the opaque pixels (px). */
function opaqueBox(c: HTMLCanvasElement) {
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  let minX = c.width;
  let minY = c.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++)
      if (data[(y * c.width + x) * 4 + 3]! > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
  return maxX < 0
    ? { x: 0, y: 0, w: c.width, h: c.height }
    : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function crop(src: HTMLCanvasElement, b: ReturnType<typeof opaqueBox>) {
  const c = canvas(b.w, b.h);
  c.getContext("2d")!.drawImage(src, -b.x, -b.y);
  return c;
}

function tinted(src: HTMLCanvasElement, color: string) {
  const c = canvas(src.width, src.height);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

export interface ForestCutout extends PaperCutout {
  /** The character alone (no cut-out border), same frame as `front`. */
  art: HTMLCanvasElement;
}

const cache = new Map<string, ForestCutout>();

/**
 * The character as a paper cut-out: `front` (art + white border + ink
 * outline), `back` (mirrored plain paper), `edge` (card-edge silhouette) and
 * `region` — where it sits on the 0..1 drawing canvas (y up). Cached per
 * type + side; browser only.
 */
export function forestCutout(type: PieceType, side: Side): ForestCutout {
  const key = type + side;
  const hit = cache.get(key);
  if (hit) return hit;
  const outer = render(
    type,
    side,
    "sil",
    2 * (BORDER + OUTLINE),
    CUT_INK,
    true
  );
  const inner = render(type, side, "sil", 2 * BORDER, PAPER_WHITE);
  const art = render(type, side, "art");
  const pad = 2;
  const b0 = opaqueBox(outer);
  const b = {
    x: Math.max(0, b0.x - pad),
    y: Math.max(0, b0.y - pad),
    w: Math.min(outer.width, b0.w + 2 * pad),
    h: Math.min(outer.height, b0.h + 2 * pad),
  };
  const o = crop(outer, b);
  const i = crop(inner, b);
  const a = crop(art, b);
  const { width: w, height: h } = o;

  const front = canvas(w, h);
  const fctx = front.getContext("2d")!;
  fctx.drawImage(o, 0, 0);
  fctx.drawImage(i, 0, 0);
  fctx.drawImage(a, 0, 0);

  const back = canvas(w, h);
  const bctx = back.getContext("2d")!;
  bctx.translate(w, 0);
  bctx.scale(-1, 1);
  bctx.drawImage(o, 0, 0);
  bctx.drawImage(tinted(i, PAPER_BACK), 0, 0);
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.globalCompositeOperation = "source-atop";
  bctx.strokeStyle = "rgba(140,120,90,0.14)";
  bctx.lineWidth = 2;
  for (let k = -h; k < w; k += 11) {
    bctx.beginPath();
    bctx.moveTo(k, h);
    bctx.lineTo(k + h, 0);
    bctx.stroke();
  }

  const edge = tinted(o, PAPER_EDGE);

  // box px → mockup units → drawing-canvas coords (y up)
  const ux = (px: number) => BOX.x0 + px / PX;
  const uy = (py: number) => BOX.y0 + py / PX;
  const region = {
    x0: 0.5 + ux(b.x) * UNIT,
    x1: 0.5 + ux(b.x + b.w) * UNIT,
    y0: FEET - uy(b.y + b.h) * UNIT,
    y1: FEET - uy(b.y) * UNIT,
  };
  const out: ForestCutout = { front, back, edge, region, art: a };
  cache.set(key, out);
  return out;
}

const urls = new Map<string, string>();

/** PNG data URL of the character cut-out (2D illustrations). Browser only. */
export function forestCharacterUrl(type: PieceType, side: Side): string {
  const key = type + side;
  let u = urls.get(key);
  if (!u) {
    u = forestCutout(type, side).front.toDataURL("image/png");
    urls.set(key, u);
  }
  return u;
}
