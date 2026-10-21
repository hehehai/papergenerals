/**
 * PlayerRooms: a tiny Durable Object per person (`p:<id>`) and per IP
 * (`ip:<ip>`) that remembers which rooms they are connected to right now —
 * 「每人同时最多 3 个房间」 (docs/方案-观战.md §5.3) — and which waiting
 * rooms a person created (「同时等人的房间每人最多 3 个」). GameRoom calls
 * it when a person's first connection comes in / their last one goes, the
 * room API when creating a room. The rules are in player-rooms-data.ts.
 *
 * Since G1 phase 2 a person's record also holds the game they play now
 * (「一次只下一盘」: rooms write it when a game starts, clear it when it
 * ends; an old entry is checked with its room before it blocks anything)
 * and a result they were not there to see.
 *
 * One stored value (`rec`); an alarm at the last expiry forgets everything
 * that nobody removed (rooms that never said goodbye, e.g. after a deploy).
 */
import type { FinishedGame } from "@papergenerals/game";
import { DurableObject } from "cloudflare:workers";
import {
  addHosting,
  confirmPlaying,
  emptyRecord,
  enter,
  type EnterResult,
  hostingOf,
  isEmpty,
  lastExpiry,
  leave,
  needsCheck,
  type PlayResult,
  playingElsewhere,
  type PresenceRecord,
  prune,
  removeHosting,
  roomsOf,
  seenLast,
  startPlaying,
  stopPlaying,
} from "./player-rooms-data";

const KEY = "rec";

export class PlayerRooms extends DurableObject<Env> {
  private rec: PresenceRecord = emptyRecord();
  private alarmAt: number | null = null;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.rec = (await ctx.storage.get<PresenceRecord>(KEY)) ?? emptyRecord();
      this.alarmAt = await ctx.storage.getAlarm();
    });
  }

  /**
   * Come into a room (`key`: code, or `<code>|<id>` for IPs). For a person
   * (`id` given) the answer also names the game they play in another room
   * (`playing`), if any.
   */
  async enter(
    key: string,
    seated: boolean,
    limit: number,
    id?: string
  ): Promise<EnterResult & { playing?: string }> {
    const result = enter(this.rec, key, seated, limit);
    if (!result.ok) return result;
    const playing = id ? await this.elsewhere(id, key) : null;
    await this.save();
    return playing ? { ...result, playing } : result;
  }

  // ------------------------------------------------------------ 一次只下一盘 (G1)

  /** A game starts in `code` for person `id`: refused (with the room) while another is on. */
  async play(id: string, code: string): Promise<PlayResult> {
    const other = await this.elsewhere(id, code);
    if (other) return { ok: false, code: other };
    const result = startPlaying(this.rec, code);
    await this.save();
    return result;
  }

  /** The game in `code` is over; `last`: tell them the result later (they were away). */
  async finish(code: string, last: FinishedGame | null) {
    if (stopPlaying(this.rec, code, last)) await this.save();
  }

  /** My game in progress (checked with its room when old) and an unseen result. */
  async current(id: string) {
    const playing = await this.elsewhere(id, "");
    if (prune(this.rec)) await this.save();
    return { playing, last: this.rec.last ?? null };
  }

  /** The home page showed the result of `code`. */
  async seen(code: string) {
    if (seenLast(this.rec, code)) await this.save();
  }

  /**
   * The room of the game person `id` plays elsewhere than `code`, or null.
   * An entry not confirmed for PLAYING_CHECK_MS is asked about first (the
   * room may have died without saying the game ended); a room that can't
   * be reached keeps it until PLAYING_TTL_MS (see prune).
   */
  private async elsewhere(id: string, code: string): Promise<string | null> {
    const entry = playingElsewhere(this.rec, code);
    if (!entry) return null;
    if (!needsCheck(entry)) return entry.code;
    const ns = (this.env as Partial<Env>).GAME_ROOM;
    if (!ns) return entry.code;
    try {
      const on = await ns.get(ns.idFromName(entry.code)).seatedInGame(id);
      if (!on) {
        stopPlaying(this.rec, entry.code, null);
        await this.save();
        return null;
      }
      confirmPlaying(this.rec, entry.code);
      await this.save();
    } catch (error) {
      console.warn("[player-rooms] game check failed", error);
    }
    return entry.code;
  }

  async leave(key: string) {
    if (leave(this.rec, key)) await this.save();
  }

  /** The rooms listed now (for the 「离开」 list). */
  async rooms() {
    if (prune(this.rec)) await this.save();
    return roomsOf(this.rec);
  }

  /** Waiting rooms this person created (newest first). */
  async hosting() {
    return hostingOf(this.rec);
  }

  async host(code: string) {
    addHosting(this.rec, code);
    await this.save();
  }

  async unhost(code: string) {
    if (removeHosting(this.rec, code)) await this.save();
  }

  async alarm() {
    this.alarmAt = null;
    prune(this.rec);
    await this.save();
  }

  private async save() {
    const storage = this.ctx.storage;
    if (isEmpty(this.rec)) {
      // Nothing left: forget the object entirely. deleteAll() removes the
      // alarm too (compatibility date ≥ 2026-02-24, wrangler.toml), so no
      // deleteAlarm() first — one row write less each time someone leaves.
      await storage.deleteAll();
      this.alarmAt = null;
      return;
    }
    await storage.put(KEY, this.rec);
    const due = lastExpiry(this.rec);
    // Entries only ever expire later, so one pending alarm is enough;
    // when it fires early it re-arms for the rest.
    if (due !== null && (this.alarmAt === null || this.alarmAt < Date.now())) {
      this.alarmAt = due;
      await storage.setAlarm(due);
    }
  }
}
