/**
 * Rate limits inside a room (docs/方案-观战.md §6), all plain and in memory
 * (a hibernating room forgets them, which only ever lets someone through):
 * a token bucket per connection for chat and for everything else, cutting
 * connections that keep getting refused; the host's kicks a minute; and
 * the minimum gap between polls. Per-minute limits across rooms are
 * Workers Rate Limiting bindings (router.ts).
 */
import { type ClientMessage, ROOM_POLL_MIN_GAP_MS } from "@papergenerals/game";

/** Refills `perSecond` tokens a second up to `capacity` (the burst). */
export class TokenBucket {
  private tokens: number;
  private at: number;

  constructor(
    private readonly capacity: number,
    private readonly perSecond: number,
    now = Date.now()
  ) {
    this.tokens = capacity;
    this.at = now;
  }

  take(now = Date.now()) {
    this.tokens = Math.min(
      this.capacity,
      this.tokens + (Math.max(0, now - this.at) / 1000) * this.perSecond
    );
    this.at = now;
    if (this.tokens < 1) return false;
    this.tokens -= 1;
    return true;
  }
}

/**
 * Chat (typed lines and quick phrases): 1 a second, bursts of 5. Emotes
 * (bench reactions and chat stickers, 观战 W2): 1 every 3 seconds. Other
 * actions: 10 a second.
 */
export const MESSAGE_LIMITS = {
  chat: { capacity: 5, perSecond: 1 },
  emote: { capacity: 1, perSecond: 1 / 3 },
  other: { capacity: 10, perSecond: 10 },
} as const;
/** This many refused messages within REJECT_WINDOW_MS: cut the connection (and a cool-down). */
export const REJECTS_BEFORE_CUT = 20;
export const REJECT_WINDOW_MS = 60_000;
/** Largest client message (a full custom piece set is the biggest). */
export const MAX_MESSAGE_BYTES = 512 * 1024;

export type MessageKind = keyof typeof MESSAGE_LIMITS;

export const messageKind = (msg: Pick<ClientMessage, "t">): MessageKind =>
  msg.t === "chat" || msg.t === "quick"
    ? "chat"
    : msg.t === "emote"
      ? "emote"
      : "other";

/** The limits of one connection (a socket, or one polling person). */
export class ConnectionLimiter {
  private buckets: Record<MessageKind, TokenBucket>;
  private rejects: number[] = [];

  constructor(now = Date.now()) {
    this.buckets = {
      chat: new TokenBucket(
        MESSAGE_LIMITS.chat.capacity,
        MESSAGE_LIMITS.chat.perSecond,
        now
      ),
      emote: new TokenBucket(
        MESSAGE_LIMITS.emote.capacity,
        MESSAGE_LIMITS.emote.perSecond,
        now
      ),
      other: new TokenBucket(
        MESSAGE_LIMITS.other.capacity,
        MESSAGE_LIMITS.other.perSecond,
        now
      ),
    };
  }

  /** May a message of this kind go through now. */
  allow(kind: MessageKind, now = Date.now()) {
    return this.buckets[kind].take(now);
  }

  /**
   * Count a refused message (too fast, too big, unreadable). True when the
   * connection should be cut: REJECTS_BEFORE_CUT within the window.
   */
  refused(now = Date.now()) {
    this.rejects = this.rejects.filter((t) => now - t < REJECT_WINDOW_MS);
    this.rejects.push(now);
    return this.rejects.length >= REJECTS_BEFORE_CUT;
  }
}

/** At most `limit` events within `windowMs` (e.g. the host's kicks). */
export class SlidingWindow {
  private times: number[] = [];

  constructor(
    private readonly limit: number,
    private readonly windowMs: number
  ) {}

  allow(now = Date.now()) {
    this.times = this.times.filter((t) => now - t < this.windowMs);
    if (this.times.length >= this.limit) return false;
    this.times.push(now);
    return true;
  }
}

/** The host may ask this many spectators to leave a minute. */
export const KICKS_PER_MINUTE = 10;

/**
 * A poll this soon after the person's previous one is refused (429):
 * players 1.5 s, spectators 3 s (clients poll every 5 s).
 */
export function pollTooSoon(
  lastPoll: number | undefined,
  seated: boolean,
  now = Date.now()
) {
  if (lastPoll === undefined) return false;
  const gap = seated
    ? ROOM_POLL_MIN_GAP_MS.player
    : ROOM_POLL_MIN_GAP_MS.spectator;
  return now - lastPoll < gap;
}
