/**
 * The avatar expressions (表情): eyes, mouth (or beak) and blush, drawn at a
 * character's face spot (./bases.ts) with the set kit's pen.
 */
import type { AvatarExpr } from "@papergenerals/game";
import { BLUSH, blob, blobFill, dot, INK, type Pen, plain } from "../sets/kit";
import type { FaceSpot } from "./bases";

const MOUTH_RED = "#c2414b";
const TONGUE = "#f28a96";

function blush(pen: Pen, f: FaceSpot, alpha = 0.6) {
  for (const sx of [-1, 1])
    dot(pen, f.x + sx * f.blushDx, f.blushY, 4 * f.s, 2.5 * f.s, BLUSH, alpha);
}

/** Round open eye with a highlight (dark eyes, or light eyes with a pupil). */
function eye(pen: Pen, f: FaceSpot, cx: number, k = 1) {
  const s = f.s * k;
  if (f.eyeInk) {
    dot(pen, cx, f.y, 3.4 * s, 3.9 * s, f.eyeInk);
    dot(pen, cx + 0.5 * s, f.y + 0.4 * s, 2 * s, 2.5 * s, INK);
    dot(pen, cx + 1.2 * s, f.y - 0.6 * s, 0.85 * s, 0.85 * s, "#fff");
    return;
  }
  dot(pen, cx, f.y, 2.9 * s, 3.5 * s, INK);
  dot(pen, cx + 1 * s, f.y - 1.4 * s, 1.15 * s, 1.15 * s, "#fff");
}

/** Closed happy eye: ^ */
function happyEye(pen: Pen, f: FaceSpot, cx: number) {
  const s = f.s;
  plain(
    pen,
    `M${cx - 3.3 * s},${f.y + 1.2 * s} Q${cx},${f.y - 4 * s} ${cx + 3.3 * s},${f.y + 1.2 * s}`,
    f.eyeInk ?? INK,
    1.9 * s
  );
}

/** Closed sleepy eye: ‿ with two lashes. */
function sleepyEye(pen: Pen, f: FaceSpot, cx: number) {
  const s = f.s;
  const ink = f.eyeInk ?? INK;
  plain(
    pen,
    `M${cx - 3.4 * s},${f.y} Q${cx},${f.y + 3 * s} ${cx + 3.4 * s},${f.y}`,
    ink,
    1.7 * s
  );
  const o = cx < f.x ? -1 : 1;
  plain(
    pen,
    `M${cx + o * 2.6 * s},${f.y + 1.6 * s} L${cx + o * 3.8 * s},${f.y + 3.2 * s}`,
    ink,
    1.1 * s
  );
}

function closedBeak(pen: Pen, f: FaceSpot) {
  const { x, mouthY: y } = f;
  blob(
    pen,
    `M${x - 3.6},${y - 1.6} Q${x},${y - 2.8} ${x + 3.6},${y - 1.6} L${x},${y + 3.6} Z`,
    {
      fill: f.beak,
      light: f.beak,
      stroke: "#8a4a14",
      sw: 1.1,
      gap: 1.6,
    }
  );
}

function openBeak(pen: Pen, f: FaceSpot, wide = 1) {
  const { x, mouthY: y } = f;
  blobFill(
    pen,
    `M${x - 3.4 * wide},${y} L${x + 3.4 * wide},${y} L${x},${y + 5.5} Z`,
    MOUTH_RED
  );
  blob(
    pen,
    `M${x - 4 * wide},${y - 2.2} Q${x},${y - 3.4} ${x + 4 * wide},${y - 2.2} L${x},${y + 0.6} Z`,
    {
      fill: f.beak,
      light: f.beak,
      stroke: "#8a4a14",
      sw: 1.1,
      gap: 1.6,
    }
  );
  blob(
    pen,
    `M${x - 3 * wide},${y + 1.6} L${x + 3 * wide},${y + 1.6} L${x},${y + 6} Z`,
    {
      fill: f.beak,
      light: f.beak,
      stroke: "#8a4a14",
      sw: 1.1,
      gap: 1.6,
    }
  );
}

function smileMouth(pen: Pen, f: FaceSpot, w = 3.8) {
  const { x, mouthY: y } = f;
  plain(pen, `M${x - w},${y} Q${x},${y + w * 1.05} ${x + w},${y}`, INK, 1.6);
}

function laughMouth(pen: Pen, f: FaceSpot) {
  const { x, mouthY: y } = f;
  const d = `M${x - 5.2},${y - 0.4} Q${x},${y + 0.8} ${x + 5.2},${y - 0.4} Q${x + 4.6},${y + 8.4} ${x},${y + 8.6} Q${x - 4.6},${y + 8.4} ${x - 5.2},${y - 0.4} Z`;
  blobFill(pen, d, MOUTH_RED);
  if (pen.mode === "art") {
    pen.ctx.save();
    pen.ctx.clip(new Path2D(d));
    blobFill(
      pen,
      `M${x - 4},${y + 9} Q${x},${y + 3.6} ${x + 4},${y + 9} Z`,
      TONGUE
    );
    pen.ctx.restore();
  }
  plain(pen, d, INK, 1.3);
}

const DRAW: Record<AvatarExpr, (pen: Pen, f: FaceSpot) => void> = {
  smile(pen, f) {
    blush(pen, f);
    eye(pen, f, f.x - f.eyeDx);
    eye(pen, f, f.x + f.eyeDx);
    if (f.beak) closedBeak(pen, f);
    else smileMouth(pen, f);
  },
  laugh(pen, f) {
    blush(pen, f, 0.75);
    happyEye(pen, f, f.x - f.eyeDx);
    happyEye(pen, f, f.x + f.eyeDx);
    if (f.beak) openBeak(pen, f, 1.15);
    else laughMouth(pen, f);
  },
  wink(pen, f) {
    blush(pen, f);
    eye(pen, f, f.x - f.eyeDx);
    happyEye(pen, f, f.x + f.eyeDx);
    if (f.beak) closedBeak(pen, f);
    else {
      const { x, mouthY: y } = f;
      // tongue poking out on one side
      blob(
        pen,
        `M${x - 0.6},${y + 3} Q${x - 0.2},${y + 6.6} ${x + 2},${y + 6.4} Q${x + 4},${y + 6} ${x + 3.6},${y + 2.4} Z`,
        {
          light: "#f9a8b4",
          stroke: "#b8505e",
          sw: 0.8,
        }
      );
      smileMouth(pen, f, 4.2);
    }
  },
  wow(pen, f) {
    blush(pen, f, 0.5);
    for (const sx of [-1, 1]) {
      const cx = f.x + sx * f.eyeDx;
      eye(pen, f, cx, 1.25);
      dot(pen, cx - 1.1 * f.s, f.y + 1.6 * f.s, 0.6 * f.s, 0.6 * f.s, "#fff");
      plain(
        pen,
        `M${cx - 3 * f.s},${f.y - 7.4 * f.s} Q${cx},${f.y - 9.6 * f.s} ${cx + 3 * f.s},${f.y - 7.8 * f.s}`,
        f.eyeInk ?? INK,
        1.3
      );
    }
    if (f.beak) openBeak(pen, f, 0.8);
    else {
      const { x, mouthY: y } = f;
      blobFill(
        pen,
        `M${x - 2.6},${y + 2.6} A2.6,3.2 0 1 0 ${x + 2.6},${y + 2.6} A2.6,3.2 0 1 0 ${x - 2.6},${y + 2.6} Z`,
        MOUTH_RED
      );
      plain(
        pen,
        `M${x - 2.6},${y + 2.6} A2.6,3.2 0 1 0 ${x + 2.6},${y + 2.6} A2.6,3.2 0 1 0 ${x - 2.6},${y + 2.6} Z`,
        INK,
        1.2
      );
    }
  },
  sleepy(pen, f) {
    blush(pen, f, 0.45);
    sleepyEye(pen, f, f.x - f.eyeDx);
    sleepyEye(pen, f, f.x + f.eyeDx);
    if (f.beak) closedBeak(pen, f);
    else {
      const { x, mouthY: y } = f;
      blobFill(
        pen,
        `M${x - 1.8},${y + 2} A1.8,2.2 0 1 0 ${x + 1.8},${y + 2} A1.8,2.2 0 1 0 ${x - 1.8},${y + 2} Z`,
        MOUTH_RED
      );
      plain(
        pen,
        `M${x - 1.8},${y + 2} A1.8,2.2 0 1 0 ${x + 1.8},${y + 2} A1.8,2.2 0 1 0 ${x - 1.8},${y + 2} Z`,
        INK,
        1.1
      );
    }
    // a little "z"
    const [zx, zy] = f.zzz ?? [f.x + f.eyeDx + 9, f.y - 12];
    plain(
      pen,
      `M${zx},${zy} L${zx + 4},${zy} L${zx},${zy + 4} L${zx + 4},${zy + 4}`,
      "#4d62c4",
      1.3
    );
    plain(
      pen,
      `M${zx + 6},${zy - 6} L${zx + 8.5},${zy - 6} L${zx + 6},${zy - 3.5} L${zx + 8.5},${zy - 3.5}`,
      "#4d62c4",
      1
    );
  },
  cool(pen, f) {
    blush(pen, f, 0.45);
    const { x, y } = f;
    const w = Math.max(5.4, f.eyeDx * 0.62) * f.s;
    const h = 4.4 * f.s;
    for (const sx of [-1, 1]) {
      const cx = x + sx * f.eyeDx;
      const d = `M${cx - w},${y - h} L${cx + w},${y - h} Q${cx + w},${y + h * 1.3} ${cx},${y + h * 1.3} Q${cx - w},${y + h * 1.3} ${cx - w},${y - h} Z`;
      blobFill(pen, d, "#26222c");
      plain(pen, d, INK, 1.3);
      plain(
        pen,
        `M${cx - w * 0.55},${y - h * 0.45} L${cx - w * 0.1},${y + h * 0.35}`,
        "#ffffff",
        1.3
      );
    }
    plain(
      pen,
      `M${x - f.eyeDx + w},${y - h * 0.7} Q${x},${y - h * 1.3} ${x + f.eyeDx - w},${y - h * 0.7}`,
      INK,
      1.5
    );
    plain(
      pen,
      `M${x - f.eyeDx - w},${y - h * 0.8} L${x - f.eyeDx - w - 4},${y - h * 0.4} M${x + f.eyeDx + w},${y - h * 0.8} L${x + f.eyeDx + w + 4},${y - h * 0.4}`,
      INK,
      1.3
    );
    if (f.beak) closedBeak(pen, f);
    else {
      const my = f.mouthY;
      plain(
        pen,
        `M${x - 3.4},${my + 1.4} Q${x + 1},${my + 4} ${x + 4.6},${my - 0.4}`,
        INK,
        1.6
      );
    }
  },
};

export function drawExpression(pen: Pen, expr: AvatarExpr, spot: FaceSpot) {
  DRAW[expr](pen, spot);
}
