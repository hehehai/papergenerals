/** 心情 — nervous · cry · angry · love · sleepy. */
import { blob, dot, E, INK, PAL, plain, taper, YEL } from "../sets/kit";
import {
  cart,
  elephantAsleep,
  featherEye,
  mug,
  acorn,
  peacockBody,
} from "./cast";
import { defineEmotes, swing } from "./kit";
import { arcPath, CRAYONS, drop, heart, heartPath, place, zed } from "./props";

const BELL = { fill: "#e8643a", light: "#fcd2b2", line: "#8f3a20" };

export default defineEmotes({
  /** 好紧张 — an alarm clock shaking, its hands almost at 12. */
  nervous(pen, f) {
    // shake marks
    for (const s of [-1, 1]) {
      for (const r of [38, 45])
        blob(
          pen,
          arcPath(
            0,
            6,
            r,
            s > 0 ? -0.45 : Math.PI + 0.45,
            s > 0 ? 0.45 : Math.PI - 0.45
          ),
          { stroke: "#8a7f72", sw: 1.8, rough: 0.5 }
        );
    }
    place(pen, swing(f) * 1.5, 4, 1, -0.08 + swing(f) * 0.07, () => {
      // legs
      for (const s of [-1, 1])
        blob(
          pen,
          taper(
            [
              [s * 15, 22],
              [s * 22, 34],
            ],
            5,
            4
          ),
          {
            fill: BELL.fill,
            light: BELL.light,
            stroke: BELL.line,
            sw: 1.5,
            gap: 2,
          }
        );
      // bells + hammer
      for (const s of [-1, 1])
        blob(
          pen,
          `M${s * 8},-24 A14,14 0 0 1 ${s * 30},-14 Q${s * 18},-14 ${s * 8},-24 Z`,
          {
            fill: YEL.fill,
            light: YEL.light,
            stroke: YEL.line,
            sw: 1.6,
            gap: 2,
          }
        );
      blob(pen, "M-2,-30 L2,-30 L2,-26 L-2,-26 Z", {
        fill: INK,
        light: "#6c6876",
        stroke: INK,
        sw: 1.2,
      });
      dot(pen, 0, -32, 3, 2.4, INK, 1, true);
      // body
      blob(pen, E(0, 2, 28, 28), {
        fill: BELL.fill,
        light: BELL.light,
        stroke: BELL.line,
        sw: 2.1,
        gap: 2.6,
      });
      blob(pen, E(0, 2, 22, 22), {
        light: "#fffdf7",
        stroke: BELL.line,
        sw: 1.5,
        rough: 0.6,
      });
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const r0 = i % 3 ? 18.5 : 16.5;
        plain(
          pen,
          `M${Math.cos(a) * r0},${2 + Math.sin(a) * r0} L${Math.cos(a) * 20.5},${2 + Math.sin(a) * 20.5}`,
          INK,
          i % 3 ? 1 : 1.8
        );
      }
      // hands: 11:58
      // hands creeping to 12
      plain(pen, "M0,2 L-1.2,-11", INK, 2.6);
      const m = [-3.4, -2.4, -1.4][f]!;
      plain(pen, `M0,2 L${m},-15.5`, INK, 1.6);
      dot(pen, 0, 2, 2, 2, BELL.line);
      mug(pen, 0, 11, 0.5, "tense");
    });
    drop(pen, 30, -24 + f * 3, 5, 0.35);
  },

  /** 哭哭 — the acorn soldier cries two little waterfalls. */
  cry(pen, f) {
    blob(pen, E(0, 44, [36, 39, 42][f]!, 5.5), {
      fill: "#7fc0ec",
      light: "#e3f3fd",
      stroke: "#3f7fb0",
      sw: 1.4,
      gap: 3,
    });
    place(pen, 0, 42, 0.9, 0, () => {
      acorn(pen, PAL.b, { mood: "cry", arm: "down" });
      for (const s of [-1, 1])
        blob(
          pen,
          taper(
            [
              [s * 7, -25],
              [s * (16 + f), -23 - f * 0.6],
              [s * (21 + f), -17],
              [s * (22 + swing(f)), -11],
              [s * (25 - swing(f)), -2],
              [s * 26, 2],
            ],
            3.6 + f * 0.4,
            8 + f
          ),
          {
            fill: "#7fc0ec",
            light: "#e3f3fd",
            stroke: "#3f7fb0",
            sw: 1.3,
            gap: 2.2,
          }
        );
    });
  },

  /** 生气 — the little cart fumes: a puff of steam over its head. */
  angry(pen, f) {
    // steam puff, swelling
    const k = [1, 1.1, 1.04][f]!;
    place(pen, 0, -26 * (1 - k), k, 0, () =>
      blob(
        pen,
        "M-22,-26 q-6,-10 4,-14 q2,-11 13,-8 q8,-8 16,0 q11,-3 12,8 q9,4 2,13 q-2,8 -12,6 q-7,6 -15,1 q-10,4 -14,-3 q-9,0 -6,-3 Z",
        { light: "#ffffff", stroke: "#8f8898", sw: 1.6, rough: 0.7 }
      )
    );
    for (const x of [-12, 12])
      blob(pen, `M${x},-18 q${x > 0 ? 4 : -4},4 0,8`, {
        stroke: "#8f8898",
        sw: 1.6,
      });
    place(pen, swing(f) * 1.8, 46, 0.88, swing(f) * 0.03, () =>
      cart(pen, PAL.r, "angry", false)
    );
    // anger mark
    for (const [a, b] of [
      [-0.6, 0],
      [Math.PI / 2 - 0.6, Math.PI / 2],
      [Math.PI - 0.6, Math.PI],
      [-Math.PI / 2 - 0.6, -Math.PI / 2],
    ] as const) {
      const cx = 36;
      const cy = -8 - (f === 1 ? 2 : 0);
      const p = (t: number, r: number) =>
        `${(cx + Math.cos(t) * r).toFixed(2)},${(cy + Math.sin(t) * r).toFixed(2)}`;
      blob(pen, `M${p(a + 0.15, 9)} Q${p((a + b) / 2, 3)} ${p(b + 0.45, 9)}`, {
        stroke: "#d6343e",
        sw: 2.4,
        rough: 0.4,
      });
    }
  },

  /** 比心 — the peacock queen frames a heart with her tail feathers. */
  love(pen, f) {
    // the heart beats
    const k = [0.9, 0.95, 0.91][f]!;
    place(pen, 0, 44, k, 0, () => {
      const d = heartPath(0, -38, 92);
      blob(pen, d, {
        fill: "#f08c9c",
        light: "#fde0e5",
        stroke: "#a83a52",
        sw: 2,
        gap: 4,
        fw: 0.8,
      });
      for (const [x, y] of [
        [-36, -44],
        [-28, -60],
        [-12, -64],
        [12, -64],
        [28, -60],
        [36, -44],
        [-30, -26],
        [30, -26],
        [-18, -12],
        [18, -12],
      ] as const)
        featherEye(pen, x, y, 0.9, PAL.b);
      peacockBody(pen, PAL.b, "joy");
    });
    heart(pen, -40, -32 - f * 3, [9, 10, 8][f]!, CRAYONS.red);
    heart(pen, 40, -38 - f * 2, [7, 8.5, 7.5][f]!, CRAYONS.red);
  },

  /** 困了 — the elephant naps on its tummy, Zzz floating up. */
  sleepy(pen, f) {
    // breathing; the Zs float up
    place(pen, -4, 40, [1.05, 1.07, 1.06][f]!, 0, () =>
      elephantAsleep(pen, PAL.b)
    );
    const up = f * 4;
    zed(pen, -8 + f, -16 - up, 10, CRAYONS.blue, -0.1);
    zed(pen, 6 + f, -28 - up, 13, CRAYONS.blue, 0.05);
    zed(pen, 24 + f, -40 - up, 16, CRAYONS.blue, 0.15 + f * 0.04);
  },
});
