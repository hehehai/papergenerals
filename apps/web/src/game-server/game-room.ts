import { createDb, eq, inArray } from "@papergenerals/db";
import { openRooms } from "@papergenerals/db/schema/rooms";
import { games, userRatings } from "@papergenerals/db/schema/game";
import {
  type ChatLine,
  type ClientMessage,
  type Clocks,
  clientMessageSchema,
  DEFAULT_RATING,
  type EndReason,
  type GameResult,
  type Move,
  type PieceSetDesigns,
  type PlayerInfo,
  type RatingChange,
  ROOM_PING,
  ROOM_POLL_TIMEOUT_MS,
  ROOM_PONG,
  type RoomPollResponse,
  type RoomSettings,
  type RoomState,
  roomSettingsSchema,
  rateGame,
  type ServerMessage,
  type Side,
  other,
  XiangqiGame,
} from "@papergenerals/game";
import { DurableObject } from "cloudflare:workers";
import {
  decodeIdentity,
  type Identity,
  IDENTITY_HEADER,
  lookupRating,
} from "./identity";

export { type Identity, IDENTITY_HEADER };

/** Extra options for `GameRoom.init` (used by quick matchmaking). */
export interface RoomInitOptions {
  /** Only these user ids may take a seat; everyone else spectates. */
  reserved?: string[];
  /** Fail with `room_in_use` if anything already lives under this code. */
  requireNew?: boolean;
}

interface Seat extends Identity {
  rating: number | null;
}

interface Attachment {
  identity: Identity;
}

/** Where a reply goes: a WebSocket, or the body of an HTTP (polling) response. */
interface Conn {
  send(msg: ServerMessage): void;
}

/** A client on the HTTP polling fallback (`GET /state` + `POST /send`). */
interface Poller {
  identity: Identity;
  lastSeen: number;
}

interface Persisted {
  code: string;
  hostId: string | null;
  settings: RoomSettings;
  status: RoomState["status"];
  seats: Record<Side, Seat | null>;
  moves: Move[];
  clocks: Clocks | null;
  result: GameResult | null;
  reason: EndReason | null;
  ratingChange: RatingChange | null;
  designs: Record<Side, PieceSetDesigns | null>;
  drawOffer: Side | null;
  rematch: Record<Side, boolean>;
  round: number;
  startedAt: number | null;
  chat: ChatLine[];
  /** When a seated player disconnected mid-game: deadline to come back. */
  awayDeadline: Record<Side, number | null>;
  createdAt: number;
  /** Non-playing rooms are forgotten at this time if nobody is connected. */
  expiresAt?: number;
  /** Matched rooms: the two players allowed to sit (absent for normal rooms). */
  reserved?: string[] | null;
  /** Whether this room currently has a row in the public room list (D1). */
  inDirectory?: boolean;
}

const RECONNECT_GRACE_MS = 90_000;
/** Chat throttle per player: at most one line a second and 20 a minute. */
const CHAT_MIN_INTERVAL_MS = 1_000;
const CHAT_PER_MINUTE = 20;
const CHAT_HISTORY = 30;
/** Empty rooms are forgotten after a day. */
const ROOM_TTL_MS = 24 * 60 * 60_000;
/**
 * While polling clients exist, the room alarm re-checks them this often
 * (alarm-driven, not a timer: timers keep a Durable Object out of hibernation
 * and bill duration the whole time).
 */
const POLL_SWEEP_MS = 30_000;
/** Persist a poller's lastSeen on polls this far apart (slow/hidden polling). */
const POLL_PERSIST_GAP_MS = 8_000;

export const ROOM_HEADER = "x-pg-room";

export class GameRoom extends DurableObject<Env> {
  private data: Persisted | null = null;
  private game = new XiangqiGame();
  /**
   * Polling clients. Persisted on join/leave and on slow polls (≥ 8 s apart,
   * when the object may hibernate in between) — not on every 5 s poll.
   */
  private pollers = new Map<string, Poller>();
  /** Recent chat timestamps per player (throttle; reset by hibernation). */
  private chatTimes = new Map<string, number[]>();
  /** The pending alarm as last set by us (null after it fired / on wake-up). */
  private alarmAt: number | null = null;
  /** Since this instance woke up (dev diagnostics, see debugInfo). */
  private wsMessages = 0;
  private alarmWrites = 0;
  private saves = 0;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    // Keep-alive pings are answered by the runtime without waking the room.
    ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair(ROOM_PING, ROOM_PONG)
    );
    ctx.blockConcurrencyWhile(async () => {
      this.data = (await ctx.storage.get<Persisted>("room")) ?? null;
      if (this.data) this.game = XiangqiGame.fromMoves(this.data.moves);
      for (const p of (await ctx.storage.get<Poller[]>("pollers")) ?? [])
        if (p?.identity?.id) this.pollers.set(p.identity.id, p);
    });
  }

  // ------------------------------------------------------------ RPC (from the Worker / API)

  /** Create the room with settings. Fails if a game already started here. */
  async init(
    code: string,
    settings: RoomSettings,
    host: Identity,
    options: RoomInitOptions = {}
  ) {
    if (
      this.data &&
      (options.requireNew ||
        this.data.status !== "waiting" ||
        this.data.moves.length)
    )
      throw new Error("room_in_use");
    this.data = this.fresh(code, roomSettingsSchema.parse(settings), host.id);
    if (options.reserved?.length) this.data.reserved = [...options.reserved];
    await this.save();
    await this.scheduleAlarm();
    return { code };
  }

  /**
   * Dev diagnostics (`GET /api/rooms/:code/debug`, development only): shows
   * that keep-alive pings never reach `webSocketMessage`.
   */
  async debugInfo() {
    const sockets = this.ctx.getWebSockets();
    const autoResponses = sockets
      .map((ws) => this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime())
      .filter((t): t is number => typeof t === "number");
    return {
      wsMessages: this.wsMessages,
      alarmWrites: this.alarmWrites,
      saves: this.saves,
      sockets: sockets.length,
      pollers: this.pollers.size,
      lastAutoResponseAt: autoResponses.length
        ? Math.max(...autoResponses)
        : null,
      alarmAt: await this.ctx.storage.getAlarm(),
    };
  }

  async summary() {
    const d = this.data;
    if (!d) return null;
    return {
      code: d.code,
      status: d.status,
      settings: d.settings,
      players: this.playerInfos(),
    };
  }

  // ------------------------------------------------------------ WebSocket / HTTP

  async fetch(request: Request): Promise<Response> {
    const identity = decodeIdentity(request.headers.get(IDENTITY_HEADER));
    const code = request.headers.get(ROOM_HEADER);
    if (!identity || !code) return new Response("Bad request", { status: 400 });
    const { pathname } = new URL(request.url);
    const websocket = request.headers.get("Upgrade") === "websocket";
    const action = websocket
      ? "ws"
      : pathname.endsWith("/state") && request.method === "GET"
        ? "state"
        : pathname.endsWith("/send") && request.method === "POST"
          ? "send"
          : null;
    if (!action) return new Response("Expected websocket", { status: 426 });

    if (!this.data) {
      if (action === "send")
        return Response.json({ error: "房间不存在" }, { status: 404 });
      // Opening an unknown code creates a private friendly room hosted by the visitor.
      this.data = this.fresh(
        code,
        roomSettingsSchema.parse({ listed: false }),
        identity.id
      );
      await this.save();
      await this.scheduleAlarm();
    }
    if (action === "state") return this.pollState(identity);
    if (action === "send") return this.pollSend(identity, request);

    const pair = new WebSocketPair();
    const [client, server] = [pair[0], pair[1]];
    this.ctx.acceptWebSocket(server, [identity.id]);
    server.serializeAttachment({ identity } satisfies Attachment);

    const notice = await this.seat(identity);
    await this.save();
    this.send(server, { t: "state", state: this.stateFor(identity) });
    if (notice)
      this.send(server, { t: "error", code: "notice", message: notice });
    this.broadcastPresence();
    if (this.data.status === "playing") await this.scheduleAlarm();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    this.wsMessages++;
    // Normally auto-answered (see constructor); never treat it as a message.
    if (raw === ROOM_PING) return void ws.send(ROOM_PONG);
    const { identity } = ws.deserializeAttachment() as Attachment;
    const msg = parseClientMessage(
      typeof raw === "string" ? raw : new TextDecoder().decode(raw)
    );
    const conn: Conn = { send: (m) => this.send(ws, m) };
    if (!msg)
      return conn.send({
        t: "error",
        code: "bad_message",
        message: "无法识别的消息",
      });
    await this.handleMessage(conn, identity, msg);
  }

  // ------------------------------------------------------------ HTTP polling fallback

  /**
   * `GET /api/rooms/:code/state` — compatibility mode for networks that break
   * WebSockets. The client polls every ~5 s; the first poll seats the player
   * like opening a socket does. No push channel: replies are the full state.
   */
  private async pollState(identity: Identity): Promise<Response> {
    const messages: ServerMessage[] = [];
    const now = Date.now();
    const prev = this.pollers.get(identity.id);
    this.pollers.set(identity.id, { identity, lastSeen: now });
    if (!prev) {
      const notice = await this.seat(identity);
      await this.save();
      await this.savePollers();
      if (notice)
        messages.push({ t: "error", code: "notice", message: notice });
      this.broadcastPresence();
      await this.scheduleAlarm(); // starts the poller sweep
    } else if (now - prev.lastSeen >= POLL_PERSIST_GAP_MS) {
      // Slow polling (hidden tab / ended game): the object may hibernate
      // between polls and lose memory, so keep lastSeen in storage too.
      await this.savePollers();
    }
    return this.pollResponse(identity, messages);
  }

  /** `POST /api/rooms/:code/send` — one client message, same rules as the socket. */
  private async pollSend(
    identity: Identity,
    request: Request
  ): Promise<Response> {
    const poller = this.pollers.get(identity.id);
    if (!poller)
      return Response.json(
        { error: "请先进入房间（GET /state）" },
        { status: 409 }
      );
    poller.lastSeen = Date.now();
    const msg = parseClientMessage(await request.text());
    const messages: ServerMessage[] = [];
    if (!msg)
      messages.push({
        t: "error",
        code: "bad_message",
        message: "无法识别的消息",
      });
    else if (msg.t !== "ping")
      await this.handleMessage(
        { send: (m) => messages.push(m) },
        identity,
        msg
      );
    const limited = messages.some(
      (m) => m.t === "error" && m.code === "rate_limited"
    );
    return this.pollResponse(identity, messages, limited ? 429 : 200);
  }

  private pollResponse(
    identity: Identity,
    messages: ServerMessage[],
    status = 200
  ): Response {
    const body: RoomPollResponse = {
      state: this.stateFor(identity),
      chat: this.data!.chat,
      messages,
    };
    return Response.json(body, {
      status,
      headers: { "cache-control": "no-store" },
    });
  }

  private activePoller(id: string, now = Date.now()) {
    const p = this.pollers.get(id);
    return !!p && now - p.lastSeen <= ROOM_POLL_TIMEOUT_MS;
  }

  /**
   * Polling clients that stopped polling leave like a closed socket. Runs from
   * the room alarm (every ~30 s while pollers exist); presence in states is
   * computed live from lastSeen, so only the push to socket clients and the
   * seat/grace bookkeeping wait for the sweep.
   */
  private async sweepPollers() {
    const now = Date.now();
    const gone = [...this.pollers.values()].filter(
      (p) => !this.activePoller(p.identity.id, now)
    );
    if (!gone.length) return;
    for (const p of gone) this.pollers.delete(p.identity.id);
    await this.savePollers();
    for (const p of gone) await this.onGone(p.identity);
  }

  private async savePollers() {
    if (this.pollers.size)
      await this.ctx.storage.put("pollers", [...this.pollers.values()]);
    else await this.ctx.storage.delete("pollers");
  }

  // ------------------------------------------------------------ client messages

  private async handleMessage(
    conn: Conn,
    identity: Identity,
    msg: ClientMessage
  ) {
    if (msg.t === "ping") {
      conn.send({ t: "pong", at: msg.at ?? 0, serverTime: Date.now() });
      return;
    }
    const d = this.data;
    if (!d) return;
    const side = this.sideOf(identity.id);

    switch (msg.t) {
      case "move": {
        if (!side || d.status !== "playing")
          return this.reject(conn, "not_playing", "现在不能走棋");
        if (msg.ply !== this.game.moves.length)
          return this.reject(conn, "stale", "棋局已更新", identity);
        const now = Date.now();
        if (d.clocks && this.flagged(now)) {
          await this.checkDeadlines();
          return;
        }
        const res = this.game.play({ from: msg.from, to: msg.to }, side);
        if (!res.ok)
          return this.reject(conn, res.error, "这步棋不合规则", identity);
        d.moves.push({ from: msg.from, to: msg.to });
        d.drawOffer = null;
        if (d.clocks && d.settings.timeControl) {
          d.clocks[side] -= now - (d.clocks.since ?? now);
          d.clocks[side] += d.settings.timeControl.incrementMs;
          d.clocks.since = now;
        }
        this.broadcast({
          t: "moved",
          move: res.record,
          ply: this.game.moves.length,
          clocks: d.clocks,
          serverTime: now,
        });
        if (this.game.over)
          await this.end(this.game.result!, this.game.reason!);
        else {
          await this.save();
          await this.scheduleAlarm();
        }
        return;
      }
      case "resign":
        if (side && d.status === "playing")
          await this.end(other(side), "resign");
        return;
      case "draw_offer":
        if (!side || d.status !== "playing" || d.drawOffer) return;
        d.drawOffer = side;
        await this.save();
        this.broadcast({ t: "draw_offer", from: side });
        return;
      case "draw_answer":
        if (!side || d.status !== "playing" || d.drawOffer !== other(side))
          return;
        if (msg.accept) await this.end("draw", "agreement");
        else {
          d.drawOffer = null;
          await this.save();
          this.broadcast({ t: "draw_declined", by: side });
        }
        return;
      case "rematch": {
        if (!side || d.status !== "ended") return;
        d.rematch[side] = true;
        if (d.rematch.r && d.rematch.b) this.startRematch();
        await this.save();
        this.broadcastState();
        return;
      }
      case "chat": {
        if (!this.allowChat(identity.id))
          return this.reject(
            conn,
            "rate_limited",
            "说话太快啦，歇一会儿再发吧"
          );
        const line: ChatLine = {
          from: side,
          name: identity.name,
          text: msg.text,
          at: Date.now(),
        };
        d.chat = [...d.chat, line].slice(-CHAT_HISTORY);
        await this.save();
        this.broadcast({ t: "chat", line });
        return;
      }
      case "designs":
        if (!side) return;
        if (!d.settings.allowCustomPieces)
          return this.reject(conn, "custom_disabled", "这个房间只允许经典棋子");
        d.designs[side] = msg.designs;
        await this.save();
        this.broadcast({ t: "designs", side, designs: msg.designs });
        return;
    }
  }

  async webSocketClose(ws: WebSocket) {
    await this.onLeave(ws);
  }

  async webSocketError(ws: WebSocket) {
    await this.onLeave(ws);
  }

  /** Simple per-player chat throttle (no Rate Limiting binding needed). */
  private allowChat(id: string) {
    const now = Date.now();
    const recent = (this.chatTimes.get(id) ?? []).filter(
      (t) => now - t < 60_000
    );
    const last = recent[recent.length - 1];
    if (
      (last !== undefined && now - last < CHAT_MIN_INTERVAL_MS) ||
      recent.length >= CHAT_PER_MINUTE
    ) {
      this.chatTimes.set(id, recent);
      return false;
    }
    recent.push(now);
    this.chatTimes.set(id, recent);
    return true;
  }

  /**
   * The room's single alarm: clock flags and reconnect deadlines while
   * playing, poller sweeps while pollers exist, and the idle TTL otherwise.
   */
  async alarm() {
    this.alarmAt = null; // fired
    const d = this.data;
    if (!d) return;
    await this.sweepPollers();
    if (d.status === "playing") await this.checkDeadlines();
    else if (Date.now() >= (d.expiresAt ?? 0)) {
      // Idle room: forget it if nobody is connected.
      if (this.ctx.getWebSockets().length === 0 && this.pollers.size === 0) {
        await this.syncDirectory(true);
        await this.ctx.storage.deleteAll();
        this.alarmAt = null;
        this.data = null;
        this.game = new XiangqiGame();
        this.pollers.clear();
        return;
      }
      d.expiresAt = Date.now() + ROOM_TTL_MS;
      await this.save();
    }
    await this.scheduleAlarm();
  }

  // ------------------------------------------------------------ seating

  private fresh(
    code: string,
    settings: RoomSettings,
    hostId: string
  ): Persisted {
    return {
      code,
      hostId,
      settings,
      status: "waiting",
      seats: { r: null, b: null },
      moves: [],
      clocks: null,
      result: null,
      reason: null,
      ratingChange: null,
      designs: { r: null, b: null },
      drawOffer: null,
      rematch: { r: false, b: false },
      round: 1,
      startedAt: null,
      chat: [],
      awayDeadline: { r: null, b: null },
      createdAt: Date.now(),
      expiresAt: Date.now() + ROOM_TTL_MS,
    };
  }

  /** Seat the visitor if possible. Returns a notice for the visitor, if any. */
  private async seat(identity: Identity): Promise<string | null> {
    const d = this.data!;
    const existing = this.sideOf(identity.id);
    if (existing) {
      d.awayDeadline[existing] = null;
      return null;
    }
    if (d.status !== "waiting") return null; // spectator
    if (d.reserved?.length && !d.reserved.includes(identity.id))
      return "这是快速匹配的对局，你现在是观战者";
    if (d.settings.mode === "ranked" && identity.guest)
      return "积分赛需要登录后才能入座，你现在是观战者";

    const rating = identity.guest
      ? null
      : await lookupRating(this.env.DB, identity.id);
    const seat: Seat = { ...identity, rating };
    let side: Side | null = null;
    const coin = (): Side => (Math.random() < 0.5 ? "r" : "b");
    if (identity.id === d.hostId) {
      const pref = d.settings.hostSide;
      side = pref === "random" ? coin() : pref;
      if (d.seats[side]) side = d.seats[other(side)] ? null : other(side);
    } else if (!d.seats.r && !d.seats.b) {
      // The host has not arrived yet: keep their preferred side free. In a
      // matched room with a random side, whoever arrives first flips the coin
      // (the host then takes whichever seat is left).
      const hostPref =
        d.settings.hostSide === "random" && d.reserved?.length
          ? coin()
          : d.settings.hostSide === "b"
            ? "b"
            : "r";
      side = other(hostPref);
    } else if (!d.seats.r) side = "r";
    else if (!d.seats.b) side = "b";
    if (!side) return null;
    d.seats[side] = seat;
    if (d.seats.r && d.seats.b) this.startGame();
    return null;
  }

  private startGame() {
    const d = this.data!;
    const now = Date.now();
    this.game = new XiangqiGame();
    d.moves = [];
    d.status = "playing";
    d.startedAt = now;
    d.result = null;
    d.reason = null;
    d.ratingChange = null;
    d.drawOffer = null;
    d.rematch = { r: false, b: false };
    d.awayDeadline = { r: null, b: null };
    const tc = d.settings.timeControl;
    d.clocks = tc ? { r: tc.initialMs, b: tc.initialMs, since: now } : null;
  }

  private startRematch() {
    const d = this.data!;
    d.seats = { r: d.seats.b, b: d.seats.r };
    d.designs = { r: d.designs.b, b: d.designs.r };
    d.round += 1;
    this.startGame();
    // Re-attach sockets' sides happens implicitly via sideOf(identity.id).
    void this.scheduleAlarm();
  }

  private sideOf(id: string): Side | null {
    const d = this.data;
    if (!d) return null;
    if (d.seats.r?.id === id) return "r";
    if (d.seats.b?.id === id) return "b";
    return null;
  }

  private async onLeave(ws: WebSocket) {
    const { identity } = ws.deserializeAttachment() as Attachment;
    await this.onGone(identity, ws);
  }

  /** A socket closed or a poller timed out: free the seat or start the grace period. */
  private async onGone(identity: Identity, ws?: WebSocket) {
    const d = this.data;
    if (!d) return;
    const stillHere =
      this.activePoller(identity.id) ||
      this.ctx
        .getWebSockets(identity.id)
        .some((s) => s !== ws && s.readyState === WebSocket.OPEN);
    if (stillHere) return;
    const side = this.sideOf(identity.id);
    if (side && d.status === "playing") {
      d.awayDeadline[side] = Date.now() + RECONNECT_GRACE_MS;
      await this.save();
      await this.scheduleAlarm();
    } else if (side && d.status === "waiting") {
      d.seats[side] = null; // free the seat before the game starts
      await this.save();
    }
    this.broadcastPresence(ws);
  }

  // ------------------------------------------------------------ clocks & deadlines

  private flagged(now: number): Side | null {
    const c = this.data?.clocks;
    if (!c || c.since === null) return null;
    const side = this.game.turn;
    return c[side] - (now - c.since) <= 0 ? side : null;
  }

  private async checkDeadlines() {
    const d = this.data!;
    const now = Date.now();
    const flag = this.flagged(now);
    if (flag) {
      d.clocks![flag] = 0;
      d.clocks!.since = now;
      return this.end(other(flag), "timeout");
    }
    for (const side of ["r", "b"] as const) {
      const deadline = d.awayDeadline[side];
      if (deadline && now >= deadline) return this.end(other(side), "abandon");
    }
  }

  /** Arm the one alarm for the earliest thing due (see `alarm`). */
  private async scheduleAlarm() {
    const d = this.data;
    if (!d) return;
    const times: number[] = [];
    if (d.status === "playing") {
      if (d.clocks?.since != null)
        times.push(d.clocks.since + d.clocks[this.game.turn] + 50);
      for (const t of Object.values(d.awayDeadline)) if (t) times.push(t + 50);
    } else times.push(d.expiresAt ?? Date.now() + ROOM_TTL_MS);
    if (this.pollers.size) {
      const oldest = Math.min(
        ...[...this.pollers.values()].map((p) => p.lastSeen)
      );
      times.push(
        Math.max(
          oldest + ROOM_POLL_TIMEOUT_MS + 500,
          Date.now() + POLL_SWEEP_MS
        )
      );
    }
    if (times.length) await this.armAlarm(Math.min(...times));
  }

  /**
   * One alarm at a time, only ever moved earlier. An alarm that fires before
   * anything is due just re-arms (see `alarm`), so after a move we usually
   * keep the pending alarm instead of rewriting it: every setAlarm() is a
   * storage row write (Workers Free: 100k/day), an early wake-up costs one
   * request every few minutes.
   */
  private async armAlarm(at: number) {
    const pending = this.alarmAt;
    if (pending !== null && pending <= at && pending > Date.now()) return;
    this.alarmAt = at;
    this.alarmWrites++;
    await this.ctx.storage.setAlarm(at);
  }

  // ------------------------------------------------------------ ending

  private async end(result: GameResult, reason: EndReason) {
    const d = this.data!;
    if (d.status !== "playing") return;
    const now = Date.now();
    if (d.clocks?.since != null) {
      d.clocks[this.game.turn] = Math.max(
        0,
        d.clocks[this.game.turn] - (now - d.clocks.since)
      );
      d.clocks.since = null;
    }
    d.status = "ended";
    d.result = result;
    d.reason = reason;
    d.drawOffer = null;
    d.awayDeadline = { r: null, b: null };
    d.expiresAt = now + ROOM_TTL_MS;
    try {
      d.ratingChange = await this.record(result, reason, now);
    } catch (error) {
      console.error("Failed to record game", error);
    }
    await this.save();
    this.broadcast({
      t: "ended",
      result,
      reason,
      ratingChange: d.ratingChange,
    });
    this.broadcastState();
    await this.scheduleAlarm();
  }

  /** Persist the game to D1 and update ratings for ranked games. */
  private async record(
    result: GameResult,
    reason: EndReason,
    now: number
  ): Promise<RatingChange | null> {
    const d = this.data!;
    const red = d.seats.r;
    const black = d.seats.b;
    if (!red || !black) return null;
    const registered = [red, black].filter((s) => !s.guest);
    if (registered.length === 0 || d.moves.length === 0) return null;

    const db = createDb(this.env.DB);
    let change: RatingChange | null = null;
    const ranked =
      d.settings.mode === "ranked" &&
      !red.guest &&
      !black.guest &&
      d.moves.length >= 2;

    if (ranked) {
      const rows = await db
        .select()
        .from(userRatings)
        .where(inArray(userRatings.userId, [red.id, black.id]));
      const get = (id: string) =>
        rows.find((r) => r.userId === id) ?? {
          ...DEFAULT_RATING,
          games: 0,
          wins: 0,
          losses: 0,
          draws: 0,
        };
      const rr = get(red.id);
      const br = get(black.id);
      const score = result === "r" ? 1 : result === "b" ? 0 : 0.5;
      const [nr, nb] = rateGame(rr, br, score);
      const upsert = async (
        id: string,
        before: typeof rr,
        after: typeof nr,
        s: number
      ) => {
        const values = {
          rating: after.rating,
          rd: after.rd,
          volatility: after.volatility,
          games: before.games + 1,
          wins: before.wins + (s === 1 ? 1 : 0),
          losses: before.losses + (s === 0 ? 1 : 0),
          draws: before.draws + (s === 0.5 ? 1 : 0),
        };
        await db
          .insert(userRatings)
          .values({ userId: id, ...values })
          .onConflictDoUpdate({ target: userRatings.userId, set: values });
      };
      await upsert(red.id, rr, nr, score);
      await upsert(black.id, br, nb, 1 - score);
      change = {
        r: { before: rr.rating, after: nr.rating },
        b: { before: br.rating, after: nb.rating },
      };
      red.rating = nr.rating;
      black.rating = nb.rating;
    }

    await db.insert(games).values({
      id: crypto.randomUUID(),
      roomCode: d.code,
      round: d.round,
      mode: ranked ? "ranked" : "friendly",
      redUserId: red.guest ? null : red.id,
      blackUserId: black.guest ? null : black.id,
      redName: red.name,
      blackName: black.name,
      result,
      reason,
      moves: d.moves.map(
        (m) =>
          [m.from[0], m.from[1], m.to[0], m.to[1]] as [
            number,
            number,
            number,
            number,
          ]
      ),
      plyCount: d.moves.length,
      redRatingBefore: change?.r?.before ?? null,
      redRatingAfter: change?.r?.after ?? null,
      blackRatingBefore: change?.b?.before ?? null,
      blackRatingAfter: change?.b?.after ?? null,
      startedAt: new Date(d.startedAt ?? now),
      endedAt: new Date(now),
    });
    return change;
  }

  // ------------------------------------------------------------ messaging

  private playerInfos(): Record<Side, PlayerInfo | null> {
    const d = this.data!;
    const connected = (id: string) =>
      this.activePoller(id) ||
      this.ctx.getWebSockets(id).some((s) => s.readyState === WebSocket.OPEN);
    const info = (s: Seat | null): PlayerInfo | null =>
      s && {
        id: s.id,
        name: s.name,
        image: s.image,
        guest: s.guest,
        rating: s.rating,
        connected: connected(s.id),
      };
    return { r: info(d.seats.r), b: info(d.seats.b) };
  }

  private spectatorCount() {
    const d = this.data!;
    const seated = new Set([d.seats.r?.id, d.seats.b?.id]);
    const ids = new Set(
      this.ctx
        .getWebSockets()
        .filter((s) => s.readyState === WebSocket.OPEN)
        .map((s) => (s.deserializeAttachment() as Attachment).identity.id)
    );
    for (const id of this.pollers.keys())
      if (this.activePoller(id)) ids.add(id);
    return [...ids].filter((id) => !seated.has(id)).length;
  }

  private stateFor(identity: Identity): RoomState {
    const d = this.data!;
    return {
      code: d.code,
      settings: d.settings,
      status: d.status,
      players: this.playerInfos(),
      spectators: this.spectatorCount(),
      moves: this.game.moves,
      clocks: d.clocks,
      result: d.result,
      reason: d.reason,
      ratingChange: d.ratingChange,
      designs: d.designs,
      drawOffer: d.drawOffer,
      rematch: d.rematch,
      round: d.round,
      you: { side: this.sideOf(identity.id), id: identity.id },
      serverTime: Date.now(),
    };
  }

  private send(ws: WebSocket, msg: ServerMessage) {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // socket already closed
    }
  }

  private broadcast(msg: ServerMessage, except?: WebSocket) {
    const text = JSON.stringify(msg);
    for (const ws of this.ctx.getWebSockets())
      if (ws !== except && ws.readyState === WebSocket.OPEN)
        try {
          ws.send(text);
        } catch {
          // ignore
        }
  }

  private broadcastState() {
    for (const ws of this.ctx.getWebSockets()) {
      if (ws.readyState !== WebSocket.OPEN) continue;
      const { identity } = ws.deserializeAttachment() as Attachment;
      this.send(ws, { t: "state", state: this.stateFor(identity) });
    }
  }

  private broadcastPresence(except?: WebSocket) {
    if (!this.data) return;
    // Seats may have changed (someone sat down / game started): send full state.
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except || ws.readyState !== WebSocket.OPEN) continue;
      const { identity } = ws.deserializeAttachment() as Attachment;
      this.send(ws, { t: "state", state: this.stateFor(identity) });
    }
  }

  private reject(
    conn: Conn,
    code: string,
    message: string,
    identity?: Identity
  ) {
    conn.send({ t: "error", code, message });
    // Resync the client so it can recover from optimistic updates.
    if (identity) conn.send({ t: "state", state: this.stateFor(identity) });
  }

  private async save() {
    this.saves++;
    if (!this.data) return;
    await this.syncDirectory();
    await this.ctx.storage.put("room", this.data);
  }

  /**
   * Keep the public room list (D1 `open_rooms`) in sync: a room is listed only
   * while it is waiting with exactly one seated player and `settings.listed`.
   * Writes only when the listed state changes (cheap: ~2 D1 writes per room).
   */
  private async syncDirectory(forceRemove = false) {
    const d = this.data;
    if (!d) return;
    const host = d.seats.r ?? d.seats.b;
    const openSide: Side | null = d.seats.r
      ? d.seats.b
        ? null
        : "b"
      : d.seats.b
        ? "r"
        : null;
    const want =
      !forceRemove &&
      d.status === "waiting" &&
      d.settings.listed !== false &&
      !d.reserved?.length &&
      !!host &&
      !!openSide;
    if (want === !!d.inDirectory) return;
    try {
      const db = createDb(this.env.DB);
      if (want && host && openSide) {
        const tc = d.settings.timeControl;
        const values = {
          hostName: host.name,
          hostImage: host.image,
          openSide,
          timeControl: tc
            ? `${tc.initialMs / 60_000}+${tc.incrementMs / 1000}`
            : null,
          allowCustomPieces: d.settings.allowCustomPieces,
          updatedAt: new Date(),
        };
        await db
          .insert(openRooms)
          .values({ code: d.code, ...values })
          .onConflictDoUpdate({ target: openRooms.code, set: values });
      } else {
        await db.delete(openRooms).where(eq(openRooms.code, d.code));
      }
      d.inDirectory = want;
    } catch (error) {
      console.error("room directory sync failed", error);
    }
  }
}

function parseClientMessage(raw: string): ClientMessage | null {
  try {
    const parsed = clientMessageSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
