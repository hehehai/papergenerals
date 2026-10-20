/**
 * The emotes' short sounds (贴图音效, docs/方案-观战.md §4): synthesized
 * with Web Audio from the same primitives as the piece voices (synth.ts) —
 * no files, nothing to license. Loaded with the first emote sound
 * (engine.ts `emote`). Each is under ~0.8 s and soft.
 */
import type { EmoteSound } from "../emotes/motion";
import { noise, tok, tone, type Voice } from "./synth";

/** A hand clap: a sharp band of noise. */
const clap1 = (v: Voice, at: number, g = 0.55) => {
  noise(v, { at, dur: 0.05, gain: g, f: 1400, q: 0.9, attack: 0.001 });
  noise(v, { at: at + 0.008, dur: 0.07, gain: g * 0.6, f: 2600, q: 1.4 });
};

/** A bell: a few inharmonic partials ringing out. */
const bell = (v: Voice, at: number, f: number, g = 0.22, dur = 0.7) => {
  tone(v, { f, at, dur, gain: g, attack: 0.003 });
  tone(v, { f: f * 2.76, at, dur: dur * 0.5, gain: g * 0.35, attack: 0.003 });
  tone(v, { f: f * 5.4, at, dur: dur * 0.25, gain: g * 0.15, attack: 0.002 });
};

const pluck = (v: Voice, at: number, f: number, g = 0.2) =>
  tone(v, {
    type: "triangle",
    f,
    at,
    dur: 0.18,
    gain: g,
    attack: 0.004,
    lp: 3000,
  });

export const EMOTE_SOUNDS: Record<EmoteSound, (v: Voice) => void> = {
  clap(v) {
    [0, 0.13, 0.25, 0.36].forEach((at, i) => clap1(v, at, 0.55 - i * 0.06));
  },
  ding(v) {
    bell(v, 0, 1320);
    bell(v, 0.09, 1760, 0.14, 0.5);
  },
  fanfare(v) {
    [523, 659, 784].forEach((f, i) => pluck(v, i * 0.09, f, 0.18));
    tone(v, {
      type: "triangle",
      f: 1047,
      at: 0.27,
      dur: 0.45,
      gain: 0.2,
      vib: [6, 0.01],
      lp: 3500,
    });
  },
  boing(v) {
    tone(v, {
      f: 180,
      to: 520,
      glide: 0.08,
      end: 300,
      at: 0,
      dur: 0.45,
      gain: 0.3,
      vib: [14, 0.08],
    });
  },
  bounce(v) {
    [660, 880, 1100].forEach((f, i) =>
      tone(v, {
        type: "square",
        f: f * 0.8,
        to: f,
        glide: 0.04,
        at: i * 0.1,
        dur: 0.08,
        gain: 0.176,
        lp: 2400,
      })
    );
  },
  thud(v) {
    tone(v, { f: 120, to: 50, glide: 0.15, dur: 0.25, gain: 0.4, lp: 300 });
    noise(v, { dur: 0.06, gain: 0.15, f: 300, q: 0.7 });
  },
  ooh(v) {
    tone(v, {
      type: "triangle",
      f: 330,
      to: 620,
      glide: 0.18,
      end: 520,
      dur: 0.5,
      gain: 0.22,
      attack: 0.04,
      lp: 1400,
      vib: [6, 0.02],
    });
  },
  drip(v) {
    tone(v, { f: 1400, to: 600, glide: 0.06, dur: 0.1, gain: 0.25 });
    tone(v, { f: 900, to: 400, glide: 0.08, at: 0.16, dur: 0.12, gain: 0.12 });
  },
  gasp(v) {
    noise(v, { dur: 0.22, gain: 0.45, f: 1800, q: 0.8, attack: 0.03 });
    tone(v, {
      type: "triangle",
      f: 700,
      to: 1000,
      glide: 0.1,
      dur: 0.18,
      gain: 0.18,
      lp: 2000,
    });
  },
  huh(v) {
    tone(v, {
      type: "triangle",
      f: 300,
      to: 560,
      glide: 0.25,
      dur: 0.32,
      gain: 0.24,
      attack: 0.03,
      lp: 1500,
    });
  },
  crunch(v) {
    for (let i = 0; i < 5; i++)
      noise(v, {
        at: i * 0.045 + (i % 2) * 0.01,
        dur: 0.035,
        gain: 0.84 - i * 0.04,
        f: 1800 + (i % 3) * 700,
        q: 2,
      });
  },
  pop(v) {
    [0, 0.12, 0.2].forEach((at, i) =>
      tone(v, {
        f: 500 + i * 150,
        to: 1500 + i * 200,
        glide: 0.03,
        at,
        dur: 0.06,
        gain: 0.252,
      })
    );
  },
  sip(v) {
    noise(v, { dur: 0.35, gain: 0.36, f: 2400, q: 3, attack: 0.08 });
    tone(v, { f: 500, to: 900, glide: 0.3, dur: 0.35, gain: 0.12 });
  },
  giggle(v) {
    [0, 0.09, 0.18, 0.27].forEach((at, i) =>
      tone(v, {
        type: "triangle",
        f: 900 - i * 40,
        to: 760 - i * 40,
        glide: 0.05,
        at,
        dur: 0.07,
        gain: 0.24,
        lp: 2600,
      })
    );
  },
  checkmate(v) {
    pluck(v, 0, 880, 0.22);
    pluck(v, 0.12, 1175, 0.24);
  },
  boom(v) {
    tone(v, { f: 110, to: 40, glide: 0.35, dur: 0.5, gain: 0.27, lp: 260 });
    noise(v, { dur: 0.45, gain: 0.21, f: 420, q: 0.5, attack: 0.002 });
    noise(v, { at: 0.02, dur: 0.12, gain: 0.12, f: 1600, q: 0.7 });
  },
  whoosh(v) {
    noise(v, { dur: 0.32, gain: 0.65, f: 900, q: 1.5, attack: 0.12 });
    noise(v, {
      at: 0.08,
      dur: 0.24,
      gain: 0.468,
      f: 1700,
      q: 1.8,
      attack: 0.08,
    });
  },
  chime(v) {
    bell(v, 0, 1046, 0.16, 0.6);
    bell(v, 0.12, 1568, 0.14, 0.6);
  },
  ticktock(v) {
    [0, 0.18, 0.36, 0.54].forEach((at, i) =>
      tok(v, at, i % 2 ? 900 : 1200, 0.16)
    );
  },
  sob(v) {
    [0, 0.3].forEach((at, i) =>
      tone(v, {
        type: "sawtooth",
        f: 520 - i * 40,
        to: 380 - i * 40,
        glide: 0.22,
        at,
        dur: 0.26,
        gain: 0.192,
        attack: 0.03,
        lp: 1100,
        vib: [9, 0.03],
      })
    );
  },
  grumble(v) {
    tone(v, {
      type: "sawtooth",
      f: 140,
      to: 110,
      glide: 0.3,
      dur: 0.38,
      gain: 0.18,
      attack: 0.03,
      lp: 700,
      vib: [17, 0.05],
    });
    noise(v, { at: 0.02, dur: 0.18, gain: 0.08, f: 400, q: 1 });
  },
  heartbeat(v) {
    for (const at of [0, 0.16, 0.6, 0.76])
      tone(v, {
        f: 85,
        to: 55,
        glide: 0.08,
        at,
        dur: 0.12,
        gain: at % 0.6 === 0 ? 0.4 : 0.28,
        lp: 220,
      });
  },
  snore(v) {
    noise(v, { dur: 0.55, gain: 0.468, f: 350, q: 2.2, attack: 0.2 });
    tone(v, {
      type: "sawtooth",
      f: 70,
      to: 60,
      glide: 0.5,
      dur: 0.55,
      gain: 0.156,
      attack: 0.2,
      lp: 400,
    });
  },
};
