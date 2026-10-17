import { createDb, inArray } from "@papergenerals/db";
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
  /** Matched rooms: the two players allowed to sit (absent for normal rooms). */
  reserved?: string[] | null;
}

const RECONNECT_GRACE_MS = 90_000;
const CHAT_HISTORY = 30;
/** Empty rooms are forgotten after a day. */
const ROOM_TTL_MS = 24 * 60 * 60_000;

export const ROOM_HEADER = "x-pg-room";

export class GameRoom extends DurableObject<Env> {
  private data: Persisted | null = null;
  private game = new XiangqiGame();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.data = (await ctx.storage.get<Persisted>("room")) ?? null;
      if (this.data) this.game = XiangqiGame.fromMoves(this.data.moves);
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
    await this.ctx.storage.setAlarm(Date.now() + ROOM_TTL_MS);
    return { code };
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

  // ------------------------------------------------------------ WebSocket

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket")
      return new Response("Expected websocket", { status: 426 });
    const identity = decodeIdentity(request.headers.get(IDENTITY_HEADER));
    const code = request.headers.get(ROOM_HEADER);
    if (!identity || !code) return new Response("Bad request", { status: 400 });

    if (!this.data) {
      // Opening an unknown code creates a friendly room hosted by the visitor.
      this.data = this.fresh(code, roomSettingsSchema.parse({}), identity.id);
      await this.ctx.storage.setAlarm(Date.now() + ROOM_TTL_MS);
    }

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
    const { identity } = ws.deserializeAttachment() as Attachment;
    let msg: ClientMessage;
    try {
      const parsed = clientMessageSchema.safeParse(
        JSON.parse(
          typeof raw === "string" ? raw : new TextDecoder().decode(raw)
        )
      );
      if (!parsed.success) throw new Error();
      msg = parsed.data;
    } catch {
      this.send(ws, {
        t: "error",
        code: "bad_message",
        message: "无法识别的消息",
      });
      return;
    }
    if (msg.t === "ping") {
      this.send(ws, { t: "pong", at: msg.at, serverTime: Date.now() });
      return;
    }
    const d = this.data;
    if (!d) return;
    const side = this.sideOf(identity.id);

    switch (msg.t) {
      case "move": {
        if (!side || d.status !== "playing")
          return this.reject(ws, "not_playing", "现在不能走棋");
        if (msg.ply !== this.game.moves.length)
          return this.reject(ws, "stale", "棋局已更新", identity);
        const now = Date.now();
        if (d.clocks && this.flagged(now)) {
          await this.checkDeadlines();
          return;
        }
        const res = this.game.play({ from: msg.from, to: msg.to }, side);
        if (!res.ok)
          return this.reject(ws, res.error, "这步棋不合规则", identity);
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
          return this.reject(ws, "custom_disabled", "这个房间只允许经典棋子");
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

  async alarm() {
    const d = this.data;
    if (!d) return;
    if (d.status === "playing") {
      await this.checkDeadlines();
      if (this.data?.status === "playing") await this.scheduleAlarm();
      return;
    }
    // Idle room: forget it if nobody is connected.
    if (this.ctx.getWebSockets().length === 0) {
      await this.ctx.storage.deleteAll();
      this.data = null;
      this.game = new XiangqiGame();
    } else await this.ctx.storage.setAlarm(Date.now() + ROOM_TTL_MS);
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
    const d = this.data;
    if (!d) return;
    const { identity } = ws.deserializeAttachment() as Attachment;
    const stillHere = this.ctx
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

  private async scheduleAlarm() {
    const d = this.data;
    if (!d || d.status !== "playing") return;
    const times: number[] = [];
    if (d.clocks?.since != null)
      times.push(d.clocks.since + d.clocks[this.game.turn] + 50);
    for (const t of Object.values(d.awayDeadline)) if (t) times.push(t + 50);
    if (times.length) await this.ctx.storage.setAlarm(Math.min(...times));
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
    await this.ctx.storage.setAlarm(now + ROOM_TTL_MS);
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
    ws: WebSocket,
    code: string,
    message: string,
    identity?: Identity
  ) {
    this.send(ws, { t: "error", code, message });
    // Resync the client so it can recover from optimistic updates.
    if (identity) this.send(ws, { t: "state", state: this.stateFor(identity) });
  }

  private async save() {
    if (this.data) await this.ctx.storage.put("room", this.data);
  }
}
