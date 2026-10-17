import {
  MATCH_CLOSE,
  MATCH_PING,
  MATCH_PONG,
  type MatchRequest,
  type MatchServerMessage,
  matchRequestSchema,
  randomRoomCode,
  type RoomSettings,
  TIME_CONTROLS,
} from "@papergenerals/game";
import {
  findPairs,
  type QueueEntry,
  ratingWindow,
} from "@papergenerals/game/matchmaking";
import { DurableObject } from "cloudflare:workers";
import {
  decodeIdentity,
  type Identity,
  IDENTITY_HEADER,
  lookupRating,
} from "./identity";

/** There is one matchmaker for the whole site. */
export const MATCHMAKER_NAME = "global";
/** Header carrying the validated `MatchRequest` from the Worker. */
export const MATCH_REQUEST_HEADER = "x-pg-match";

/**
 * Re-pairing + queue-status tick while anybody is waiting. Joins pair right
 * away; the tick only widens ranked rating windows and refreshes the queue
 * counts, so it can be slow (alarm invocations count as Durable Object
 * requests: 10 s ≈ 8.6k/day if someone is always waiting, vs 43k at 2 s).
 */
const TICK_MS = 10_000;
/** Join/leave status pushes are throttled to one per this interval. */
const STATUS_THROTTLE_MS = 1_000;
const ROOM_CODE_ATTEMPTS = 5;

/**
 * A queue entry. Stored as the socket's attachment, so the queue survives the
 * Durable Object hibernating: the queue *is* the set of open sockets.
 */
interface Ticket extends QueueEntry {
  identity: Identity;
}

interface Waiting {
  ws: WebSocket;
  ticket: Ticket;
}

/**
 * Quick matchmaking ("快速匹配"). Players connect a WebSocket, wait in the
 * queue, and once paired get `{t:"matched", code}` for a freshly initialised
 * GameRoom reserved for the two of them; then the socket is closed.
 *
 * Durable Objects run one event at a time, but awaiting the GameRoom RPC lets
 * other events in. `pending` holds the players currently being placed into a
 * room (set synchronously before the first await) so a concurrent join or
 * alarm can never pair them twice.
 */
export class Matchmaker extends DurableObject<Env> {
  private pending = new Set<string>();
  private lastStatusAt = 0;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    // Keep-alive pings are answered without waking the object up.
    ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair(MATCH_PING, MATCH_PONG)
    );
  }

  // ------------------------------------------------------------ joining

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket")
      return new Response("Expected websocket", { status: 426 });
    const identity = decodeIdentity(request.headers.get(IDENTITY_HEADER));
    const parsed = matchRequestSchema.safeParse(
      safeJson(request.headers.get(MATCH_REQUEST_HEADER))
    );
    if (!identity || !parsed.success)
      return new Response("Bad request", { status: 400 });
    const req: MatchRequest = parsed.data;

    const rating =
      req.mode === "ranked" && !identity.guest
        ? await lookupRating(this.env.DB, identity.id)
        : null;

    // One queue entry per user: a new socket replaces the old one. Searching
    // again for the same thing (e.g. after a reconnect) keeps your place.
    let joinedAt = Date.now();
    for (const old of this.ctx.getWebSockets(identity.id)) {
      const prev = ticketOf(old);
      if (
        prev &&
        old.readyState === WebSocket.OPEN &&
        prev.mode === req.mode &&
        prev.tc === req.tc
      )
        joinedAt = Math.min(joinedAt, prev.joinedAt);
      this.send(old, {
        t: "error",
        code: "replaced",
        message: "你在另一个页面开始了匹配，这里先停下了",
      });
      try {
        old.close(MATCH_CLOSE.replaced, "replaced");
      } catch {
        // already closed
      }
    }

    const pair = new WebSocketPair();
    const [client, server] = [pair[0], pair[1]];
    this.ctx.acceptWebSocket(server, [identity.id]);
    const ticket: Ticket = {
      id: identity.id,
      identity,
      rating,
      mode: req.mode,
      tc: req.tc,
      joinedAt,
    };
    server.serializeAttachment(ticket);

    const waiting = this.waiting();
    this.sendStatus(server, ticket, waiting, Date.now());
    this.pushStatus();
    await this.ensureTick();
    // Pair after the 101 response is on its way (the socket must be open).
    this.ctx.waitUntil(this.pairNow());
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    // Pings are normally auto-answered; anything else is ignored.
    if (raw === MATCH_PING) ws.send(MATCH_PONG);
  }

  async webSocketClose(ws: WebSocket, code: number) {
    this.onLeave(ws, code);
  }

  async webSocketError(ws: WebSocket) {
    this.onLeave(ws, 1011);
  }

  private onLeave(ws: WebSocket, code: number) {
    try {
      ws.close(code === 1005 || code === 1006 ? 1000 : code, "bye");
    } catch {
      // already closed
    }
    // Closed sockets drop out of `waiting()` by themselves.
    this.pushStatus();
  }

  async alarm() {
    if (this.waiting().length === 0) return; // queue empty: the tick stops
    await this.pairNow();
    // Only keep ticking while somebody is still searching.
    if (this.waiting().length > 0)
      await this.ctx.storage.setAlarm(Date.now() + TICK_MS);
    this.pushStatus(true);
  }

  // ------------------------------------------------------------ pairing

  /** Open, queued sockets (one per user), oldest first. */
  private waiting(): Waiting[] {
    const byId = new Map<string, Waiting>();
    for (const ws of this.ctx.getWebSockets()) {
      if (ws.readyState !== WebSocket.OPEN) continue;
      const ticket = ticketOf(ws);
      if (!ticket) continue;
      const prev = byId.get(ticket.id);
      if (!prev || prev.ticket.joinedAt > ticket.joinedAt)
        byId.set(ticket.id, { ws, ticket });
    }
    return [...byId.values()].sort(
      (a, b) => a.ticket.joinedAt - b.ticket.joinedAt
    );
  }

  private socketOf(id: string): Waiting | null {
    return this.waiting().find((w) => w.ticket.id === id) ?? null;
  }

  private async pairNow() {
    const free = this.waiting()
      .map((w) => w.ticket)
      .filter((t) => !this.pending.has(t.id));
    const pairs = findPairs(free, Date.now());
    await Promise.all(pairs.map(([a, b]) => this.place(a, b)));
  }

  /** Create a room for two players and send them there. */
  private async place(a: Ticket, b: Ticket) {
    // Synchronously claim both players before the first await.
    this.pending.add(a.id);
    this.pending.add(b.id);
    let requeue = false;
    try {
      const host = Math.random() < 0.5 ? a : b;
      const settings: RoomSettings = {
        mode: a.mode,
        timeControl: TIME_CONTROLS[a.tc],
        allowCustomPieces: true,
        hostSide: "random",
        listed: false,
      };
      const code = await this.createRoom(settings, host.identity, [a.id, b.id]);

      // Deliver to the players' current sockets: they may have reconnected
      // (same search kept) or left while the room was being created.
      const wa = this.socketOf(a.id);
      const wb = this.socketOf(b.id);
      const same = (w: Waiting | null): w is Waiting =>
        !!w && w.ticket.mode === a.mode && w.ticket.tc === a.tc;
      if (!same(wa) || !same(wb)) {
        // The other one keeps waiting; the unused room expires on its own.
        requeue = true;
        return;
      }
      for (const w of [wa, wb]) {
        this.send(w.ws, { t: "matched", code });
        try {
          w.ws.close(MATCH_CLOSE.matched, "matched");
        } catch {
          // already closed
        }
      }
    } catch (error) {
      // Both stay in the queue (their sockets are still open) and are retried
      // on the next tick.
      console.error("matchmaking: could not create a room", error);
    } finally {
      this.pending.delete(a.id);
      this.pending.delete(b.id);
    }
    if (requeue) await this.pairNow();
  }

  private async createRoom(
    settings: RoomSettings,
    host: Identity,
    reserved: string[]
  ): Promise<string> {
    for (let attempt = 0; attempt < ROOM_CODE_ATTEMPTS; attempt++) {
      const code = randomRoomCode(attempt < 3 ? 4 : 5);
      const stub = this.env.GAME_ROOM.get(this.env.GAME_ROOM.idFromName(code));
      try {
        await stub.init(code, settings, host, { reserved, requireNew: true });
        return code;
      } catch (error) {
        if (!(error instanceof Error) || !error.message.includes("room_in_use"))
          throw error;
      }
    }
    throw new Error("no free room code");
  }

  private async ensureTick() {
    if ((await this.ctx.storage.getAlarm()) === null)
      await this.ctx.storage.setAlarm(Date.now() + TICK_MS);
  }

  // ------------------------------------------------------------ status

  /** Tell everyone how many are searching (throttled unless forced). */
  private pushStatus(force = false) {
    const now = Date.now();
    if (!force && now - this.lastStatusAt < STATUS_THROTTLE_MS) return; // the next tick catches up
    this.lastStatusAt = now;
    const waiting = this.waiting();
    for (const { ws, ticket } of waiting)
      this.sendStatus(ws, ticket, waiting, now);
  }

  private sendStatus(
    ws: WebSocket,
    ticket: Ticket,
    waiting: Waiting[],
    now: number
  ) {
    const elapsedMs = now - ticket.joinedAt;
    this.send(ws, {
      t: "queue",
      waiting: waiting.length,
      sameQueue: waiting.filter(
        (w) => w.ticket.mode === ticket.mode && w.ticket.tc === ticket.tc
      ).length,
      elapsedMs,
      ratingWindow: ticket.mode === "ranked" ? ratingWindow(elapsedMs) : null,
    });
  }

  private send(ws: WebSocket, msg: MatchServerMessage) {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // socket already closed
    }
  }
}

function ticketOf(ws: WebSocket): Ticket | null {
  try {
    return (ws.deserializeAttachment() as Ticket | null) ?? null;
  } catch {
    return null;
  }
}

function safeJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
