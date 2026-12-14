/** The mechanical cast: cart, cannon and robot. */
import {
  blob,
  dot,
  E,
  group,
  line,
  type Pal,
  type Pen,
  plain,
  WOOD,
  YEL,
} from "../sets/kit";
import { mug, type Mood } from "./faces";

// ---------------------------------------------------------------- cart

/** 车 — the little cart with a flag. */
export function cart(pen: Pen, p: Pal, mood: Mood = "happy", flag = true) {
  if (flag) {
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
  }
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
  mug(pen, 0, -34, 1, mood);
}

// ---------------------------------------------------------------- cannon

/** 炮 — the little cannon (no smoke: the caller adds the bang). */
export function cannon(pen: Pen, p: Pal, mood: Mood = "happy") {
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
    mug(pen, -4, -1.5, 0.88, mood);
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
}

// ---------------------------------------------------------------- robot

const ROBOT = { fill: "#9aa0aa", light: "#e3e7ee", line: "#555a66" };

/** The little robot of the avatars, full body (arms drawn by the caller). */
export function robot(pen: Pen, mood: Mood = "happy") {
  const f = ROBOT;
  const metal = { fill: f.fill, light: f.light, stroke: f.line, sw: 1.9 };
  // legs
  for (const x of [-9, 9])
    blob(pen, `M${x - 4},-14 L${x - 4},0 L${x + 4},0 L${x + 4},-14 Z`, {
      ...metal,
      sw: 1.5,
      gap: 2.2,
    });
  // body + chest panel
  blob(
    pen,
    "M-17,-12 L-17,-34 Q-17,-38 -13,-38 L13,-38 Q17,-38 17,-34 L17,-12 Q17,-9 13,-9 L-13,-9 Q-17,-9 -17,-12 Z",
    metal
  );
  blob(pen, "M-8,-31 L8,-31 L8,-19 L-8,-19 Z", {
    light: "#fff6dc",
    stroke: f.line,
    sw: 1.1,
  });
  dot(pen, -4, -25, 1.9, 1.9, "#e8643a");
  dot(pen, 0.5, -25, 1.9, 1.9, YEL.fill);
  dot(pen, 5, -25, 1.9, 1.9, "#5aa05a");
  // antenna
  line(
    pen,
    [
      [0, -66],
      [0, -74],
    ],
    { stroke: f.line, sw: 1.8 }
  );
  dot(pen, 0, -76, 3.3, 3.3, "#e8643a", 1, true);
  // ear bolts
  for (const s of [-1, 1])
    blob(pen, `M${s * 18},-56 L${s * 22},-56 L${s * 22},-46 L${s * 18},-46 Z`, {
      ...metal,
      fill: f.line,
      sw: 1.3,
      gap: 1.8,
    });
  // head + face screen
  blob(
    pen,
    "M-15,-66 L15,-66 Q19,-66 19,-62 L19,-42 Q19,-38 15,-38 L-15,-38 Q-19,-38 -19,-42 L-19,-62 Q-19,-66 -15,-66 Z",
    metal
  );
  blob(
    pen,
    "M-12,-61 L12,-61 Q15,-61 15,-58 L15,-46 Q15,-43 12,-43 L-12,-43 Q-15,-43 -15,-46 L-15,-58 Q-15,-61 -12,-61 Z",
    { light: "#fffaf0", stroke: f.line, sw: 1.2 }
  );
  mug(pen, 0, -54, 0.62, mood);
}

export const ROBOT_METAL = ROBOT;
