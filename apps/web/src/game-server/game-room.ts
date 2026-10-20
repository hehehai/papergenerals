/**
 * GameRoom: one Durable Object per room (Cloudflare). It seats players,
 * checks every move with the game rules, runs the clocks and chat, and
 * talks to clients over WebSockets (hibernation: keep-alive pings are
 * answered by the runtime) or the HTTP polling fallback. One alarm drives
 * clocks, reconnect deadlines, poller sweeps and the idle TTL.
 *
 * Its parts: the stored record and its rules (room-data.ts), the polling
 * clients (room-pollers.ts), the D1 writes (room-records.ts).
 */
import {
  avatarOf,
  publicPieceSet,
  type ChatLine,
  type ClientMessage,
  clientMessageSchemaFor,
  createGame,
  type EndReason,
  gameFromMoves,
  type GameResult,
  type PlayerInfo,
  QUICK_CHAT_FALLBACK,
  ROOM_PING,
  ROOM_PONG,
  type RoomErrorCode,
  type RoomPollResponse,
  type RoomSettings,
  type RoomState,
  roomSettingsSchema,
  type ServerMessage,
  type Side,
  normalizeRoomSettings,
  other,
  type Variant,
  type VariantGame,
} from "@papergenerals/game";
import { DurableObject } from "cloudflare:workers";
import { decodeIdentity, type Identity, IDENTITY_HEADER } from "./identity";
import { POLL_PERSIST_GAP_MS, RoomPollers } from "./room-pollers";
import { recordGame, syncOpenRoom } from "./room-records";
import {
  CHAT_HISTORY,
  ChatThrottle,
  flaggedSide,
  freshRoom,
  nextAlarmAt,
  RECONNECT_GRACE_MS,
  type RoomData,
  ROOM_TTL_MS,
  type Seat,
  seatFor,
  sideOf,
  startGame,
  startRematch,
} from "./room-data";

export { type Identity, IDENTITY_HEADER };

interface Attachment {
  identity: Identity;
}

/** Where a reply goes: a WebSocket, or the body of an HTTP (polling) response. */
interface Conn {
  send(msg: ServerMessage): void;
}

export const ROOM_HEADER = "x-pg-room";

export class GameRoom extends DurableObject<Env> {
  private data: RoomData | null = null;
  private game: VariantGame = createGame();
  /** Polling clients (compatibility mode). */
  private pollers: RoomPollers;
  private chat = new ChatThrottle();
  /** The pending alarm as last set by us (null after it fired / on wake-up). */
  private alarmAt: number | null = null;
  /** Since this instance woke up (dev diagnostics, see debugInfo). */
  private wsMessages = 0;
  private alarmWrites = 0;
  private saves = 0;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.pollers = new RoomPollers(ctx.storage);
    // Keep-alive pings are answered by the runtime without waking the room.
    ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair(ROOM_PING, ROOM_PONG)
    );
    ctx.blockConcurrencyWhile(async () => {
      const stored = (await ctx.storage.get<RoomData>("room")) ?? null;
      if (stored) {
        // Rooms stored before variants: xiangqi.
        stored.settings = normalizeRoomSettings(stored.settings);
        this.game = gameFromMoves(stored.settings.variant, stored.moves);
      }
      this.data = stored;
      await this.pollers.load();
    });
  }

  /** 棋种 of this room (before init: xiangqi). */
  private get variant(): Variant {
    return this.data?.settings.variant ?? "xiangqi";
  }

  // ------------------------------------------------------------ RPC (from the Worker / API)

  /** Create the room with settings. Fails if a game already started here. */
  async init(code: string, settings: RoomSettings, host: Identity) {
    if (this.data && (this.data.status !== "waiting" || this.data.moves.length))
      throw new Error("room_in_use");
    this.data = freshRoom(code, roomSettingsSchema.parse(settings), host.id);
    this.game = createGame(this.data.settings.variant);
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
        return Response.json(
          { error: "房间不存在", code: "room_not_found" },
          { status: 404 }
        );
      // Opening an unknown code creates a private friendly room hosted by the visitor.
      this.data = freshRoom(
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
      this.variant,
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
    const prev = this.pollers.seen(identity, now);
    if (!prev) {
      const notice = await this.seat(identity);
      await this.save();
      await this.pollers.save();
      if (notice)
        messages.push({ t: "error", code: "notice", message: notice });
      this.broadcastPresence();
      await this.scheduleAlarm(); // starts the poller sweep
    } else if (now - prev.lastSeen >= POLL_PERSIST_GAP_MS) {
      // Slow polling (hidden tab / ended game): the object may hibernate
      // between polls and lose memory, so keep lastSeen in storage too.
      await this.pollers.save();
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
        { error: "请先进入房间（GET /state）", code: "not_joined" },
        { status: 409 }
      );
    poller.lastSeen = Date.now();
    const msg = parseClientMessage(this.variant, await request.text());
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

  /**
   * Polling clients that stopped polling leave like a closed socket. Runs from
   * the room alarm (every ~30 s while pollers exist); presence in states is
   * computed live from lastSeen, so only the push to socket clients and the
   * seat/grace bookkeeping wait for the sweep.
   */
  private async sweepPollers() {
    const gone = this.pollers.removeGone();
    if (!gone.length) return;
    await this.pollers.save();
    for (const p of gone) await this.onGone(p.identity);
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
        const move = msg.promotion
          ? { from: msg.from, to: msg.to, promotion: msg.promotion }
          : { from: msg.from, to: msg.to };
        const res = this.game.play(move, side);
        if (!res.ok)
          return this.reject(conn, res.error, "这步棋不合规则", identity);
        d.moves.push(move);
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
      case "chat":
      case "quick": {
        if (!this.chat.allow(identity.id))
          return this.reject(
            conn,
            "rate_limited",
            "说话太快啦，歇一会儿再发吧"
          );
        // Quick phrases travel as ids (each client shows its own language);
        // `text` keeps the Chinese for clients from before.
        const line: ChatLine =
          msg.t === "quick"
            ? {
                from: side,
                name: identity.name,
                text: QUICK_CHAT_FALLBACK[msg.id],
                quick: msg.id,
                at: Date.now(),
              }
            : {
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
        d.designs[side] = publicPieceSet(msg.designs);
        await this.save();
        this.broadcast({ t: "designs", side, designs: d.designs[side] });
        return;
    }
  }

  async webSocketClose(ws: WebSocket) {
    await this.onLeave(ws);
  }

  async webSocketError(ws: WebSocket) {
    await this.onLeave(ws);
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
        this.game = createGame();
        this.pollers.clear();
        return;
      }
      d.expiresAt = Date.now() + ROOM_TTL_MS;
      await this.save();
    }
    await this.scheduleAlarm();
  }

  // ------------------------------------------------------------ seating

  /** Seat the visitor if possible. Returns a notice for the visitor, if any. */
  private async seat(identity: Identity): Promise<string | null> {
    const d = this.data!;
    // Never trust what is stored or forwarded: re-validate the avatar.
    const seat: Seat = { ...identity, avatar: avatarOf(identity) };
    const existing = this.sideOf(identity.id);
    if (existing) {
      d.awayDeadline[existing] = null;
      // Rejoining after changing the nickname / avatar: show the new ones.
      const old = d.seats[existing]!;
      if (
        old.name !== seat.name ||
        JSON.stringify(old.avatar) !== JSON.stringify(seat.avatar)
      )
        d.seats[existing] = { ...old, name: seat.name, avatar: seat.avatar };
      return null;
    }
    const side = seatFor(d, identity.id);
    if (!side) return null;
    d.seats[side] = seat;
    if (d.seats.r && d.seats.b) this.startGame();
    return null;
  }

  private startGame() {
    const d = this.data!;
    this.game = createGame(d.settings.variant);
    startGame(d);
  }

  private startRematch() {
    const d = this.data!;
    this.game = createGame(d.settings.variant);
    startRematch(d);
    // Re-attach sockets' sides happens implicitly via sideOf(identity.id).
    void this.scheduleAlarm();
  }

  private sideOf(id: string): Side | null {
    return sideOf(this.data, id);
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
      this.pollers.active(identity.id) ||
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
    return flaggedSide(this.data?.clocks, this.game.turn, now);
  }

  private async checkDeadlines() {
    const d = this.data!;
    const now = Date.now();
    const flag = this.flagged(now);
    if (flag) {
      d.clocks![flag] = 0;
      d.clocks!.since = now;
      // The variant decides (chess: out of time against a bare king draws).
      this.game.timeout(flag);
      return this.end(this.game.result ?? other(flag), "timeout");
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
    const at = nextAlarmAt(d, this.game.turn, this.pollers.oldest());
    if (at !== null) await this.armAlarm(at);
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
      await recordGame(this.env.DB, d, result, reason, now);
    } catch (error) {
      console.error("Failed to record game", error);
    }
    await this.save();
    this.broadcast({ t: "ended", result, reason });
    this.broadcastState();
    await this.scheduleAlarm();
  }

  // ------------------------------------------------------------ messaging

  private playerInfos(): Record<Side, PlayerInfo | null> {
    const d = this.data!;
    const connected = (id: string) =>
      this.pollers.active(id) ||
      this.ctx.getWebSockets(id).some((s) => s.readyState === WebSocket.OPEN);
    const info = (s: Seat | null): PlayerInfo | null =>
      s && {
        id: s.id,
        name: s.name,
        image: s.image,
        avatar: avatarOf(s),
        guest: s.guest,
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
    for (const id of this.pollers.ids())
      if (this.pollers.active(id)) ids.add(id);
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
    code: RoomErrorCode,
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

  /** The public room list (D1 `open_rooms`), see room-records.ts. */
  private async syncDirectory(forceRemove = false) {
    if (this.data) await syncOpenRoom(this.env.DB, this.data, forceRemove);
  }
}

/** A client message of a room of this variant (squares on its board…). */
function parseClientMessage(
  variant: Variant,
  raw: string
): ClientMessage | null {
  try {
    const parsed = clientMessageSchemaFor(variant).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
