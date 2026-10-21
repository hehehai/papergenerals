/**
 * Calls into PlayerRooms (player-rooms.ts) from a room or the router: list
 * a person (and their IP) in a room, take them out, read their rooms. Fails
 * open — without the binding, or when the call errors, people get in (the
 * per-room limits still hold).
 */
import {
  type FinishedGame,
  type PresenceRoom,
  ROOMS_PER_PERSON,
} from "@papergenerals/game";
import type { EnterResult, PlayResult } from "./player-rooms-data";
import { ROOMS_PER_IP } from "./player-rooms-data";

type Stub = DurableObjectStub<import("./player-rooms").PlayerRooms>;

function stubOf(env: Env, name: string): Stub | null {
  const ns = (env as Partial<Env>).PLAYER_ROOMS;
  return ns ? ns.get(ns.idFromName(name)) : null;
}

export const personStub = (env: Env, id: string) => stubOf(env, `p:${id}`);
const ipStub = (env: Env, ip: string) => (ip ? stubOf(env, `ip:${ip}`) : null);
const ipKey = (code: string, id: string) => `${code}|${id}`;

export type PresenceVerdict =
  /** `playing`: the person plays a game in that other room (G1). */
  | { ok: true; playing?: string }
  | { ok: false; scope: "person"; rooms: PresenceRoom[]; limit: number }
  | { ok: false; scope: "ip" };

/**
 * List `id` (from `ip`) in room `code`: refused when the person is already
 * in ROOMS_PER_PERSON other rooms, or their IP in ROOMS_PER_IP.
 */
export async function enterRoom(
  env: Env,
  code: string,
  id: string,
  ip: string,
  seated: boolean
): Promise<PresenceVerdict> {
  const person = personStub(env, id);
  const net = ipStub(env, ip);
  try {
    const [p, n] = await Promise.all([
      person?.enter(code, seated, ROOMS_PER_PERSON, id) as
        | Promise<EnterResult & { playing?: string }>
        | undefined,
      net?.enter(ipKey(code, id), seated, ROOMS_PER_IP) as
        | Promise<EnterResult>
        | undefined,
    ]);
    if (p && !p.ok) {
      // Don't hold the IP place for someone who is not coming in.
      if (n?.ok) await net?.leave(ipKey(code, id));
      return { ok: false, scope: "person", rooms: p.rooms, limit: p.limit };
    }
    if (n && !n.ok) {
      if (p?.ok) await person?.leave(code);
      return { ok: false, scope: "ip" };
    }
    if (p?.ok && p.playing) return { ok: true, playing: p.playing };
  } catch (error) {
    console.warn("[presence] enter failed, allowing", error);
  }
  return { ok: true };
}

/**
 * 「一次只下一盘」: a game starts in `code` for `id`. Refused with the room
 * of their other game; fails open (no binding / an error: allowed).
 */
export async function claimGame(
  env: Env,
  id: string,
  code: string
): Promise<PlayResult> {
  try {
    const result = (await personStub(env, id)?.play(id, code)) as
      | PlayResult
      | undefined;
    return result ?? { ok: true };
  } catch (error) {
    console.warn("[presence] play failed, allowing", error);
    return { ok: true };
  }
}

/**
 * The room of the game `id` plays now, if another than `code` (null: none,
 * or PlayerRooms can't be reached — fails open).
 */
export async function gameElsewhere(
  env: Env,
  id: string,
  code: string
): Promise<string | null> {
  try {
    const now = (await personStub(env, id)?.current(id)) as
      | { playing: string | null }
      | undefined;
    return now?.playing && now.playing !== code ? now.playing : null;
  } catch (error) {
    console.warn("[presence] current failed, allowing", error);
    return null;
  }
}

/**
 * The game in `code` is over (or did not start) for `id`; `last`: the
 * result to tell them on the home page (they were not there). Never throws.
 */
export async function releaseGame(
  env: Env,
  id: string,
  code: string,
  last: FinishedGame | null
) {
  try {
    await personStub(env, id)?.finish(code, last);
  } catch (error) {
    console.warn("[presence] finish failed", error);
  }
}

/** Take `id` (listed from `ip`) out of room `code`. Never throws. */
export async function leaveRoom(
  env: Env,
  code: string,
  id: string,
  ip: string
) {
  try {
    await Promise.all([
      personStub(env, id)?.leave(code),
      ipStub(env, ip)?.leave(ipKey(code, id)),
    ]);
  } catch (error) {
    console.warn("[presence] leave failed", error);
  }
}

/** The room stopped waiting for an opponent (game started / host left). Never throws. */
export async function stopHosting(env: Env, hostId: string, code: string) {
  try {
    await personStub(env, hostId)?.unhost(code);
  } catch (error) {
    console.warn("[presence] unhost failed", error);
  }
}
