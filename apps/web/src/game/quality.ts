/**
 * 画质 of the board (L2, docs/低配与大陆网络.md §2): three 3D tiers and the
 * 2D board. The player's choice (设置 → 画质: 自动 / 高 / 中 / 低 / 2D) is a
 * synced setting (STORAGE_KEYS.boardQuality); 「自动」 starts from what the
 * device says about itself (memory, cores, Save-Data, the GPU) and the board
 * measures its own frame times and steps down when it is slow
 * (`nextAutoTier`). What 自动 found is kept on this device for a few days
 * (STORAGE_KEYS.boardQualityAuto), so the next page starts there.
 *
 * Pure rules + a tiny store; no React here (hooks: use-board-quality.ts),
 * no three.js (BoardScene reads a `QualityProfile`).
 */
import {
  PREFS_APPLIED_EVENT,
  readJson,
  readString,
  removeKey,
  STORAGE_KEYS,
  writeJson,
  writeString,
} from "@/lib/storage";

/** What the player picked. */
export type QualityChoice = "auto" | "high" | "mid" | "low" | "2d";
/** What the board runs at. */
export type QualityTier = "high" | "mid" | "low" | "2d";
export type Tier3d = Exclude<QualityTier, "2d">;

export const QUALITY_CHOICES: readonly QualityChoice[] = [
  "auto",
  "high",
  "mid",
  "low",
  "2d",
];

const TIER_ORDER: readonly QualityTier[] = ["high", "mid", "low", "2d"];
const rank = (t: QualityTier) => TIER_ORDER.indexOf(t);
/** The lower (cheaper) of two tiers. */
export const lowerTier = (a: QualityTier, b: QualityTier): QualityTier =>
  rank(a) >= rank(b) ? a : b;

/** How a 3D tier draws (BoardScene). */
export interface QualityProfile {
  tier: Tier3d;
  /** Highest canvas pixel ratio: game screens / other boards (home, lessons). */
  maxDpr: { game: number; other: number };
  /** MSAA (only when the WebGL context is created). */
  antialias: boolean;
  /** Pieces cast shadows on the paper (shadow map size), 0 = none. */
  shadowMap: number;
  /** Canvas px per world unit of the paper texture (when the scene is built). */
  paperPx: number;
  /** The pencil lines jitter every this many ms; 0 = they stand still (default). */
  boilMs: number;
  /** Highest redraw rate of the pieces' idle animations; 0 = they stand still. */
  idleFps: number;
  /** Redraw rate while lesson targets pulse; 0 = static highlight. */
  livelyFps: number;
  /** Texture anisotropy cap of the paper. */
  anisotropy: number;
}

const PROFILES: Record<Tier3d, QualityProfile> = {
  // Crisp notebook page at 0 FPS when still (boil disabled by default).
  high: {
    tier: "high",
    maxDpr: { game: 1.25, other: 1.5 },
    antialias: true,
    shadowMap: 1024,
    paperPx: 96,
    boilMs: 0,
    idleFps: 30,
    livelyFps: 15,
    anisotropy: 16,
  },
  mid: {
    tier: "mid",
    maxDpr: { game: 1, other: 1.25 },
    antialias: true,
    shadowMap: 512,
    paperPx: 80,
    boilMs: 0,
    idleFps: 15,
    livelyFps: 15,
    anisotropy: 4,
  },
  // Still the notebook page and pencil lines: no shadows, no MSAA, a
  // smaller paper texture, pieces stand still, anisotropy 2 reduces moire.
  low: {
    tier: "low",
    maxDpr: { game: 1, other: 1 },
    antialias: false,
    shadowMap: 0,
    paperPx: 64,
    boilMs: 0,
    idleFps: 0,
    livelyFps: 15,
    anisotropy: 2,
  },
};

/**
 * The profile of a 3D tier. `reducedMotion` (prefers-reduced-motion):
 * pieces stop idling and lesson targets stop pulsing (moves still animate).
 */
export function qualityProfile(
  tier: Tier3d,
  reducedMotion = false
): QualityProfile {
  const p = PROFILES[tier];
  return reducedMotion ? { ...p, boilMs: 0, idleFps: 0, livelyFps: 0 } : p;
}

// ------------------------------------------------------------ device signals

/** What a page can read about the device before drawing anything. */
export interface DeviceSignals {
  /** navigator.deviceMemory (GB, Chrome only; rounded down to a power of 2). */
  memory?: number;
  /** navigator.hardwareConcurrency. */
  cores?: number;
  /** navigator.connection.saveData (流量节省). */
  saveData?: boolean;
}

/** What the WebGL context tells once the 3D board created it. */
export interface GpuSignals {
  /** UNMASKED_RENDERER_WEBGL (or RENDERER), "" unknown. */
  renderer: string;
  maxTextureSize: number;
  /** The context needed `failIfMajorPerformanceCaveat: false` (software / blocklisted GPU). */
  caveat: boolean;
}

export type QualityReason =
  | "choice"
  | "device"
  | "memory"
  | "cores"
  | "save-data"
  | "software"
  | "caveat"
  | "texture"
  | "slow"
  | "no-webgl"
  | "context-lost"
  | "measured";

const SOFTWARE_GPU =
  /swiftshader|llvmpipe|softpipe|software|microsoft basic render|mesa offscreen|apple software/i;

export const isSoftwareRenderer = (renderer: string) =>
  SOFTWARE_GPU.test(renderer);

/**
 * The tier 「自动」 starts at from what the device says (before any frame).
 * Unknown signals (Safari, Firefox) say nothing: high, and the frame meter
 * decides.
 */
export function deviceTier(s: DeviceSignals): {
  tier: Tier3d;
  reason: QualityReason;
} {
  if (s.memory !== undefined && s.memory <= 1)
    return { tier: "low", reason: "memory" };
  if (s.cores !== undefined && s.cores <= 2)
    return { tier: "low", reason: "cores" };
  if (s.memory !== undefined && s.memory <= 2)
    return { tier: "mid", reason: "memory" };
  if (s.saveData) return { tier: "mid", reason: "save-data" };
  return { tier: "high", reason: "device" };
}

/** The tier the GPU allows (after the context exists): software rendering is low. */
export function gpuTier(g: GpuSignals): {
  tier: Tier3d;
  reason: QualityReason;
} | null {
  if (isSoftwareRenderer(g.renderer))
    return { tier: "low", reason: "software" };
  if (g.caveat) return { tier: "low", reason: "caveat" };
  if (g.maxTextureSize > 0 && g.maxTextureSize < 4096)
    return { tier: "low", reason: "texture" };
  return null;
}

// ------------------------------------------------------------ frame meter

/**
 * Frame times the board measured (ms between frames drawn back to back:
 * moves, the camera, the start-up probe). Too slow → one tier down; on the
 * low tier and still very slow → the 2D board. Fast on a tier 自动 had
 * lowered → one up again, never above what the device allows. (The store
 * acts when two reports in a row agree, reportFrameTimes.)
 */
export const SLOW_FRAME_MS = 50; // < 20 frames/s
export const VERY_SLOW_FRAME_MS = 110; // < 9 frames/s
export const FAST_FRAME_MS = 20; // a 60 Hz display keeps up

export function nextAutoTier(
  current: QualityTier,
  medianMs: number,
  ceiling: QualityTier = "high"
): QualityTier {
  if (!Number.isFinite(medianMs) || current === "2d") return current;
  if (medianMs > SLOW_FRAME_MS) {
    if (current === "low") return medianMs > VERY_SLOW_FRAME_MS ? "2d" : "low";
    return TIER_ORDER[rank(current) + 1]!;
  }
  if (medianMs < FAST_FRAME_MS && rank(current) > rank(ceiling))
    return TIER_ORDER[rank(current) - 1]!;
  return current;
}

/** Median of frame intervals, ignoring gaps (tab hidden, a long sleep). */
export function medianFrameMs(intervals: readonly number[]): number {
  const a = intervals.filter((x) => x > 0 && x < 1000).sort((x, y) => x - y);
  if (a.length < 8) return Number.NaN;
  const m = a.length >> 1;
  return a.length % 2 ? a[m]! : (a[m - 1]! + a[m]!) / 2;
}

// ------------------------------------------------------------ stored state

export function parseQualityChoice(raw: string | null): QualityChoice {
  return QUALITY_CHOICES.includes(raw as QualityChoice)
    ? (raw as QualityChoice)
    : "auto";
}

/** What 自动 found on this device, and why. */
export interface AutoQuality {
  tier: QualityTier;
  reason: QualityReason;
  /** When it was measured (ms). */
  at: number;
}

/** 自动's finding is trusted this long (devices, browsers and drivers change). */
export const AUTO_KEEP_MS = 3 * 24 * 3600_000;

export function parseAutoQuality(
  raw: unknown,
  now = Date.now()
): AutoQuality | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<AutoQuality>;
  if (
    !TIER_ORDER.includes(r.tier as QualityTier) ||
    typeof r.at !== "number" ||
    typeof r.reason !== "string" ||
    now - r.at > AUTO_KEEP_MS ||
    r.at > now + 60_000
  )
    return null;
  return { tier: r.tier!, reason: r.reason as QualityReason, at: r.at };
}

// ------------------------------------------------------------ the store

export interface QualityState {
  choice: QualityChoice;
  /** What the board runs at now. */
  tier: QualityTier;
  /** Why (the player's choice, or what 自动 saw). */
  reason: QualityReason;
  reducedMotion: boolean;
}

let choice: QualityChoice = "auto";
let auto: AutoQuality | null = null;
/** This page only: 3D failed (no context / context lost) → 2D until reload or a choice. */
let sessionTier: { tier: QualityTier; reason: QualityReason } | null = null;
let reducedMotion = false;
/** The most the GPU allows on this page (software rendering: low). */
let gpuCap: { tier: Tier3d; reason: QualityReason } | null = null;
let started = false;
let snapshot: QualityState = {
  choice: "auto",
  tier: "high",
  reason: "device",
  reducedMotion: false,
};
const listeners = new Set<() => void>();

function deviceSignals(): DeviceSignals {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return {
    memory: typeof nav.deviceMemory === "number" ? nav.deviceMemory : undefined,
    cores:
      typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency > 0
        ? nav.hardwareConcurrency
        : undefined,
    saveData: nav.connection?.saveData === true,
  };
}

/** The tier the store would run at (also used by tests). */
export function resolveTier(
  c: QualityChoice,
  device: { tier: Tier3d; reason: QualityReason },
  found: AutoQuality | null,
  session: { tier: QualityTier; reason: QualityReason } | null
): { tier: QualityTier; reason: QualityReason } {
  // No WebGL / context lost: 2D whatever was picked (until a reload).
  if (session) return session;
  if (c !== "auto") return { tier: c, reason: "choice" };
  if (found && rank(found.tier) >= rank(device.tier))
    return { tier: found.tier, reason: found.reason };
  return device;
}

function recompute() {
  const device = deviceTier(deviceSignals());
  const { tier, reason } = resolveTier(choice, device, auto, sessionTier);
  const next: QualityState = { choice, tier, reason, reducedMotion };
  if (
    next.choice === snapshot.choice &&
    next.tier === snapshot.tier &&
    next.reason === snapshot.reason &&
    next.reducedMotion === snapshot.reducedMotion
  )
    return;
  snapshot = next;
  for (const fn of listeners) fn();
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  choice = parseQualityChoice(readString(STORAGE_KEYS.boardQuality));
  auto = parseAutoQuality(readJson(STORAGE_KEYS.boardQualityAuto));
  const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  reducedMotion = !!mq?.matches;
  mq?.addEventListener?.("change", () => {
    reducedMotion = mq.matches;
    recompute();
  });
  // The account's settings arrived (prefs-sync) or another tab changed it.
  const reload = () => {
    choice = parseQualityChoice(readString(STORAGE_KEYS.boardQuality));
    recompute();
  };
  window.addEventListener(PREFS_APPLIED_EVENT, (e) => {
    if (
      (e as CustomEvent<string[]>).detail?.includes(STORAGE_KEYS.boardQuality)
    )
      reload();
  });
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEYS.boardQuality) reload();
  });
  recompute();
}

export function getQuality(): QualityState {
  start();
  return snapshot;
}

/** The server render (and the first client render): nothing measured yet. */
export const SERVER_QUALITY: QualityState = {
  choice: "auto",
  tier: "high",
  reason: "device",
  reducedMotion: false,
};

export function subscribeQuality(fn: () => void) {
  start();
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** The player picked a setting (设置 → 画质). */
export function setQualityChoice(next: QualityChoice) {
  start();
  choice = next;
  // A deliberate choice clears this page's fallback (try 3D again).
  sessionTier = null;
  // (「自动」 is written too, so going back to it syncs like any choice.)
  writeString(STORAGE_KEYS.boardQuality, next);
  recompute();
}

/** The highest tier 自动 may use now: what the device and its GPU allow. */
function ceiling(): Tier3d {
  const device = deviceTier(deviceSignals()).tier;
  return gpuCap ? (lowerTier(device, gpuCap.tier) as Tier3d) : device;
}

/**
 * 自动 found a tier (frame times, the GPU): kept on this device. Never
 * above the ceiling; back at the device's own tier, the record goes.
 */
function setAutoTier(tier: QualityTier, reason: QualityReason) {
  const device = deviceTier(deviceSignals()).tier;
  const t = lowerTier(tier, ceiling());
  if (t === device) {
    auto = null;
    removeKey(STORAGE_KEYS.boardQualityAuto);
  } else {
    auto = { tier: t, reason, at: Date.now() };
    writeJson(STORAGE_KEYS.boardQualityAuto, auto);
  }
  recompute();
}

/** The 3D board created its context: a software / blocklisted GPU caps 自动 at low. */
export function reportGpu(g: GpuSignals) {
  start();
  const cap = gpuTier(g);
  gpuCap = cap;
  if (!cap || choice !== "auto") return;
  if (rank(snapshot.tier) < rank(cap.tier)) setAutoTier(cap.tier, cap.reason);
}

/**
 * The 3D board measured its frame times (median ms): 自动 steps down when
 * slow, up (towards the ceiling) when fast. Picked tiers are left alone.
 */
/** The last frame-time reports of this page (tests, the perf scripts). */
export const frameReports: number[] = [];

/** The last report's verdict: a tier changes only when two in a row agree. */
let pending: QualityTier | null = null;

export function reportFrameTimes(medianMs: number) {
  start();
  frameReports.push(Math.round(medianMs * 10) / 10);
  if (frameReports.length > 20) frameReports.shift();
  if (choice !== "auto" || snapshot.tier === "2d") return;
  const next = nextAutoTier(snapshot.tier, medianMs, ceiling());
  if (next === snapshot.tier) {
    pending = null;
    return;
  }
  // One heavy moment (a capture effect, shaders compiling) is not enough:
  // the next report (the next move, a drag) must say the same.
  if (pending !== next) {
    pending = next;
    return;
  }
  pending = null;
  setAutoTier(next, rank(next) > rank(snapshot.tier) ? "slow" : "measured");
}

/** 3D cannot run on this page (no WebGL, the context was lost): 2D until a reload. */
export function reportNo3d(reason: "no-webgl" | "context-lost") {
  start();
  sessionTier = { tier: "2d", reason };
  // No WebGL at all: remember it (the next page does not download three.js).
  if (reason === "no-webgl")
    writeJson(STORAGE_KEYS.boardQualityAuto, {
      tier: "2d",
      reason,
      at: Date.now(),
    } satisfies AutoQuality);
  auto = parseAutoQuality(readJson(STORAGE_KEYS.boardQualityAuto));
  recompute();
}

/** Tests: forget the module state. */
export function resetQualityForTests() {
  started = false;
  choice = "auto";
  auto = null;
  sessionTier = null;
  gpuCap = null;
  pending = null;
  reducedMotion = false;
  snapshot = { ...SERVER_QUALITY };
  listeners.clear();
}
