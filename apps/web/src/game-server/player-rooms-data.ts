/**
 * The record of a PlayerRooms Durable Object (player-rooms.ts): which rooms
 * one person — or one IP — is connected to right now, and which rooms a
 * person created that still wait for an opponent. Plain functions, tested.
 *
 * - Person (`p:<id>`): entries keyed by room code, at most ROOMS_PER_PERSON.
 * - IP (`ip:<ip>`): entries keyed `<code>|<person id>`, at most ROOMS_PER_IP
 *   (generous: families / schools share an address; it stops scripts).
 * - Hosting: rooms created and still waiting, at most WAITING_ROOMS_PER_PERSON.
 *
 * Rooms add an entry when a person's first connection comes in and remove
 * it when their last one goes; every entry also expires on its own
 * (PRESENCE_TTL_MS) so a room that never said goodbye cannot lock anyone out.
 */
import type { PresenceRoom } from "@papergenerals/game";

export interface PresenceEntry {
  until: number;
  seated: boolean;
}

export interface PresenceRecord {
  rooms: Record<string, PresenceEntry>;
  /** Waiting rooms this person created (code → expiry). */
  hosting?: Record<string, number>;
}

/** An entry nobody removed is forgotten after this long. */
export const PRESENCE_TTL_MS = 6 * 60 * 60_000;
/** A created room counts as waiting at most this long (the game starting or the host leaving ends it earlier). */
export const HOSTING_TTL_MS = 2 * 60 * 60_000;
export const ROOMS_PER_IP = 12;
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
  return changed;
}

export const isEmpty = (rec: PresenceRecord) =>
  !Object.keys(rec.rooms).length && !Object.keys(rec.hosting ?? {}).length;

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
  ];
  return times.length ? Math.max(...times) : null;
}
