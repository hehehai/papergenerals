/**
 * `useAvatarUrl(config, size)`: the PNG data URL of an avatar drawn at a
 * display size (× device pixel ratio, in a few size buckets), or null while
 * it is being drawn (and during SSR / hydration). The drawing code is loaded
 * on first use and avatars are drawn in small batches off the render path.
 */
import { type AvatarConfig, serializeAvatar } from "@papergenerals/game";
import { useEffect, useSyncExternalStore } from "react";

type RenderModule = typeof import("./render");

const urls = new Map<string, string>();
const queue = new Map<string, { config: AvatarConfig; px: number }>();
const listeners = new Set<() => void>();
let mod: Promise<RenderModule> | null = null;
let scheduled = false;

const MAX_URLS = 1500;
const BUCKETS = [48, 72, 96, 128, 160, 200, 256, 320, 400, 512];

/** Canvas size for a display size: × DPR (max 2), rounded up to a bucket. */
export function avatarPx(size: number) {
  const dpr =
    typeof window === "undefined"
      ? 2
      : Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  const want = Math.ceil(size * dpr);
  return BUCKETS.find((b) => b >= want) ?? BUCKETS[BUCKETS.length - 1]!;
}

const keyOf = (config: AvatarConfig, px: number) =>
  `${px}|${serializeAvatar(config)}`;

function flush() {
  scheduled = false;
  mod ??= import("./render");
  void mod.then((m) => {
    const start = performance.now();
    for (const [key, job] of queue) {
      queue.delete(key);
      if (!urls.has(key)) {
        // long sessions: forget the oldest drawings (redrawn when needed)
        if (urls.size >= MAX_URLS) urls.delete(urls.keys().next().value!);
        urls.set(key, m.avatarUrl(job.config, job.px));
      }
      // keep frames smooth: continue in the next task after ~12 ms
      if (performance.now() - start > 12 && queue.size) {
        schedule();
        break;
      }
    }
    for (const l of listeners) l();
  });
}

function schedule() {
  if (scheduled) return;
  scheduled = true;
  setTimeout(flush, 0);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Load the drawing code early (e.g. when an editor opens). */
export function preloadAvatarRenderer() {
  mod ??= import("./render");
  return mod;
}

export function useAvatarUrl(
  config: AvatarConfig | null,
  size: number
): string | null {
  const px = avatarPx(size);
  const key = config ? keyOf(config, px) : null;
  const url = useSyncExternalStore(
    subscribe,
    () => (key ? (urls.get(key) ?? null) : null),
    () => null
  );
  useEffect(() => {
    if (!key || !config || urls.has(key)) return;
    queue.set(key, { config, px });
    schedule();
    // config is captured by key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return url;
}
