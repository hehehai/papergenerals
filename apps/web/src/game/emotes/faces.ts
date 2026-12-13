/** Eyes, mouths and expressions shared by the emote cast. */
import { BLUSH, blobFill, dot, INK, type Pen, plain, WHITE } from "../sets/kit";

const MOUTH_RED = "#c2414b";
const TONGUE = "#f28a96";

export type Mood =
  | "happy"
  | "joy"
  | "wow"
  | "worry"
  | "lol"
  | "cry"
  | "angry"
  | "sleep"
  | "proud"
  | "peek"
  | "hush"
  | "gasp"
  | "tense";

// ---------------------------------------------------------------- faces

function roundEye(pen: Pen, x: number, y: number, s: number) {
  dot(pen, x, y, 3 * s, 3.7 * s, INK);
  dot(pen, x + 1 * s, y - 1.5 * s, 1.15 * s, 1.15 * s, "#fff");
}

/** ^ closed happy eye. */
function arcEye(pen: Pen, x: number, y: number, s: number, up = true) {
  const k = up ? -3.8 : 3.2;
  plain(
    pen,
    `M${x - 3.2 * s},${y + (up ? 1 : -0.6) * s} Q${x},${y + k * s} ${x + 3.2 * s},${y + (up ? 1 : -0.6) * s}`,
    INK,
    1.9 * s
  );
}

/**
 * The cute face of the cast in a mood, centred between the eyes (x, y);
 * `s` scales it (1 ≈ 30 units wide, like sets/kit.ts `face`).
 */
export function mug(
  pen: Pen,
  x: number,
  y: number,
  s = 1,
  mood: Mood = "happy",
  /** Where the pupils look (-1 left … 1 right; "gasp"). */
  look = 0
) {
  const dx = 7.2 * s;
  const blush = (a = 0.6) => {
    for (const bx of [-12.5 * s, 12.5 * s])
      dot(pen, x + bx, y + 5.2 * s, 4 * s, 2.5 * s, BLUSH, a);
  };
  const smile = () =>
    plain(
      pen,
      `M${x - 3.3 * s},${y + 4.2 * s} Q${x},${y + 8 * s} ${x + 3.3 * s},${y + 4.2 * s}`,
      INK,
      1.6 * s
    );
  const openMouth = (w: number, h: number, dy = 4) => {
    blobFill(
      pen,
      `M${x - w * s},${y + dy * s} Q${x},${y + (dy + h * 2) * s} ${x + w * s},${y + dy * s} Z`,
      MOUTH_RED
    );
    dot(pen, x, y + (dy + h * 0.95) * s, w * 0.45 * s, h * 0.32 * s, TONGUE);
  };
  switch (mood) {
    case "happy":
      for (const ex of [-dx, dx]) roundEye(pen, x + ex, y, s);
      blush();
      smile();
      return;
    case "proud":
    case "joy":
      for (const ex of [-dx, dx]) arcEye(pen, x + ex, y, s);
      blush(0.7);
      if (mood === "joy") openMouth(3.4, 3.3);
      else smile();
      return;
    case "hush":
      // giggling behind a hand: ^ ^ eyes, mouth hidden
      for (const ex of [-dx, dx]) arcEye(pen, x + ex, y, s);
      blush(0.75);
      return;
    case "wow":
      for (const ex of [-dx - 0.6 * s, dx + 0.6 * s]) {
        dot(pen, x + ex, y, 4.6 * s, 4.6 * s, WHITE);
        plain(
          pen,
          `M${x + ex + 4.6 * s},${y} A${4.6 * s},${4.6 * s} 0 1 1 ${x + ex - 4.6 * s},${y} A${4.6 * s},${4.6 * s} 0 1 1 ${x + ex + 4.6 * s},${y}`,
          INK,
          1.3 * s
        );
        dot(pen, x + ex, y + 0.3 * s, 1.7 * s, 1.7 * s, INK);
      }
      blush(0.45);
      dot(pen, x, y + 8 * s, 2.4 * s, 3 * s, MOUTH_RED);
      return;
    case "gasp":
      // big wide-open eyes over the hands, brows up
      for (const ex of [-dx - 0.8 * s, dx + 0.8 * s]) {
        const eye = `M${x + ex - 4.6 * s},${y} a${4.6 * s},${5.4 * s} 0 1 0 ${9.2 * s},0 a${4.6 * s},${5.4 * s} 0 1 0 ${-9.2 * s},0`;
        blobFill(pen, eye + " Z", WHITE);
        plain(pen, eye, INK, 1.3 * s);
        dot(pen, x + ex + look * 1.6 * s, y + 0.8 * s, 2.5 * s, 2.9 * s, INK);
        dot(
          pen,
          x + ex + look * 1.6 * s + 0.9 * s,
          y - 0.4 * s,
          0.9 * s,
          0.9 * s,
          "#fff"
        );
      }
      for (const sx of [-1, 1])
        plain(
          pen,
          `M${x + sx * 12 * s},${y - 8.5 * s} Q${x + sx * 8 * s},${y - 11.5 * s} ${x + sx * 4 * s},${y - 9 * s}`,
          INK,
          1.5 * s
        );
      return;
    case "tense":
    case "worry": {
      for (const ex of [-dx, dx]) roundEye(pen, x + ex, y + 0.5 * s, s * 0.85);
      // brows: inner ends up
      for (const sx of [-1, 1])
        plain(
          pen,
          `M${x + sx * 10 * s},${y - 5 * s} L${x + sx * 4.2 * s},${y - 7.6 * s}`,
          INK,
          1.4 * s
        );
      blush(0.45);
      // wobbly mouth
      plain(
        pen,
        `M${x - 4.5 * s},${y + 6.5 * s} q${1.5 * s},${-1.8 * s} ${3 * s},0 q${1.5 * s},${1.8 * s} ${3 * s},0 q${1.5 * s},${-1.8 * s} ${3 * s},0`,
        INK,
        1.4 * s
      );
      return;
    }
    case "lol":
      // > < eyes and a big laugh
      for (const sx of [-1, 1])
        plain(
          pen,
          `M${x + sx * (dx + 3 * s)},${y - 3 * s} L${x + sx * (dx - 2.5 * s)},${y} L${x + sx * (dx + 3 * s)},${y + 3 * s}`,
          INK,
          1.8 * s
        );
      blush(0.8);
      openMouth(5, 4.4, 3.5);
      return;
    case "cry":
      for (const ex of [-dx, dx]) arcEye(pen, x + ex, y + 0.6 * s, s, false);
      blush(0.55);
      blobFill(
        pen,
        `M${x - 4.4 * s},${y + 9 * s} Q${x},${y + 2.6 * s} ${x + 4.4 * s},${y + 9 * s} Q${x},${y + 7.4 * s} ${x - 4.4 * s},${y + 9 * s} Z`,
        MOUTH_RED
      );
      return;
    case "angry":
      for (const ex of [-dx, dx]) roundEye(pen, x + ex, y + 0.8 * s, s * 0.9);
      for (const sx of [-1, 1])
        plain(
          pen,
          `M${x + sx * 11 * s},${y - 7.2 * s} L${x + sx * 3.4 * s},${y - 3.6 * s}`,
          INK,
          2 * s
        );
      blush(0.35);
      plain(
        pen,
        `M${x - 3.6 * s},${y + 7.5 * s} Q${x},${y + 4 * s} ${x + 3.6 * s},${y + 7.5 * s}`,
        INK,
        1.7 * s
      );
      return;
    case "sleep":
      for (const ex of [-dx, dx])
        plain(
          pen,
          `M${x + ex - 3.4 * s},${y} Q${x + ex},${y + 3 * s} ${x + ex + 3.4 * s},${y}`,
          INK,
          1.7 * s
        );
      blush(0.55);
      dot(pen, x + 0.5 * s, y + 6.5 * s, 1.6 * s, 1.3 * s, MOUTH_RED);
      return;
    case "peek":
      // eyes peeking between fingers: just the eyes (hands drawn on top)
      for (const ex of [-dx, dx]) {
        dot(pen, x + ex, y, 2.9 * s, 3.5 * s, INK);
        dot(pen, x + ex + 0.8 * s, y - 1.2 * s, 1 * s, 1 * s, "#fff");
      }
      return;
  }
}
