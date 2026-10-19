/**
 * Synthesized sounds (no files, license-free): the cute piece voices, the
 * "can't do that" boop. Every function schedules a handful of short-lived
 * oscillator / noise nodes on `v.out` starting at `v.t` and works on any
 * BaseAudioContext (so they can be rendered offline for checks).
 */
import type { SetPieceType, Side, SoundPresetId } from "@papergenerals/game";

export interface Voice {
  ctx: BaseAudioContext;
  out: AudioNode;
  /** Start time (ctx seconds). */
  t: number;
  /** Pitch multiplier (black side is a little lower). */
  p: number;
}

/** Longest voice, for scheduling / tests. */
export const MAX_VOICE_SECONDS = 0.6;

// ---------------------------------------------------------------- primitives

interface ToneOpts {
  type?: OscillatorType;
  /** Frequency at start (Hz, before the pitch multiplier). */
  f: number;
  /** Glide target (exponential) reached at `glide` seconds. */
  to?: number;
  glide?: number;
  /** Optional second glide target reached at the end. */
  end?: number;
  at?: number;
  dur: number;
  gain: number;
  attack?: number;
  /** Vibrato: [rate Hz, depth as a fraction of f]. */
  vib?: [number, number];
  /** Low-pass cutoff (Hz) to keep it soft. */
  lp?: number;
}

function tone(v: Voice, o: ToneOpts) {
  const { ctx } = v;
  const t0 = v.t + (o.at ?? 0);
  const t1 = t0 + o.dur;
  const osc = ctx.createOscillator();
  osc.type = o.type ?? "sine";
  const f = o.f * v.p;
  osc.frequency.setValueAtTime(f, t0);
  if (o.to) {
    const tg = t0 + (o.glide ?? o.dur * 0.6);
    osc.frequency.exponentialRampToValueAtTime(o.to * v.p, tg);
    if (o.end) osc.frequency.exponentialRampToValueAtTime(o.end * v.p, t1);
  }
  let lfo: OscillatorNode | null = null;
  if (o.vib) {
    lfo = ctx.createOscillator();
    lfo.frequency.value = o.vib[0];
    const depth = ctx.createGain();
    depth.gain.value = f * o.vib[1];
    lfo.connect(depth).connect(osc.frequency);
  }
  const env = ctx.createGain();
  const a = o.attack ?? 0.008;
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(o.gain, t0 + a);
  env.gain.exponentialRampToValueAtTime(0.0001, t1);
  let node: AudioNode = osc;
  if (o.lp) {
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = o.lp;
    node = node.connect(lp);
  }
  node.connect(env).connect(v.out);
  osc.start(t0);
  osc.stop(t1 + 0.02);
  if (lfo) {
    lfo.start(t0);
    lfo.stop(t1 + 0.02);
  }
}

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();
function noiseBuffer(ctx: BaseAudioContext) {
  let b = noiseBuffers.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
    const d = b.getChannelData(0);
    // Deterministic noise (xorshift): renders are reproducible.
    let x = 2463534242;
    for (let i = 0; i < d.length; i++) {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      d[i] = ((x >>> 0) / 4294967296) * 2 - 1;
    }
    noiseBuffers.set(ctx, b);
  }
  return b;
}

interface NoiseOpts {
  at?: number;
  dur: number;
  gain: number;
  /** Band-pass centre (Hz, scaled by pitch). */
  f: number;
  q?: number;
  attack?: number;
}

function noise(v: Voice, o: NoiseOpts) {
  const { ctx } = v;
  const t0 = v.t + (o.at ?? 0);
  const t1 = t0 + o.dur;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = o.f * v.p;
  bp.Q.value = o.q ?? 1.2;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(o.gain, t0 + (o.attack ?? 0.003));
  env.gain.exponentialRampToValueAtTime(0.0001, t1);
  src.connect(bp).connect(env).connect(v.out);
  src.start(t0, Math.random() * 0.3);
  src.stop(t1 + 0.02);
}

/** A woody "tok" (木鱼 / hoof). */
function tok(v: Voice, at: number, f: number, gain: number) {
  tone(v, { f, at, dur: 0.09, gain, attack: 0.002 });
  tone(v, { f: f * 2.7, at, dur: 0.04, gain: gain * 0.35, attack: 0.002 });
  noise(v, { at, dur: 0.025, gain: gain * 0.25, f: f * 3, q: 2 });
}

// ---------------------------------------------------------------- piece voices

type VoiceFn = (v: Voice, capture: boolean) => void;

/** 帅/将: owl "hoo-hoo". */
const owl: VoiceFn = (v, cap) => {
  const hoo = (at: number, f: number, dur: number) =>
    tone(v, {
      type: "triangle",
      f,
      to: f * 0.88,
      at,
      dur,
      gain: 0.28,
      attack: 0.04,
      lp: 900,
      vib: [5, 0.01],
    });
  hoo(0, 440, 0.2);
  hoo(0.24, 392, 0.26);
  if (cap) hoo(0.42, 494, 0.16);
};

/** 仕/士: bee "bzz". */
const bee: VoiceFn = (v, cap) => {
  const { ctx } = v;
  const t0 = v.t;
  const dur = cap ? 0.5 : 0.36;
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  const f = 210 * v.p;
  osc.frequency.setValueAtTime(f, t0);
  osc.frequency.linearRampToValueAtTime(f * (cap ? 1.5 : 1.12), t0 + dur);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 28;
  const depth = ctx.createGain();
  depth.gain.value = f * 0.06;
  lfo.connect(depth).connect(osc.frequency);
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1100 * v.p;
  bp.Q.value = 1.6;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(0.32, t0 + 0.04);
  env.gain.setValueAtTime(0.32, t0 + dur * 0.6);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  // tremolo: little wing flutter
  const trem = ctx.createGain();
  const tl = ctx.createOscillator();
  tl.frequency.value = 9;
  const td = ctx.createGain();
  td.gain.value = 0.35;
  tl.connect(td).connect(trem.gain);
  trem.gain.value = 0.65;
  osc.connect(bp).connect(trem).connect(env).connect(v.out);
  for (const o of [osc, lfo, tl]) {
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }
};

/** 相/象: elephant "toot". */
const elephant: VoiceFn = (v, cap) => {
  tone(v, {
    type: "sawtooth",
    f: 300,
    to: cap ? 620 : 520,
    glide: 0.12,
    end: cap ? 560 : 470,
    dur: cap ? 0.5 : 0.36,
    gain: 0.3,
    attack: 0.03,
    lp: 1500,
    vib: [7, 0.015],
  });
  tone(v, { f: 300, to: 520, glide: 0.12, dur: 0.3, gain: 0.14, lp: 900 });
};

/** 马: clip-clop + tiny whinny. */
const horse: VoiceFn = (v, cap) => {
  const clops = cap ? [0, 0.09, 0.18, 0.27] : [0, 0.11];
  clops.forEach((at, i) => tok(v, at, i % 2 ? 620 : 760, 0.2));
  const w = cap ? 0.34 : 0.22;
  tone(v, {
    type: "triangle",
    f: 900,
    to: 1250,
    glide: 0.06,
    end: 700,
    at: w,
    dur: cap ? 0.26 : 0.22,
    gain: 0.16,
    vib: [13, 0.06],
    lp: 2600,
  });
};

/** 车: little cart wheels rattle. */
const cart: VoiceFn = (v, cap) => {
  const n = cap ? 9 : 6;
  for (let i = 0; i < n; i++) {
    const at = i * 0.045 + (i % 2 ? 0.006 : 0);
    noise(v, {
      at,
      dur: 0.03,
      gain: 0.6 * (1 - i / (n + 2)),
      f: i % 2 ? 2300 : 1700,
      q: 3,
    });
    tone(v, { f: i % 2 ? 520 : 440, at, dur: 0.035, gain: 0.16 });
  }
  if (cap) tok(v, n * 0.045 + 0.02, 330, 0.22);
};

/** 炮: springy "boom-pop". */
const cannon: VoiceFn = (v, cap) => {
  tone(v, { f: 150, to: 55, glide: 0.18, dur: 0.22, gain: 0.32, lp: 400 });
  noise(v, { dur: 0.08, gain: 0.12, f: 500, q: 0.8 });
  const pop = (at: number) =>
    tone(v, { f: 520, to: 1400, glide: 0.05, at, dur: 0.08, gain: 0.22 });
  pop(0.14);
  if (cap) pop(0.24);
  tone(v, {
    f: 300,
    to: 420,
    at: cap ? 0.3 : 0.2,
    dur: 0.24,
    gain: 0.1,
    vib: [16, 0.08],
  });
};

/** 兵/卒: cheerful "hup!" chirp. */
const soldier: VoiceFn = (v, cap) => {
  const hup = (at: number, f: number) => {
    tone(v, {
      type: "triangle",
      f,
      to: f * 1.7,
      glide: 0.07,
      end: f * 1.5,
      at,
      dur: 0.13,
      gain: 0.26,
      attack: 0.006,
      lp: 3000,
    });
    noise(v, { at, dur: 0.03, gain: 0.05, f: 1800, q: 1 });
  };
  hup(0, 480);
  if (cap) hup(0.15, 600);
};

/** 后 (chess queen): a little harp run up "tinkle-tinkle~" (a trill on a capture). */
const queen: VoiceFn = (v, cap) => {
  const notes = [784, 988, 1175, 1568];
  notes.forEach((f, i) => {
    const at = i * 0.055;
    tone(v, {
      type: "triangle",
      f,
      at,
      dur: 0.32,
      gain: 0.16,
      attack: 0.004,
      lp: 4200,
    });
    tone(v, { f: f * 2, at, dur: 0.14, gain: 0.04, attack: 0.003 });
  });
  if (cap)
    for (let i = 0; i < 4; i++)
      tone(v, {
        type: "triangle",
        f: i % 2 ? 1760 : 1568,
        at: 0.26 + i * 0.06,
        dur: 0.12,
        gain: 0.1,
        attack: 0.003,
        lp: 4200,
      });
};

const DEFAULT_VOICES: Record<SetPieceType, VoiceFn> = {
  K: owl,
  A: bee,
  B: elephant,
  N: horse,
  R: cart,
  C: cannon,
  P: soldier,
  Q: queen,
};

// ---------------------------------------------------------------- shared presets

/**
 * 嗷呜: a soft sawtooth sliding up then down through a band-pass whose centre
 * falls (a → o → u), with a little growl vibrato.
 */
function roar(v: Voice, cap: boolean) {
  const { ctx } = v;
  const t0 = v.t;
  const dur = cap ? 0.5 : 0.4;
  const f = 240 * v.p;
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(f, t0);
  osc.frequency.exponentialRampToValueAtTime(f * (cap ? 1.75 : 1.5), t0 + 0.1);
  osc.frequency.exponentialRampToValueAtTime(f * 0.95, t0 + dur);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 24;
  const depth = ctx.createGain();
  depth.gain.value = f * 0.035;
  lfo.connect(depth).connect(osc.frequency);
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 2.2;
  bp.frequency.setValueAtTime(1300 * v.p, t0);
  bp.frequency.exponentialRampToValueAtTime(950 * v.p, t0 + dur * 0.45);
  bp.frequency.exponentialRampToValueAtTime(420 * v.p, t0 + dur);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(0.42, t0 + 0.05);
  env.gain.setValueAtTime(0.42, t0 + dur * 0.5);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(bp).connect(env).connect(v.out);
  for (const o of [osc, lfo]) {
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }
  // a breathy edge
  noise(v, { dur: dur * 0.6, gain: 0.03, f: 900, q: 1, attack: 0.04 });
}

const PRESETS: Record<Exclude<SoundPresetId, "default">, VoiceFn> = {
  /** 弹簧: boing. */
  spring: (v, cap) =>
    tone(v, {
      f: 220,
      to: cap ? 640 : 520,
      glide: 0.08,
      end: cap ? 520 : 400,
      dur: cap ? 0.5 : 0.42,
      gain: 0.26,
      vib: [14, 0.09],
    }),
  /** 木鱼: wood block tok (two on capture). */
  woodblock: (v, cap) => {
    tok(v, 0, 880, 0.24);
    if (cap) tok(v, 0.13, 1040, 0.24);
  },
  /** 口哨: slide whistle. */
  whistle: (v, cap) => {
    tone(v, {
      f: 1150,
      to: 1700,
      glide: cap ? 0.18 : 0.25,
      end: cap ? 1100 : 1650,
      dur: cap ? 0.42 : 0.32,
      gain: 0.22,
      vib: [6, 0.012],
      attack: 0.03,
    });
    noise(v, { dur: 0.25, gain: 0.04, f: 3000, q: 0.7, attack: 0.03 });
  },
  /** 小鼓: little drum (a quick roll on capture). */
  drum: (v, cap) => {
    const hit = (at: number, g: number) => {
      tone(v, { f: 210, to: 120, glide: 0.08, at, dur: 0.12, gain: g * 0.7 });
      noise(v, { at, dur: 0.1, gain: g * 0.4, f: 1900, q: 0.9 });
    };
    if (cap) [0, 0.07, 0.14].forEach((at, i) => hit(at, 0.25 + i * 0.08));
    else hit(0, 0.4);
  },
  /** 啵啵: two bubble pops. */
  bubble: (v, cap) => {
    const pops = cap ? [0, 0.08, 0.16] : [0, 0.1];
    pops.forEach((at, i) =>
      tone(v, {
        f: 380 + i * 60,
        to: 1100 + i * 150,
        glide: 0.045,
        at,
        dur: 0.07,
        gain: 0.3,
        attack: 0.003,
      })
    );
  },
  /** 铃铛: small bell. */
  bell: (v, cap) => {
    const ding = (at: number, f: number) => {
      tone(v, { f, at, dur: 0.5, gain: 0.16, attack: 0.002 });
      tone(v, { f: f * 2.76, at, dur: 0.22, gain: 0.05, attack: 0.002 });
      tone(v, { f: f * 5.4, at, dur: 0.08, gain: 0.02, attack: 0.002 });
    };
    ding(0, 1318);
    if (cap) ding(0.11, 1568);
  },
  mute: () => {},
  /** 喵: a little "mi-aow" (two on capture). */
  meow: (v, cap) => {
    if (cap) {
      meow(v, 0, 0.22, 1.12);
      meow(v, 0.24, 0.28, 1.3);
    } else meow(v, 0, 0.38, 1);
  },
  /** 叮咚: soft two-note chime (a rising three on capture). */
  dingdong: (v, cap) => {
    const note = (at: number, f: number, dur: number) => {
      tone(v, { f, at, dur, gain: 0.2, attack: 0.004 });
      tone(v, { f: f * 2, at, dur: dur * 0.5, gain: 0.04, attack: 0.004 });
      tone(v, {
        type: "triangle",
        f: f / 2,
        at,
        dur: dur * 0.6,
        gain: 0.05,
        lp: 900,
      });
    };
    if (cap)
      [784, 988, 1175].forEach((f, i) =>
        note(i * 0.1, f, i === 2 ? 0.32 : 0.16)
      );
    else {
      note(0, 988, 0.24);
      note(0.2, 784, 0.32);
    }
  },
  /** 小锣: a small opera gong "哐", its pitch bending up (two on capture). */
  gong: (v, cap) => {
    const clang = (at: number, dur: number, g: number) => {
      tone(v, {
        f: 600,
        to: 700,
        glide: dur * 0.7,
        at,
        dur,
        gain: g,
        attack: 0.003,
      });
      tone(v, {
        f: 890,
        to: 1030,
        glide: dur * 0.6,
        at,
        dur: dur * 0.7,
        gain: g * 0.45,
        attack: 0.003,
      });
      tone(v, {
        f: 1270,
        to: 1450,
        at,
        dur: dur * 0.4,
        gain: g * 0.22,
        attack: 0.002,
      });
      noise(v, { at, dur: 0.05, gain: g * 0.5, f: 2600, q: 1.4 });
    };
    if (cap) {
      clang(0, 0.2, 0.15);
      clang(0.16, 0.38, 0.18);
    } else clang(0, 0.48, 0.18);
  },
  /** 战鼓: a deep war-drum "咚" (咚·咚 on capture). */
  wardrum: (v, cap) => {
    const boom = (at: number, g: number) => {
      tone(v, {
        f: 150,
        to: 66,
        glide: 0.16,
        at,
        dur: 0.34,
        gain: g,
        attack: 0.004,
        lp: 700,
      });
      tone(v, {
        f: 290,
        to: 150,
        glide: 0.08,
        at,
        dur: 0.12,
        gain: g * 0.35,
        attack: 0.003,
      });
      noise(v, { at, dur: 0.07, gain: g * 0.55, f: 220, q: 0.7 });
      noise(v, { at, dur: 0.02, gain: g * 0.18, f: 1600, q: 1 });
    };
    if (cap) {
      boom(0, 0.21);
      boom(0.18, 0.28);
    } else boom(0, 0.28);
  },
  /** 哔哔: little robot beeps (a happy three-note tune on capture). */
  beep: (v, cap) => {
    const notes = cap ? [988, 1319, 1760] : [1175, 880];
    notes.forEach((f, i) =>
      tone(v, {
        type: "square",
        f,
        at: i * 0.095,
        dur: 0.075,
        gain: 0.2,
        attack: 0.004,
        lp: 2600,
      })
    );
  },
  /** 嗷呜: a tiny, cute dino roar ("a-o-wu", the mouth closing). */
  roar: (v, cap) => roar(v, cap),
};

/** A cat's "meow": a nasal buzz gliding up then down, its vowel opening. */
function meow(v: Voice, at: number, dur: number, k: number) {
  const { ctx } = v;
  const t0 = v.t + at;
  const t1 = t0 + dur;
  const f = 560 * k * v.p;
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(f * 0.8, t0);
  osc.frequency.exponentialRampToValueAtTime(f * 1.25, t0 + dur * 0.35);
  osc.frequency.exponentialRampToValueAtTime(f * 0.78, t1);
  // "m-i" → "a-ow": the formant rises then falls
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 2.2;
  bp.frequency.setValueAtTime(900 * v.p, t0);
  bp.frequency.exponentialRampToValueAtTime(2000 * v.p, t0 + dur * 0.35);
  bp.frequency.exponentialRampToValueAtTime(800 * v.p, t1);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 3200;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(0.38, t0 + 0.04);
  env.gain.setValueAtTime(0.38, t0 + dur * 0.55);
  env.gain.exponentialRampToValueAtTime(0.0001, t1);
  osc.connect(bp).connect(lp).connect(env).connect(v.out);
  osc.start(t0);
  osc.stop(t1 + 0.02);
}

/** Black is pitched ~2 semitones lower, plus a hair of randomness. */
export const sidePitch = (side: Side, jitter = true) =>
  (side === "r" ? 1 : 0.89) * (jitter ? 0.98 + Math.random() * 0.04 : 1);

/** Schedule a piece's voice. `capture` = the more excited variant. */
export function pieceVoice(
  v: Voice,
  type: SetPieceType,
  preset: SoundPresetId,
  capture: boolean
) {
  if (preset === "default") DEFAULT_VOICES[type](v, capture);
  else PRESETS[preset](v, capture);
}

/** Soft "boop" for an invalid click / not your turn. */
export function boop(v: Voice) {
  tone(v, {
    type: "triangle",
    f: 330,
    to: 230,
    glide: 0.14,
    dur: 0.17,
    gain: 0.3,
    attack: 0.01,
    lp: 1200,
  });
}
