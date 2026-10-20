/** 惊讶 — wow · jump · sweat · no-way · huh. */
import { PAL } from "../sets/kit";
import { bee, horse, mushroom, owl } from "./cast";
import { defineEmotes, swing } from "./kit";
import { bang, burst, CRAYONS, drop, place, question } from "./props";

export default defineEmotes({
  /** 哇 — the owl's eyes go wide as saucers. */
  wow(pen, f) {
    const k = [0.9, 0.94, 0.91][f]!;
    place(pen, 0, 47, k, 0, () => owl(pen, PAL.r, { eyes: "wow" }));
    const r1 = [48, 52, 46][f]!;
    burst(pen, 0, -2, 40, r1, [-2.75, -2.35, -0.79, -0.39], "#2b2430", 2.2);
  },

  /** 吓一跳 — the little horse jumps, all four feet off the ground. */
  jump(pen, f) {
    const up = [0, -7, -3][f]!;
    const kick = [0, 0.15, 0.06][f]!;
    place(pen, -8, 26 + up, 0.86, -0.08 - kick * 0.4, () =>
      horse(pen, PAL.b, {
        mood: "wow",
        legs: [0.75 + kick, 0.5 + kick, -0.8 - kick, -0.55 - kick],
      })
    );
    bang(pen, 34, -34 + up * 0.5, f === 1 ? 30 : 26, CRAYONS.red, 0.18);
  },

  /** 啊这 — the mushroom scratches its head, a big drop of sweat runs down. */
  sweat(pen, f) {
    place(pen, -6, 46, 0.92, 0, () =>
      mushroom(pen, PAL.r, { mood: "worry", arm: "scratch", wave: f })
    );
    drop(pen, -36, -4 + f * 4, 6.5, -0.3);
  },

  /** 不会吧 — the bee claps its hands over its mouth, eyes wide, peeking. */
  "no-way"(pen, f) {
    place(pen, 0, 50, 1.22, swing(f) * 0.03, () =>
      bee(pen, PAL.b, { mood: "gasp", hands: "mouth2", look: swing(f) })
    );
    const r = [36, 39, 37][f]!;
    burst(pen, 0, -26, 33, r + 6, [-2.7, -2.25, -0.89, -0.44], "#2b2430", 2);
  },

  /** 问号 — a big wobbly question mark with two little ones. */
  huh(pen, f) {
    question(pen, 2, f === 1 ? -3 : 0, 80, CRAYONS.blue, 0.1 + swing(f) * 0.06);
    question(
      pen,
      -32,
      -18,
      f === 2 ? 32 : 28,
      CRAYONS.red,
      -0.3 - swing(f) * 0.1
    );
    question(pen, 34, 22, f === 1 ? 28 : 24, CRAYONS.yellow, 0.35);
  },
});
