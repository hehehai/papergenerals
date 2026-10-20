/**
 * The sound engine: one AudioContext (created on the first user gesture —
 * browsers' autoplay policy), a master gain + safety limiter and three buses
 * (音效 sfx / 棋子语音 voice / 背景音乐 music) driven by the per-device
 * settings. Sample files (a few KB each, /audio/*.mp3) are fetched only once
 * sound is enabled and cached decoded. Nothing runs on the server.
 */
import type {
  EmoteId,
  SetPieceType,
  Side,
  SoundPresetId,
} from "@papergenerals/game";
import { EMOTE_STYLE } from "../emotes/motion";
import { MusicLoop } from "./music";
import {
  type AudioBus,
  AUDIO_BUSES,
  type AudioSettings,
  busGain,
  getAudioSettings,
  subscribeAudioSettings,
} from "./settings";
import { boop, pieceVoice, sidePitch, type Voice } from "./synth";

/** Files in apps/web/public/audio (sources: docs/音频授权.md). */
const SAMPLES = [
  "select",
  "land-1",
  "land-2",
  "paper",
  "capture",
  "crumple",
  "check",
  "win",
  "lose",
  "draw",
  "join",
  "chat",
  "tick",
] as const;
type SampleName = (typeof SAMPLES)[number];

export type Cue =
  | "select"
  | "land"
  | "capture"
  | "check"
  | "win"
  | "lose"
  | "draw"
  | "invalid"
  | "join"
  | "chat"
  | "tick";

/** Headroom: buses at 100 % still leave the limiter idle most of the time. */
const MASTER_LEVEL = 0.8;
/** A sample that arrives later than this after its cue is dropped. */
const MAX_LATE_MS = 150;

interface LogEntry {
  at: number;
  cue: string;
  bus: AudioBus;
  played: boolean;
  why?: string;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private buses: Partial<Record<AudioBus, GainNode>> = {};
  private files = new Map<SampleName, Promise<ArrayBuffer | null>>();
  private decoded = new Map<SampleName, Promise<AudioBuffer | null>>();
  private ready = new Map<SampleName, AudioBuffer>();
  private music: MusicLoop | null = null;
  /** Game screens that want the background loop (ref-counted). */
  private musicWanted = 0;
  private installed = false;
  private lastGesture = -Infinity;
  private settings: AudioSettings = getAudioSettings();
  /** Emote sounds (loaded with the first one) and when the last ones played. */
  private emoteSounds: Promise<typeof import("./emote-sounds")> | null = null;
  private emoteTimes: number[] = [];
  readonly log: LogEntry[] = [];

  /** Client only: listen for gestures and settings changes (idempotent). */
  install() {
    if (this.installed || typeof window === "undefined") return;
    this.installed = true;
    this.settings = getAudioSettings();
    subscribeAudioSettings(() => this.apply(getAudioSettings()));
    const onGesture = () => this.unlock();
    for (const ev of ["pointerdown", "pointerup", "keydown", "touchend"])
      window.addEventListener(ev, onGesture, { capture: true, passive: true });
    document.addEventListener("visibilitychange", () => this.syncMusic());
    if (import.meta.env.DEV)
      (window as unknown as { __pgAudio?: unknown }).__pgAudio = {
        log: this.log,
        gains: () => this.gains(),
        state: () => this.ctx?.state ?? "none",
        music: () => !!this.music?.playing,
        settings: () => this.settings,
        engine: this,
      };
  }

  /** On a user gesture: create / resume the context if sound is on. */
  unlock() {
    this.install();
    this.lastGesture = performance.now();
    if (!this.settings.enabled) return;
    const ctx = this.ensure();
    if (ctx && ctx.state !== "running")
      void ctx.resume().then(() => this.syncMusic());
    else this.syncMusic();
  }

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined" || !window.AudioContext) return null;
    const ctx = new AudioContext({ latencyHint: "interactive" });
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 3;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.15;
    limiter.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.connect(limiter);
    for (const bus of AUDIO_BUSES) {
      const g = ctx.createGain();
      g.connect(this.master);
      this.buses[bus] = g;
    }
    this.ctx = ctx;
    this.apply(this.settings, true);
    // Decode whatever was already fetched.
    for (const name of this.files.keys()) void this.buffer(name);
    return ctx;
  }

  private apply(s: AudioSettings, instant = false) {
    const was = this.settings;
    this.settings = s;
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const set = (p: AudioParam, v: number) => {
      if (instant) p.value = v;
      else p.setTargetAtTime(v, ctx.currentTime, 0.04);
    };
    set(this.master.gain, s.enabled ? MASTER_LEVEL : 0);
    for (const bus of AUDIO_BUSES)
      set(this.buses[bus]!.gain, s.enabled && s[bus].on ? s[bus].volume : 0);
    if (!s.enabled && ctx.state === "running")
      setTimeout(() => {
        if (!this.settings.enabled) void ctx.suspend();
      }, 200);
    if (s.enabled && !was.enabled && ctx.state === "suspended")
      void ctx.resume();
    if (s.enabled) this.preload();
    this.syncMusic();
  }

  /** Effective gains, for the dev hook and checks. */
  gains() {
    const s = this.settings;
    return {
      master: s.enabled ? MASTER_LEVEL : 0,
      sfx: busGain(s, "sfx"),
      voice: busGain(s, "voice"),
      music: busGain(s, "music"),
    };
  }

  private canPlay(bus: AudioBus, cue: string) {
    this.install();
    const s = this.settings;
    let why: string | undefined;
    if (!s.enabled) why = "muted";
    else if (!s[bus].on || s[bus].volume === 0) why = `${bus} off`;
    else if (!this.ctx || this.ctx.state === "closed") why = "locked";
    else if (this.ctx.state !== "running") {
      // Just unlocked by this very click (resume() is async): schedule
      // anyway, it plays as soon as the context runs. Otherwise drop it, so
      // nothing piles up while e.g. iOS keeps the context interrupted.
      if (performance.now() - this.lastGesture > 1000) why = "suspended";
      else void this.ctx.resume();
    }
    if (import.meta.env.DEV) {
      this.log.push({ at: Date.now(), cue, bus, played: !why, why });
      if (this.log.length > 300) this.log.splice(0, 100);
    }
    return !why;
  }

  // ------------------------------------------------------------ samples

  /** Fetch every sample (tiny) — only when sound is on. */
  preload() {
    if (!this.settings.enabled || typeof window === "undefined") return;
    for (const name of SAMPLES) this.fetchFile(name);
    if (this.ctx) for (const name of SAMPLES) void this.buffer(name);
  }

  private fetchFile(name: SampleName) {
    let p = this.files.get(name);
    if (!p) {
      p = fetch(`/audio/${name}.mp3`)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .catch(() => null);
      this.files.set(name, p);
    }
    return p;
  }

  private buffer(name: SampleName): Promise<AudioBuffer | null> {
    const ctx = this.ctx;
    if (!ctx) return Promise.resolve(null);
    let p = this.decoded.get(name);
    if (!p) {
      p = this.fetchFile(name)
        .then((data) =>
          // decodeAudioData detaches the buffer: give it a copy.
          data ? ctx.decodeAudioData(data.slice(0)) : null
        )
        .then((b) => {
          if (b) this.ready.set(name, b);
          return b;
        })
        .catch(() => null);
      this.decoded.set(name, p);
    }
    return p;
  }

  private sample(name: SampleName, bus: AudioBus, gain = 1, delay = 0) {
    const ctx = this.ctx!;
    const start = (b: AudioBuffer, late = 0) => {
      const src = ctx.createBufferSource();
      src.buffer = b;
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(g).connect(this.buses[bus]!);
      src.start(ctx.currentTime + Math.max(0, delay - late));
    };
    const ready = this.ready.get(name);
    if (ready) return start(ready);
    const asked = performance.now();
    void this.buffer(name).then((b) => {
      const late = performance.now() - asked;
      if (b && late < MAX_LATE_MS + delay * 1000) start(b, late / 1000);
    });
  }

  /** Temporarily lower the music under a jingle. */
  private duck(seconds: number) {
    const g = this.buses.music;
    const ctx = this.ctx;
    if (!g || !ctx || !this.music?.playing) return;
    const v = busGain(this.settings, "music");
    const now = ctx.currentTime;
    g.gain.cancelScheduledValues(now);
    g.gain.setTargetAtTime(v * 0.35, now, 0.05);
    g.gain.setTargetAtTime(v, now + seconds, 0.4);
  }

  // ------------------------------------------------------------ cues

  play(cue: Cue) {
    const bus: AudioBus = "sfx";
    if (!this.canPlay(bus, cue)) return;
    switch (cue) {
      case "select":
        return this.sample("select", bus, 0.7);
      case "land":
        this.sample(Math.random() < 0.5 ? "land-1" : "land-2", bus, 0.85);
        return this.sample("paper", bus, 0.6);
      case "capture":
        this.sample("land-1", bus, 0.7);
        this.sample("capture", bus, 0.75);
        return this.sample("crumple", bus, 0.8, 0.08);
      case "check":
        this.duck(1);
        return this.sample("check", bus, 0.8);
      case "win":
      case "lose":
      case "draw":
        this.duck(2.2);
        return this.sample(cue, bus, 0.85);
      case "join":
        return this.sample("join", bus, 0.7);
      case "chat":
        return this.sample("chat", bus, 0.6);
      case "tick":
        return this.sample("tick", bus, 0.55);
      case "invalid":
        return boop(this.voiceAt(bus, 1));
    }
  }

  /**
   * A sticker's sound (贴图音效): sfx bus, only with 贴图音效 on. Never a
   * crowd: at most one every EMOTE_GAP_MS and EMOTE_BURST in 3 s (a burst
   * of stickers sounds like one).
   */
  emote(id: EmoteId, { preview = false } = {}) {
    if (preview) this.unlock();
    if (!this.settings.emotes && !preview) return;
    const now = performance.now();
    this.emoteTimes = this.emoteTimes.filter((t) => now - t < 3000);
    const last = this.emoteTimes.at(-1);
    if (
      !preview &&
      ((last !== undefined && now - last < EMOTE_GAP_MS) ||
        this.emoteTimes.length >= EMOTE_BURST)
    )
      return;
    if (!this.canPlay("sfx", `emote:${id}`) && !preview) return;
    this.emoteTimes.push(now);
    this.emoteSounds ??= import("./emote-sounds");
    void this.emoteSounds.then((m) => {
      const ctx = this.ctx;
      if (!ctx) return;
      const play = () =>
        m.EMOTE_SOUNDS[EMOTE_STYLE[id].sound](this.voiceAt("sfx", 1));
      if (ctx.state === "running") play();
      else if (preview) void ctx.resume().then(play);
    });
  }

  /** A piece's voice (棋子语音 bus). */
  pieceVoice(
    type: SetPieceType,
    side: Side,
    preset: SoundPresetId,
    capture = false
  ) {
    if (preset === "mute") return;
    if (!this.canPlay("voice", `voice:${type}:${preset}${capture ? ":x" : ""}`))
      return;
    pieceVoice(this.voiceAt("voice", sidePitch(side)), type, preset, capture);
  }

  /** Workshop ▶ 试听: called from a click, so it may also unlock. */
  preview(type: SetPieceType, side: Side, preset: SoundPresetId) {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx) return;
    // The context may still be resuming right after the first click.
    if (ctx.state === "running") this.pieceVoice(type, side, preset);
    else void ctx.resume().then(() => this.pieceVoice(type, side, preset));
  }

  private voiceAt(bus: AudioBus, p: number): Voice {
    const ctx = this.ctx!;
    return { ctx, out: this.buses[bus]!, t: ctx.currentTime + 0.01, p };
  }

  // ------------------------------------------------------------ music

  /** A game screen mounted (true) / unmounted (false). */
  wantMusic(on: boolean) {
    this.musicWanted = Math.max(0, this.musicWanted + (on ? 1 : -1));
    this.syncMusic();
  }

  private syncMusic() {
    const s = this.settings;
    const ctx = this.ctx;
    const should =
      this.musicWanted > 0 &&
      s.enabled &&
      s.music.on &&
      s.music.volume > 0 &&
      typeof document !== "undefined" &&
      !document.hidden &&
      !!ctx &&
      ctx.state === "running";
    if (should && ctx) {
      this.music ??= new MusicLoop(ctx, this.buses.music!);
      if (!this.music.playing) {
        this.music.start();
        if (import.meta.env.DEV) this.canPlay("music", "music:start");
      }
    } else if (this.music?.playing) {
      this.music.stop();
      if (import.meta.env.DEV)
        this.log.push({
          at: Date.now(),
          cue: "music:stop",
          bus: "music",
          played: true,
        });
    }
  }
}

const EMOTE_GAP_MS = 350;
const EMOTE_BURST = 4;

/** The one engine (inert on the server). */
export const audio = new AudioEngine();
