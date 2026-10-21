/**
 * The record of a PlayerRooms Durable Object (player-rooms.ts): which rooms
 * one person — or one IP — is connected to right now, and which rooms a
 * person created that still wait for an opponent. Plain functions, tested.
 *
 * - Person (`p:<id>`): entries keyed by room code, at most ROOMS_PER_PERSON.
 * - IP (`ip:<ip>`): entries keyed `<code>|<person id>`, at most ROOMS_PER_IP
 *   (generous: families / schools share an address; it stops scripts).
 * - Hosting: rooms created and still waiting, at most WAITING_ROOMS_PER_PERSON.
 * - Playing (G1 phase 2): the one game this person plays now — written when
 *   it starts, cleared when it ends; `last`: a result they have not seen.
 *
 * Rooms add an entry when a person's first connection comes in and remove
 * it when their last one goes; every entry also expires on its own
 * (PRESENCE_TTL_MS) so a room that never said goodbye cannot lock anyone out.
 */
import type { FinishedGame, PresenceRoom } from "@papergenerals/game";

export interface PresenceEntry {
  until: number;
  seated: boolean;
}

/** The game a person plays now (「一次只下一盘」). */
export interface PlayingEntry {
  code: string;
  since: number;
  /** Last time its room confirmed it (when written, or checked: PLAYING_CHECK_MS). */
  checkedAt: number;
}

export interface PresenceRecord {
  rooms: Record<string, PresenceEntry>;
  /** Waiting rooms this person created (code → expiry). */
  hosting?: Record<string, number>;
  /** The game in progress (person records only; absent in older ones). */
  playing?: PlayingEntry;
  /** A game that ended while they were away, not seen yet (§3.D). */
  last?: FinishedGame;
}

/** An entry nobody removed is forgotten after this long. */
export const PRESENCE_TTL_MS = 6 * 60 * 60_000;
/** A created room counts as waiting at most this long (the game starting or the host leaving ends it earlier). */
export const HOSTING_TTL_MS = 2 * 60 * 60_000;
export const ROOMS_PER_IP = 12;
/**
 * 「兜底过期」: a game entry older than this (since its room last confirmed
 * it) is asked about again before it blocks anything; an entry whose room
 * can't be reached at all is forgotten PLAYING_TTL_MS after the last
 * confirmation — a broken room never locks anyone out for long.
 */
export const PLAYING_CHECK_MS = 10 * 60_000;
export const PLAYING_TTL_MS = 12 * 60 * 60_000;
/** An unseen result is kept this long. */
export const LAST_GAME_TTL_MS = 7 * 24 * 60 * 60_000;
export const WAITING_ROOMS_PER_PERSON = 3;

export const emptyRecord = (): PresenceRecord => ({ rooms: {} });

/** Drop expired entries (in place). True if anything changed. */
export function prune(rec: PresenceRecord, now = Date.now()) {
  let changed = false;
  for (const [key, e] of Object.entries(rec.rooms))
    if (e.until <= now) {
      delete rec.rooms[key];
      changed = true;
    }
  for (const [code, until] of Object.entries(rec.hosting ?? {}))
    if (until <= now) {
      delete rec.hosting![code];
      changed = true;
    }
  if (rec.hosting && !Object.keys(rec.hosting).length) delete rec.hosting;
  if (rec.playing && rec.playing.checkedAt + PLAYING_TTL_MS <= now) {
    delete rec.playing;
    changed = true;
  }
  if (rec.last && rec.last.endedAt + LAST_GAME_TTL_MS <= now) {
    delete rec.last;
    changed = true;
  }
  return changed;
}

export const isEmpty = (rec: PresenceRecord) =>
  !Object.keys(rec.rooms).length &&
  !Object.keys(rec.hosting ?? {}).length &&
  !rec.playing &&
  !rec.last;

// ---------------------------------------------------------------- 一次只下一盘

/** The game this person plays in another room than `code` (null: none). */
export function playingElsewhere(
  rec: PresenceRecord,
  code: string,
  now = Date.now()
): PlayingEntry | null {
  prune(rec, now);
  return rec.playing && rec.playing.code !== code ? rec.playing : null;
}

/** The entry should be confirmed with its room before it blocks anything. */
export const needsCheck = (entry: PlayingEntry, now = Date.now()) =>
  now - entry.checkedAt >= PLAYING_CHECK_MS;

export type PlayResult = { ok: true } | { ok: false; code: string };

/**
 * A game starts in room `code`: refused while another game is on (the
 * caller has checked a stale entry with its room and cleared it if over).
 */
export function startPlaying(
  rec: PresenceRecord,
  code: string,
  now = Date.now()
): PlayResult {
  const other = playingElsewhere(rec, code, now);
  if (other) return { ok: false, code: other.code };
  rec.playing = {
    code,
    since: rec.playing?.code === code ? rec.playing.since : now,
    checkedAt: now,
  };
  if (rec.last?.code === code) delete rec.last;
  return { ok: true };
}

/**
 * The game in `code` is over (or never started): clear it, and keep the
 * result to tell when they were not there to see it. True if changed.
 */
export function stopPlaying(
  rec: PresenceRecord,
  code: string,
  last: FinishedGame | null
) {
  let changed = false;
  if (rec.playing?.code === code) {
    delete rec.playing;
    changed = true;
  }
  if (last) {
    rec.last = last;
    changed = true;
  } else if (rec.last?.code === code) {
    // They saw this one end (they were there).
    delete rec.last;
    changed = true;
  }
  return changed;
}

/** The room confirmed the game is still on. */
export function confirmPlaying(
  rec: PresenceRecord,
  code: string,
  now = Date.now()
) {
  if (rec.playing?.code === code) rec.playing.checkedAt = now;
}

/** The result was shown: forget it. True if changed. */
export function seenLast(rec: PresenceRecord, code: string) {
  if (rec.last?.code !== code) return false;
  delete rec.last;
  return true;
}

/** The rooms of a person's record, newest first. */
export function roomsOf(rec: PresenceRecord): PresenceRoom[] {
  return Object.entries(rec.rooms)
    .sort((a, b) => b[1].until - a[1].until)
    .map(([key, e]) => ({ code: key.split("|")[0]!, seated: e.seated }));
}

export type EnterResult =
  | { ok: true }
  | { ok: false; rooms: PresenceRoom[]; limit: number };

/**
 * Come into `key` (a room code, or `<code>|<id>` for IPs). Coming back into
 * a room already listed only refreshes it; a new one beyond `limit` is
 * refused with the list.
 */
export function enter(
  rec: PresenceRecord,
  key: string,
  seated: boolean,
  limit: number,
  now = Date.now()
): EnterResult {
  prune(rec, now);
  if (!rec.rooms[key] && Object.keys(rec.rooms).length >= limit)
    return { ok: false, rooms: roomsOf(rec), limit };
  rec.rooms[key] = {
    until: now + PRESENCE_TTL_MS,
    seated: seated || !!rec.rooms[key]?.seated,
  };
  return { ok: true };
}

export function leave(rec: PresenceRecord, key: string) {
  if (!rec.rooms[key]) return false;
  delete rec.rooms[key];
  return true;
}

/** Waiting rooms this person created (newest first). */
export function hostingOf(rec: PresenceRecord, now = Date.now()) {
  prune(rec, now);
  return Object.entries(rec.hosting ?? {})
    .sort((a, b) => b[1] - a[1])
    .map(([code]) => code);
}

export function addHosting(
  rec: PresenceRecord,
  code: string,
  now = Date.now()
) {
  prune(rec, now);
  rec.hosting = { ...rec.hosting, [code]: now + HOSTING_TTL_MS };
}

export function removeHosting(rec: PresenceRecord, code: string) {
  if (!rec.hosting?.[code]) return false;
  delete rec.hosting[code];
  if (!Object.keys(rec.hosting).length) delete rec.hosting;
  return true;
}

/** When the record may be forgotten entirely (its last expiry). */
export function lastExpiry(rec: PresenceRecord): number | null {
  const times = [
    ...Object.values(rec.rooms).map((e) => e.until),
    ...Object.values(rec.hosting ?? {}),
    ...(rec.playing ? [rec.playing.checkedAt + PLAYING_TTL_MS] : []),
    ...(rec.last ? [rec.last.endedAt + LAST_GAME_TTL_MS] : []),
  ];
  return times.length ? Math.max(...times) : null;
}
