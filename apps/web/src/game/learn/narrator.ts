/**
 * 新手教程配音播放: plays a queue of recorded lines (one <audio> element,
 * files from /media/tutorial/...), reports which line is playing and how
 * far (the subtitles follow it). The first play may be refused by the
 * browser until the page gets a click (autoplay policy): `blocked`.
 */

export interface NarrationItem {
  /** Line key (dictionary path, e.g. `steps-horse-say-0`). */
  key: string;
  /** Audio URL, or null when the line has no recording (yet). */
  src: string | null;
}

export interface NarratorState {
  playing: boolean;
  /** The line being spoken. */
  key: string | null;
  /** 0..1 through that line. */
  progress: number;
  /** The browser refused to play before a click. */
  blocked: boolean;
  /** The line's recording is still being fetched (shown as a small loader). */
  loading: boolean;
}

const IDLE: NarratorState = {
  playing: false,
  key: null,
  progress: 0,
  blocked: false,
  loading: false,
};

/** Pause between two lines (ms). */
const GAP_MS = 260;

/** The state without `progress`: changes once per line, not every frame. */
export type NarratorLine = Omit<NarratorState, "progress">;

export class Narrator {
  private audio: HTMLAudioElement | null = null;
  private token = 0;
  private raf = 0;
  private volume = 1;
  state: NarratorState = IDLE;
  private line: NarratorLine = IDLE;
  private listeners = new Set<() => void>();

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getState = () => this.state;

  /**
   * Which line plays (stable while only `progress` moves): subscribe to
   * this for anything but the subtitles' highlight, so a page doesn't
   * re-render every display frame while a line is spoken.
   */
  getLine = () => this.line;

  private set(patch: Partial<NarratorState>) {
    const next = { ...this.state, ...patch };
    this.state = next;
    const l = this.line;
    if (
      l.playing !== next.playing ||
      l.key !== next.key ||
      l.blocked !== next.blocked ||
      l.loading !== next.loading
    )
      this.line = {
        playing: next.playing,
        key: next.key,
        blocked: next.blocked,
        loading: next.loading,
      };
    for (const fn of this.listeners) fn();
  }

  private element() {
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.preload = "auto";
    }
    return this.audio;
  }

  setVolume(v: number) {
    this.volume = v;
    if (this.audio) this.audio.volume = Math.max(0, Math.min(1, v));
    if (v <= 0) this.stop();
  }

  /** Warm the cache for lines likely to come next. */
  prefetch(srcs: (string | null)[]) {
    for (const src of srcs)
      if (src)
        void fetch(src, { priority: "low" } as RequestInit).catch(() => {});
  }

  /**
   * Speak `items` in order (stops whatever was playing). Resolves "done"
   * after the last line, "stopped" when interrupted, "blocked" when the
   * browser wants a click first.
   */
  async play(items: NarrationItem[]): Promise<"done" | "stopped" | "blocked"> {
    this.stop();
    const token = ++this.token;
    if (this.volume <= 0) return "stopped";
    const audio = this.element();
    audio.volume = this.volume;
    for (let i = 0; i < items.length; i++) {
      const item = items[i]!;
      if (token !== this.token) return "stopped";
      if (!item.src) continue;
      this.set({
        playing: true,
        key: item.key,
        progress: 0,
        blocked: false,
        loading: true,
      });
      audio.src = item.src;
      try {
        await audio.play();
      } catch (error) {
        if (token !== this.token) return "stopped";
        this.set({ loading: false });
        if ((error as Error)?.name === "NotAllowedError") {
          this.set({ playing: false, key: null, progress: 0, blocked: true });
          return "blocked";
        }
        // A missing / broken file (or offline and not cached): skip the line.
        continue;
      }
      if (token !== this.token) return "stopped";
      this.set({ loading: false });
      this.track(token);
      const ended = await new Promise<boolean>((resolve) => {
        const done = (ok: boolean) => {
          audio.removeEventListener("ended", onEnd);
          audio.removeEventListener("error", onErr);
          audio.removeEventListener("pause", onPause);
          resolve(ok);
        };
        const onEnd = () => done(true);
        const onErr = () => done(true);
        const onPause = () => {
          if (!audio.ended) done(false);
        };
        audio.addEventListener("ended", onEnd);
        audio.addEventListener("error", onErr);
        audio.addEventListener("pause", onPause);
      });
      cancelAnimationFrame(this.raf);
      if (!ended || token !== this.token) return "stopped";
      this.set({ progress: 1 });
      if (i < items.length - 1) await new Promise((r) => setTimeout(r, GAP_MS));
    }
    if (token !== this.token) return "stopped";
    this.set({ playing: false, key: null, progress: 0 });
    return "done";
  }

  private track(token: number) {
    const audio = this.audio!;
    const tick = () => {
      if (token !== this.token) return;
      const d = audio.duration;
      if (d && Number.isFinite(d))
        this.set({ progress: Math.min(1, audio.currentTime / d) });
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    this.token++;
    cancelAnimationFrame(this.raf);
    if (this.audio && !this.audio.paused) this.audio.pause();
    if (this.state.playing || this.state.key)
      this.set({ playing: false, key: null, progress: 0, loading: false });
  }

  dispose() {
    this.stop();
    this.listeners.clear();
    if (this.audio) {
      this.audio.removeAttribute("src");
      this.audio.load();
      this.audio = null;
    }
  }
}
