/**
 * Who may come into a room (观战 W1, docs/方案-观战.md §5): the watch link
 * never takes a seat, at most SPECTATOR_LIMIT spectators, 「允许观战」, and
 * the bans — the host's 「请出房间」 (until this game ends / the next one
 * starts) and the cool-down after flooding the room. Plain functions on the
 * stored room record; GameRoom (game-room.ts) applies them.
 */
import {
  type RoomDenial,
  type Side,
  SPECTATOR_LIMIT,
} from "@papergenerals/game";
import { type RoomData, seatFor, sideOf } from "./room-data";

/** A person coming in: account / guest id, and the IP of this connection. */
export interface Visitor {
  id: string;
  guest: boolean;
  /** "" when unknown (local dev without cf-connecting-ip). */
  ip: string;
}

/**
 * Someone who may not come back for a while. Kicked: for this round of the
 * room (`untilEnd`: until its game ends, else until the next game starts).
 * Cool-down: until a time. Guests are matched by id **or** by the IPs of
 * their connections when banned (a new guest id from the same network stays
 * out); accounts by id only. IPs stay in this room's storage only while the
 * ban lasts.
 */
export interface Ban {
  id: string;
  ips: string[];
  reason: "kicked" | "cooldown";
  round?: number;
  untilEnd?: boolean;
  until?: number;
}

/** Flooding the room: not back for this long. */
export const COOLDOWN_MS = 5 * 60_000;

/** The host asks `id` to leave now (see Ban). */
export function kickBan(d: RoomData, id: string, ips: string[]): Ban {
  return {
    id,
    ips: [...new Set(ips.filter(Boolean))],
    reason: "kicked",
    round: d.round,
    // Kicked before / during the game: until it ends. After it ended:
    // until the room starts the next one.
    untilEnd: d.status !== "ended",
  };
}

export function cooldownBan(id: string, ips: string[], now = Date.now()): Ban {
  return {
    id,
    ips: [...new Set(ips.filter(Boolean))],
    reason: "cooldown",
    until: now + COOLDOWN_MS,
  };
}

/** Whether a ban still applies to this room as it is now. */
export function banActive(
  ban: Ban,
  d: Pick<RoomData, "round" | "status">,
  now = Date.now()
) {
  if (ban.reason === "cooldown") return (ban.until ?? 0) > now;
  if (ban.round !== d.round) return false;
  return ban.untilEnd ? d.status !== "ended" : true;
}

/** The bans that still apply (stored ones are pruned on save). */
export const liveBans = (d: RoomData, now = Date.now()) =>
  (d.bans ?? []).filter((b) => banActive(b, d, now));

/**
 * The ban that keeps this visitor out, if any. `seated` players are matched
 * by id only (a kicked guest's IP must not lock out the opponent on the
 * same Wi-Fi); everyone else by id, and guests also by IP.
 */
export function banFor(
  d: RoomData,
  who: Visitor,
  seated: boolean,
  now = Date.now()
): Ban | null {
  for (const ban of liveBans(d, now)) {
    if (ban.id === who.id) return ban;
    if (!seated && who.guest && who.ip && ban.ips.includes(who.ip)) return ban;
  }
  return null;
}

export const denialOf = (ban: Ban): RoomDenial =>
  ban.reason === "kicked"
    ? { code: "kicked" }
    : { code: "cooldown", until: ban.until ?? 0 };

export type Admission =
  | { ok: true; role: "player"; side: Side }
  | { ok: true; role: "seat" }
  | { ok: true; role: "spectator" }
  | { ok: false; denied: RoomDenial };

/**
 * May this visitor come in, and as what. `spectators`: ids of the people
 * already watching (connected, not seated — one per person however many
 * pages). `watch`: the watch link (`?watch=1`), never seated.
 */
export function admit(
  d: RoomData,
  who: Visitor,
  {
    watch,
    spectators,
    now = Date.now(),
  }: { watch: boolean; spectators: ReadonlySet<string>; now?: number }
): Admission {
  const side = sideOf(d, who.id);
  const ban = banFor(d, who, !!side, now);
  if (ban) return { ok: false, denied: denialOf(ban) };
  if (side) return { ok: true, role: "player", side };
  if (!watch && seatFor(d, who.id, () => "r"))
    return { ok: true, role: "seat" };
  if (spectators.has(who.id)) return { ok: true, role: "spectator" };
  // The host may always look at their own room.
  if (d.settings.allowSpectators === false && who.id !== d.hostId)
    return { ok: false, denied: { code: "no_spectators" } };
  if (spectators.size >= SPECTATOR_LIMIT)
    return {
      ok: false,
      denied: { code: "spectators_full", limit: SPECTATOR_LIMIT },
    };
  return { ok: true, role: "spectator" };
}

/**
 * The host's 「请出房间」: only the host, only spectators (not seated, not
 * the host). Returns why not, or null when allowed.
 */
export function kickRefusal(
  d: RoomData,
  by: string,
  target: string
): "not_host" | "not_spectator" | null {
  if (!d.hostId || by !== d.hostId) return "not_host";
  if (target === d.hostId || sideOf(d, target)) return "not_spectator";
  return null;
}

/**
 * A spectator's key on the bench (AudienceMember.key): a hash of the room
 * code and the person's id, so guest ids (credentials) never leave the room.
 * 64 bits (two 32-bit FNV-1a passes), base 36.
 */
export function audienceKey(code: string, id: string) {
  const text = `${code}:${id}`;
  let a = 0x811c9dc5;
  let b = 0x01000193 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c ^ (a >>> 7), 0x5bd1e995) >>> 0;
  }
  return a.toString(36) + b.toString(36);
}
