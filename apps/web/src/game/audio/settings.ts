/**
 * Sound settings: in localStorage, and for signed-in people synced with
 * their account (lib/prefs-sync.ts). A tiny external store so every 🔊
 * popover / settings page stays in sync.
 */
import {
  PREFS_APPLIED_EVENT,
  readJson,
  STORAGE_KEYS,
  writeJson,
} from "@/lib/storage";

/** 教程配音 `tutor`: the little teachers of the lessons (新手教程). */
export type AudioBus = "sfx" | "voice" | "music" | "tutor";
export const AUDIO_BUSES: readonly AudioBus[] = [
  "sfx",
  "voice",
  "music",
  "tutor",
];

export interface BusSetting {
  on: boolean;
  /** 0..1 */
  volume: number;
}

export interface AudioSettings {
  /** Master switch (the one-click mute). */
  enabled: boolean;
  sfx: BusSetting;
  voice: BusSetting;
  music: BusSetting;
  /** 教程配音 (played by the lesson page, not the Web Audio engine). */
  tutor: BusSetting;
  /** 「棋子用经典声音」: ignore other players' custom piece voices. */
  classicVoices: boolean;
  /** 贴图音效: the short sound of a sticker (emote) in rooms. */
  emotes: boolean;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = Object.freeze({
  enabled: true,
  sfx: { on: true, volume: 0.7 },
  voice: { on: true, volume: 0.7 },
  music: { on: true, volume: 0.25 },
  tutor: { on: true, volume: 0.9 },
  classicVoices: false,
  emotes: true,
});

const KEY = STORAGE_KEYS.audio;

const clamp01 = (n: unknown, fallback: number) =>
  typeof n === "number" && Number.isFinite(n)
    ? Math.min(1, Math.max(0, n))
    : fallback;

function sanitizeBus(raw: unknown, def: BusSetting): BusSetting {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<BusSetting>;
  return {
    on: typeof r.on === "boolean" ? r.on : def.on,
    volume: clamp01(r.volume, def.volume),
  };
}

function sanitizeAudioSettings(raw: unknown): AudioSettings {
  const d = DEFAULT_AUDIO_SETTINGS;
  const r = (
    raw && typeof raw === "object" ? raw : {}
  ) as Partial<AudioSettings>;
  return {
    enabled: typeof r.enabled === "boolean" ? r.enabled : d.enabled,
    sfx: sanitizeBus(r.sfx, d.sfx),
    voice: sanitizeBus(r.voice, d.voice),
    music: sanitizeBus(r.music, d.music),
    tutor: sanitizeBus(r.tutor, d.tutor),
    classicVoices:
      typeof r.classicVoices === "boolean" ? r.classicVoices : d.classicVoices,
    emotes: typeof r.emotes === "boolean" ? r.emotes : d.emotes,
  };
}

let current: AudioSettings | null = null;
const listeners = new Set<() => void>();

export function getAudioSettings(): AudioSettings {
  if (current) return current;
  if (typeof window === "undefined") return DEFAULT_AUDIO_SETTINGS;
  current = sanitizeAudioSettings(readJson(KEY));
  return current;
}

export function setAudioSettings(
  next: Partial<AudioSettings> | ((s: AudioSettings) => AudioSettings)
) {
  const prev = getAudioSettings();
  current = sanitizeAudioSettings(
    typeof next === "function" ? next(prev) : { ...prev, ...next }
  );
  // (private mode / quota: settings just won't persist)
  writeJson(KEY, current);
  for (const fn of listeners) fn();
}

export function setBus(bus: AudioBus, patch: Partial<BusSetting>) {
  setAudioSettings((s) => ({ ...s, [bus]: { ...s[bus], ...patch } }));
}

export function subscribeAudioSettings(fn: () => void) {
  listeners.add(fn);
  // Another tab changed them.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    current = null;
    fn();
  };
  // The account's settings arrived (lib/prefs-sync.ts).
  const onApplied = (e: Event) => {
    if (!(e as CustomEvent<string[]>).detail?.includes(KEY)) return;
    current = null;
    fn();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(PREFS_APPLIED_EVENT, onApplied);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PREFS_APPLIED_EVENT, onApplied);
  };
}

/** Effective linear gain of a bus (0 when muted). */
export function busGain(s: AudioSettings, bus: AudioBus) {
  return s.enabled && s[bus].on ? s[bus].volume : 0;
}
