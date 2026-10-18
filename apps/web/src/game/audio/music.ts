/**
 * Generative background loop (synthesized, license-free): soft kalimba
 * arpeggios on a C-major pentatonic scale over a light pad and a round bass,
 * ~84 BPM. A two-bar phrase is generated, repeated with small mutations, and
 * the chord progression varies every four bars — it never repeats exactly
 * but has no seams. A look-ahead scheduler (setInterval) creates a few
 * short-lived oscillators per beat, so CPU stays tiny.
 */

const BPM = 84;
const EIGHTH = 60 / BPM / 2;
const LOOKAHEAD = 0.3;
const TICK_MS = 60;
/** Internal level: even at 100 % the loop stays background-quiet. */
const MUSIC_LEVEL = 0.75;

const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

/** Chords as MIDI roots + triad (pentatonic-friendly). */
const PROGRESSIONS: number[][][] = [
  // C  Am  F  G
  [
    [48, 52, 55],
    [45, 52, 57],
    [41, 53, 57],
    [43, 50, 55],
  ],
  // F  G  Em  Am
  [
    [41, 53, 57],
    [43, 50, 55],
    [40, 52, 55],
    [45, 52, 57],
  ],
  // C  G  Am  F
  [
    [48, 52, 55],
    [43, 50, 55],
    [45, 52, 57],
    [41, 53, 57],
  ],
];

/** C major pentatonic, C5..A5 + C6, as MIDI. */
const SCALE = [72, 74, 76, 79, 81, 84];

type Step = number | null;

function makePhrase(rand: () => number): Step[] {
  // 16 eighths; strong beats more likely; walk around the scale.
  const out: Step[] = [];
  let idx = Math.floor(rand() * 3);
  for (let i = 0; i < 16; i++) {
    const strong = i % 4 === 0;
    const play = rand() < (strong ? 0.85 : i % 2 ? 0.35 : 0.55);
    if (!play) {
      out.push(null);
      continue;
    }
    idx = Math.max(
      0,
      Math.min(SCALE.length - 1, idx + Math.round((rand() - 0.5) * 3))
    );
    out.push(idx);
  }
  return out;
}

function mutate(p: Step[], rand: () => number): Step[] {
  return p.map((s, i) => {
    if (rand() > 0.18) return s;
    if (s === null) return i % 2 ? null : Math.floor(rand() * SCALE.length);
    return rand() < 0.3
      ? null
      : Math.max(0, Math.min(5, s + (rand() < 0.5 ? -1 : 1)));
  });
}

export class MusicLoop {
  private timer: ReturnType<typeof setInterval> | null = null;
  private next = 0;
  private step = 0;
  private phrase: Step[] = [];
  private prog = PROGRESSIONS[0]!;
  private out: GainNode;

  constructor(
    private ctx: BaseAudioContext,
    dest: AudioNode,
    private rand: () => number = Math.random
  ) {
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(dest);
  }

  get playing() {
    return this.timer !== null;
  }

  start() {
    if (this.timer) return;
    const now = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setValueAtTime(this.out.gain.value, now);
    this.out.gain.linearRampToValueAtTime(MUSIC_LEVEL, now + 1.5);
    this.next = now + 0.1;
    this.step = 0;
    this.phrase = makePhrase(this.rand);
    this.timer = setInterval(() => this.schedule(), TICK_MS);
    this.schedule();
  }

  stop(fade = 0.6) {
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
    const now = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setValueAtTime(this.out.gain.value, now);
    this.out.gain.linearRampToValueAtTime(0, now + fade);
  }

  /** Schedule everything up to `until` (used directly by offline renders). */
  schedule(until = this.ctx.currentTime + LOOKAHEAD) {
    while (this.next < until) {
      this.playStep(this.step, this.next);
      this.step++;
      this.next += EIGHTH * (this.step % 2 ? 1.04 : 0.96); // light swing
    }
  }

  /** Offline renders: start without a timer. */
  startOffline() {
    this.out.gain.value = MUSIC_LEVEL;
    this.phrase = makePhrase(this.rand);
  }

  private playStep(step: number, t: number) {
    const bar = Math.floor(step / 8);
    const inBar = step % 8;
    if (inBar === 0) {
      if (bar % 4 === 0 && bar > 0)
        this.prog =
          PROGRESSIONS[Math.floor(this.rand() * PROGRESSIONS.length)]!;
      if (bar % 2 === 0 && bar > 0)
        this.phrase =
          bar % 8 === 0
            ? makePhrase(this.rand)
            : mutate(this.phrase, this.rand);
      const chord = this.prog[bar % 4]!;
      this.pad(chord, t, EIGHTH * 8);
      this.bass(chord[0]! - 12, t);
    }
    if (inBar === 4) this.bass(this.prog[bar % 4]![0]! - 5, t, 0.5);
    const s = this.phrase[(bar % 2) * 8 + inBar];
    if (s !== null && s !== undefined)
      this.kalimba(midi(SCALE[s]!), t, inBar % 4 === 0 ? 0.2 : 0.13);
  }

  private kalimba(f: number, t: number, g: number) {
    const { ctx } = this;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(g, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    const a = ctx.createOscillator();
    a.frequency.value = f;
    const b = ctx.createOscillator();
    b.frequency.value = f * 3.01;
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.25, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    a.connect(env);
    b.connect(bg).connect(env);
    env.connect(this.out);
    for (const o of [a, b]) {
      o.start(t);
      o.stop(t + 1.15);
    }
  }

  private pad(chord: number[], t: number, dur: number) {
    const { ctx } = this;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.045, t + 0.7);
    env.gain.setValueAtTime(0.045, t + dur - 0.3);
    env.gain.linearRampToValueAtTime(0.0001, t + dur + 0.5);
    lp.connect(env).connect(this.out);
    for (const n of chord.slice(1)) {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = midi(n + 12);
      o.detune.value = (this.rand() - 0.5) * 10;
      o.connect(lp);
      o.start(t);
      o.stop(t + dur + 0.55);
    }
  }

  private bass(n: number, t: number, g = 1) {
    const { ctx } = this;
    const o = ctx.createOscillator();
    o.frequency.value = midi(n);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.16 * g, t + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(env).connect(this.out);
    o.start(t);
    o.stop(t + 0.95);
  }
}
