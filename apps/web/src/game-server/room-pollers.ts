/**
 * Clients on the HTTP polling fallback (`GET /state` + `POST /send`), for
 * networks that break WebSockets. Kept in the room's storage on join / leave
 * and on slow polls (≥ 8 s apart, when the object may hibernate in between)
 * — not on every 5 s poll.
 */
import { ROOM_POLL_TIMEOUT_MS } from "@papergenerals/game";
import type { Identity } from "./identity";

export interface Poller {
  identity: Identity;
  /** Last poll or send (presence). */
  lastSeen: number;
  /** Last `GET /state` (the minimum gap between polls); absent in older records. */
  lastPoll?: number;
  /** IP of the latest poll ("" unknown); absent in older records. */
  ip?: string;
}

/** Persist a poller's lastSeen on polls this far apart (slow/hidden polling). */
export const POLL_PERSIST_GAP_MS = 8_000;

const KEY = "pollers";

export class RoomPollers {
  private map = new Map<string, Poller>();

  constructor(private storage: DurableObjectStorage) {}

  /** Load the stored pollers (when the room wakes up). */
  async load() {
    for (const p of (await this.storage.get<Poller[]>(KEY)) ?? [])
      if (p?.identity?.id) this.map.set(p.identity.id, p);
  }

  async save() {
    if (this.map.size) await this.storage.put(KEY, [...this.map.values()]);
    else await this.storage.delete(KEY);
  }

  get size() {
    return this.map.size;
  }

  get(id: string) {
    return this.map.get(id);
  }

  ids() {
    return this.map.keys();
  }

  /** A poll from `identity` now; returns the poller as it was before (if any). */
  seen(identity: Identity, now = Date.now(), ip = "") {
    const prev = this.map.get(identity.id);
    this.map.set(identity.id, { identity, lastSeen: now, lastPoll: now, ip });
    return prev;
  }

  /** Forget one poller (sent away); true if it was there. */
  remove(id: string) {
    return this.map.delete(id);
  }

  /** The pollers polling now. */
  activeOnes(now = Date.now()) {
    return [...this.map.values()].filter((p) =>
      this.active(p.identity.id, now)
    );
  }

  /** Polled recently enough to count as here. */
  active(id: string, now = Date.now()) {
    const p = this.map.get(id);
    return !!p && now - p.lastSeen <= ROOM_POLL_TIMEOUT_MS;
  }

  /** The oldest lastSeen (null: no pollers), for the room alarm. */
  oldest(): number | null {
    if (!this.map.size) return null;
    let oldest = Infinity;
    for (const p of this.map.values()) oldest = Math.min(oldest, p.lastSeen);
    return oldest;
  }

  /** Forget (and return) the pollers that stopped polling. */
  removeGone(now = Date.now()): Poller[] {
    const gone = [...this.map.values()].filter(
      (p) => !this.active(p.identity.id, now)
    );
    for (const p of gone) this.map.delete(p.identity.id);
    return gone;
  }

  clear() {
    this.map.clear();
  }
}
