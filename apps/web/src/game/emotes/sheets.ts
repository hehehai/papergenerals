/**
 * The emote sprite sheets (made by scripts/emotes.mjs): one per flipbook
 * frame, hashed file names under /assets/ (cached for good, and by the
 * service worker's asset cache). Frame 0 shows the emote; frames 1–2 are
 * fetched after it and only then does it move. Nothing here loads until a
 * page shows an emote (this module is only imported by lazy chunks).
 */
import frame0 from "./emotes-0.webp?url";
import frame1 from "./emotes-1.webp?url";
import frame2 from "./emotes-2.webp?url";

export const EMOTE_SHEETS = [frame0, frame1, frame2] as const;

type State = "idle" | "loading" | "ready";
const states: State[] = ["idle", "idle", "idle"];
const listeners = new Set<() => void>();

function load(i: number) {
  if (states[i] !== "idle" || typeof Image === "undefined") return;
  states[i] = "loading";
  const img = new Image();
  img.decoding = "async";
  const done = () => {
    states[i] = "ready";
    for (const fn of listeners) fn();
    // the moving frames come after the first one
    if (i === 0) {
      load(1);
      load(2);
    }
  };
  img.onload = done;
  img.onerror = done;
  img.src = EMOTE_SHEETS[i]!;
}

/** Start loading (frame 0, then the others). */
export function loadEmoteSheets() {
  load(0);
}

/** 0: nothing yet · 1: the still frame · 3: all frames (it can move). */
export function emoteSheetsReady(): 0 | 1 | 3 {
  if (states[0] !== "ready") return 0;
  return states[1] === "ready" && states[2] === "ready" ? 3 : 1;
}

export function subscribeEmoteSheets(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
