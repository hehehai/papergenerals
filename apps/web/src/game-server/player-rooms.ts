/**
 * PlayerRooms: a tiny Durable Object per person (`p:<id>`) and per IP
 * (`ip:<ip>`) that remembers which rooms they are connected to right now —
 * 「每人同时最多 3 个房间」 (docs/方案-观战.md §5.3) — and which waiting
 * rooms a person created (「同时等人的房间每人最多 3 个」). GameRoom calls
 * it when a person's first connection comes in / their last one goes, the
 * room API when creating a room. The rules are in player-rooms-data.ts.
 *
 * One stored value (`rec`); an alarm at the last expiry forgets everything
 * that nobody removed (rooms that never said goodbye, e.g. after a deploy).
 */
import { DurableObject } from "cloudflare:workers";
import {
  addHosting,
  emptyRecord,
  enter,
  type EnterResult,
  hostingOf,
  isEmpty,
  lastExpiry,
  leave,
  type PresenceRecord,
  prune,
  removeHosting,
  roomsOf,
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

  /** Come into a room (`key`: code, or `<code>|<id>` for IPs). */
  async enter(
    key: string,
    seated: boolean,
    limit: number
  ): Promise<EnterResult> {
    const result = enter(this.rec, key, seated, limit);
    if (result.ok) await this.save();
    return result;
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
