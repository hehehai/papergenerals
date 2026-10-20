/**
 * 「有新版本啦」: a new build's service worker is installed and waiting.
 * The prompt waits while something must not be interrupted (a game in
 * progress holds updates: `holdUpdates()`), and never reloads by itself —
 * the player taps 「刷新」 (register.ts `applyUpdate`). No React here; the
 * banner reads it through `useSyncExternalStore`.
 */

export interface UpdateState {
  /** A new version is installed and waiting for the player. */
  waiting: boolean;
  /**
   * The page runs an older build than the service worker now in control
   * (another tab applied the update): a refresh brings this tab up to date.
   */
  stale: boolean;
  /** Games in progress (each holds the prompt until it ends). */
  holds: number;
  /** 「等会儿」: hidden until the next new version (or the next page load). */
  dismissed: boolean;
}

const INITIAL: UpdateState = {
  waiting: false,
  stale: false,
  holds: 0,
  dismissed: false,
};

/** Whether the banner shows now. */
export function updatePromptVisible(s: UpdateState): boolean {
  return (s.waiting || s.stale) && s.holds === 0 && !s.dismissed;
}

let state = INITIAL;
const listeners = new Set<() => void>();

function set(patch: Partial<UpdateState>) {
  state = { ...state, ...patch };
  for (const l of listeners) l();
}

export const updateStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  get: (): UpdateState => state,
  initial: (): UpdateState => INITIAL,
};

/** A new version is waiting (shows the banner again even if dismissed before). */
export function markUpdateWaiting(): void {
  set({ waiting: true, dismissed: false });
}

/** Another tab took the update: this page is behind until it reloads. */
export function markPageStale(): void {
  set({ stale: true, dismissed: false });
}

export function dismissUpdate(): void {
  set({ dismissed: true });
}

/**
 * Hold the prompt (a game is in progress). Returns the release; releasing
 * twice is harmless.
 */
export function holdUpdates(): () => void {
  set({ holds: state.holds + 1 });
  let released = false;
  return () => {
    if (released) return;
    released = true;
    set({ holds: Math.max(0, state.holds - 1) });
  };
}

/** Tests: back to the start. */
export function resetUpdateState(): void {
  state = INITIAL;
  for (const l of listeners) l();
}
