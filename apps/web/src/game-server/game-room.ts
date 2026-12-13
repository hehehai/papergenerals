/**
 * GameRoom: one Durable Object per room (Cloudflare). It seats players,
 * checks every move with the game rules, runs the clocks and chat, and
 * talks to clients over WebSockets (hibernation: keep-alive pings are
 * answered by the runtime) or the HTTP polling fallback. One alarm drives
 * clocks, reconnect deadlines, poller sweeps and the idle TTL.
 *
 * Its parts: the stored record and its rules (room-data.ts), who may come
 * in — watch links, the spectator cap, kicks, cool-downs (room-access.ts),
 * the per-connection limits (room-limits.ts), the polling clients
 * (room-pollers.ts), the D1 writes (room-records.ts), the 「每人最多 3 个
 * 房间」 records (presence.ts → PlayerRooms).
 */
import {
  type AudienceMember,
  boardText,
  EMOTE_FALLBACK,
  type EmoteId,
  type EmoteReaction,
  avatarOf,
  publicPieceSet,
  type ChatLine,
  type ClientMessage,
  clientMessageSchemaFor,
  createGame,
  type CurrentGame,
  type FinishedGame,
  type EndReason,
  finalOutcome,
  gameFromMoves,
  isVoidReason,
  sameNetwork,
  type GameResult,
  lastMoveText,
  type PlayerInfo,
  QUICK_CHAT_FALLBACK,
  ROOM_POLL_TIMEOUT_MS,
  ROOM_PING,
  ROOM_PONG,
  type RoomDenial,
  type RoomErrorCode,
  type RoomPollResponse,
  type RoomSettings,
  type RoomState,
  roomSettingsSchema,
  type ServerMessage,
  type Side,
  normalizeRoomSettings,
  other,
  SPECTATOR_LIMIT,
  type Variant,
  type VariantGame,
} from "@papergenerals/game";
import { DurableObject } from "cloudflare:workers";
import { filterChat } from "./chat-filter";
import { closeDenied, deniedJson, deniedSocket } from "./denied";
import {
  decodeIdentity,
  type Identity,
  IDENTITY_HEADER,
  DEVICE_HEADER,
  IP_HEADER,
} from "./identity";
import {
  LIVE_POSITION_GAP_MS,
  liveRow,
  type LiveView,
  planLive,
  removed,
  written,
} from "./live-games";
import {
  claimGame,
  enterRoom,
  gameElsewhere,
  leaveRoom,
  releaseGame,
  stopHosting,
} from "./presence";
import {
  type Admission,
  admit,
  cooldownBan,
  kickBan,
  kickRefusal,
  liveBans,
} from "./room-access";
import { newKeySalt, personKey } from "./person-key";
import {
  ConnectionLimiter,
  KICKS_PER_MINUTE,
  MAX_MESSAGE_BYTES,
  messageKind,
  pollTooSoon,
  SlidingWindow,
} from "./room-limits";
import { POLL_PERSIST_GAP_MS, RoomPollers } from "./room-pollers";
import {
  recordGame,
  removeLiveGame,
  syncOpenRoom,
  writeLiveGame,
} from "./room-records";
import {
  appendChat,
  awayInfo,
  chatVisible,
  deadlineOutcome,
  endableBy,
  flaggedSide,
  freshRoom,
  markAway,
  nextAlarmAt,
  type RoomData,
  ROOM_TTL_MS,
  SEAT_FREE_AFTER_MS,
  type Seat,
  seatFor,
  sideOf,
  sitDown,
  startGame,
  startRematch,
  vacantSeats,
} from "./room-data";

interface Attachment {
  identity: Identity;
  /** Since 观战 W1 (sockets accepted before have neither). */
  ip?: string;
  /** Connection id (its rate limits). */
  cid?: string;
  /** The browser (identity.ts `deviceToken`; since G1 phase 3). */
  device?: string;
}

/** A person here now: their identity and the IPs of their connections. */
interface Visitor {
  identity: Identity;
  ips: string[];
}

/** Where a reply goes: a WebSocket, or the body of an HTTP (polling) response. */
interface Conn {
  send(msg: ServerMessage): void;
}

export const ROOM_HEADER = "x-pg-room";
/** Bench reactions are merged this long, then sent together. */
export const EMOTE_FLUSH_MS = 1000;
/** Polling clients get the reactions of this long (they poll every ~5 s). */
const RECENT_EMOTES_MS = 6000;

export class GameRoom extends DurableObject<Env> {
  private data: RoomData | null = null;
  private game: VariantGame = createGame();
  /** Polling clients (compatibility mode). */
  private pollers: RoomPollers;
  /** Per-connection message limits (socket cid / `poll:<id>`); reset by hibernation. */
  private limiters = new Map<string, ConnectionLimiter>();
  /** The host's 「请出房间」 a minute. */
  private kicks = new SlidingWindow(KICKS_PER_MINUTE, 60_000);
  /** Bench reactions waiting for the next merged broadcast, and the recent ones (pollers). */
  private pendingEmotes = new Map<string, EmoteReaction>();
  private emoteTimer: ReturnType<typeof setTimeout> | null = null;
  /** When the last merged broadcast went out (0: not since waking up). */
  private lastEmoteFlush = 0;
  private recentEmotes: (EmoteReaction & { at: number })[] = [];
  /**
   * People here who play a game in another room (id → its code; G1): they
   * can't take a seat here. Learnt when they come in (PlayerRooms), or
   * when a game could not start because of it; lost on hibernation (the
   * next visit asks again).
   */
  private elsewhere = new Map<string, string>();
  /** Pollers' browsers (id → device token; sockets keep theirs in the attachment). */
  private pollDevices = new Map<string, string>();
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
        // Rooms stored before person keys: give them their salt now.
        if (!stored.keySalt) {
          stored.keySalt = newKeySalt();
          await ctx.storage.put("room", stored);
        }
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

  /**
   * 「一次只下一盘」 check from PlayerRooms (G1): is `id` seated in a game
   * in progress here?
   */
  async seatedInGame(id: string) {
    return this.data?.status === "playing" && !!this.sideOf(id);
  }

  /** The home page's 「你还有一局在下」 (G1): my game here, or null. No ids. */
  async gameFor(id: string): Promise<CurrentGame | null> {
    const d = this.data;
    const side = this.sideOf(id);
    if (!d || d.status !== "playing" || !side) return null;
    const foe = d.seats[other(side)];
    const away = awayInfo(d);
    const me = away[side];
    const them = away[other(side)];
    return {
      code: d.code,
      variant: d.settings.variant,
      ply: this.game.moves.length,
      side,
      opponent: foe
        ? { name: foe.name, avatar: avatarOf(foe), guest: foe.guest }
        : null,
      timeControl: d.settings.timeControl ?? null,
      ...(me || them
        ? { away: { ...(me ? { me } : {}), ...(them ? { foe: them } : {}) } }
        : {}),
      serverTime: Date.now(),
    };
  }

  // ------------------------------------------------------------ WebSocket / HTTP

  async fetch(request: Request): Promise<Response> {
    const identity = decodeIdentity(request.headers.get(IDENTITY_HEADER));
    const code = request.headers.get(ROOM_HEADER);
    if (!identity || !code) return new Response("Bad request", { status: 400 });
    const ip = request.headers.get(IP_HEADER) ?? "";
    const device = request.headers.get(DEVICE_HEADER) ?? "";
    const url = new URL(request.url);
    const { pathname } = url;
    // 观战链接 /r/CODE?watch=1: never take a seat.
    const watch = url.searchParams.get("watch") === "1";
    const websocket = request.headers.get("Upgrade") === "websocket";
    const action = websocket
      ? "ws"
      : pathname.endsWith("/state") && request.method === "GET"
        ? "state"
        : pathname.endsWith("/send") && request.method === "POST"
          ? "send"
          : pathname.endsWith("/leave") && request.method === "POST"
            ? "leave"
            : pathname.endsWith("/resign") && request.method === "POST"
              ? "resign"
              : null;
    if (!action) return new Response("Expected websocket", { status: 426 });
    if (action === "leave") return this.leaveFromElsewhere(identity, ip, code);
    if (action === "resign") return this.resignFromElsewhere(identity, code);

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
    if (action === "state") return this.pollState(identity, ip, watch, device);
    if (action === "send") return this.pollSend(identity, request);

    const admission = await this.admitVisitor(identity, ip, watch);
    if (!admission.ok) return deniedSocket(admission.denied);

    const pair = new WebSocketPair();
    const [client, server] = [pair[0], pair[1]];
    this.ctx.acceptWebSocket(server, [identity.id]);
    server.serializeAttachment({
      identity,
      ip,
      cid: crypto.randomUUID(),
      ...(device ? { device } : {}),
    } satisfies Attachment);

    const back = this.awayNow(identity.id);
    const seated = await this.seat(identity, watch);
    // Back after a deadline passed while the other one was away too (G1).
    if (this.data.status === "playing") await this.checkDeadlines();
    await this.save();
    this.send(server, { t: "state", state: this.stateFor(identity) });
    if (back && this.data.status === "playing")
      this.send(server, { t: "welcome_back" });
    const log = this.chatFor(identity.id);
    if (log.length) this.send(server, { t: "chat_log", lines: log });
    this.announce(seated, server);
    if (this.data.status === "playing") await this.scheduleAlarm();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    this.wsMessages++;
    // Normally auto-answered (see constructor); never treat it as a message.
    if (raw === ROOM_PING) return void ws.send(ROOM_PONG);
    const att = ws.deserializeAttachment() as Attachment;
    const conn: Conn = { send: (m) => this.send(ws, m) };
    const text = typeof raw === "string" ? raw : new TextDecoder().decode(raw);
    const msg = await this.checkMessage(
      conn,
      att.identity,
      att.cid ?? att.identity.id,
      text
    );
    if (msg) await this.handleMessage(conn, att.identity, msg);
  }

  /**
   * Parse a client message and apply the connection's limits (size, token
   * buckets). Refused: tells the client, and after too many refusals cuts
   * the person off for a while (cool-down). Returns the message, or null.
   */
  private async checkMessage(
    conn: Conn,
    identity: Identity,
    limiterKey: string,
    text: string
  ): Promise<ClientMessage | null> {
    const now = Date.now();
    let limiter = this.limiters.get(limiterKey);
    if (!limiter) {
      limiter = new ConnectionLimiter(now);
      this.limiters.set(limiterKey, limiter);
    }
    const msg =
      text.length > MAX_MESSAGE_BYTES
        ? null
        : parseClientMessage(this.variant, text);
    let refusal: [RoomErrorCode, string] | null = null;
    if (!msg) refusal = ["bad_message", "无法识别的消息"];
    else if (!limiter.allow(messageKind(msg), now))
      refusal =
        messageKind(msg) === "chat"
          ? ["rate_limited", "说话太快啦，歇一会儿再发吧"]
          : messageKind(msg) === "emote"
            ? ["emote_too_fast", "贴图发得太快啦，3 秒一个"]
            : ["too_fast", "操作太快啦，慢一点"];
    if (!refusal) return msg;
    conn.send({ t: "error", code: refusal[0], message: refusal[1] });
    if (limiter.refused(now)) await this.coolDown(identity);
    return null;
  }

  /** Too many refused messages: send the person away for COOLDOWN_MS. */
  private async coolDown(identity: Identity) {
    const d = this.data;
    if (!d) return;
    const ban = cooldownBan(identity.id, this.ipsOf(identity.id));
    d.bans = [...liveBans(d), ban];
    await this.save();
    await this.dismiss(identity, { code: "cooldown", until: ban.until! });
  }

  // ------------------------------------------------------------ HTTP polling fallback

  /**
   * `GET /api/rooms/:code/state` — compatibility mode for networks that break
   * WebSockets. The client polls every ~5 s; the first poll lets the visitor
   * in like opening a socket does (same checks). No push channel: replies
   * are the full state. Polls closer together than ROOM_POLL_MIN_GAP_MS: 429.
   */
  private async pollState(
    identity: Identity,
    ip: string,
    watch: boolean,
    device = ""
  ): Promise<Response> {
    const messages: ServerMessage[] = [];
    const now = Date.now();
    const known = this.pollers.get(identity.id);
    if (known && pollTooSoon(known.lastPoll, !!this.sideOf(identity.id), now))
      return Response.json(
        { error: "刷新太快啦", code: "poll_too_fast" },
        { status: 429, headers: { "cache-control": "no-store" } }
      );
    if (!known) {
      const admission = await this.admitVisitor(identity, ip, watch);
      if (!admission.ok) return deniedJson(admission.denied);
    }
    if (device) this.pollDevices.set(identity.id, device);
    const prev = this.pollers.seen(identity, now, ip);
    if (!prev) {
      const back = this.awayNow(identity.id);
      const seated = await this.seat(identity, watch);
      if (this.data!.status === "playing") await this.checkDeadlines();
      if (back && this.data!.status === "playing")
        messages.push({ t: "welcome_back" });
      await this.save();
      await this.pollers.save();
      this.announce(seated);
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
    const messages: ServerMessage[] = [];
    const conn: Conn = { send: (m) => messages.push(m) };
    const msg = await this.checkMessage(
      conn,
      identity,
      `poll:${identity.id}`,
      await request.text()
    );
    if (msg && msg.t !== "ping") await this.handleMessage(conn, identity, msg);
    // Cut off (cool-down) by this message.
    if (!this.pollers.get(identity.id)) {
      const ban = liveBans(this.data!).find((b) => b.id === identity.id);
      if (ban?.reason === "cooldown")
        return deniedJson({ code: "cooldown", until: ban.until ?? 0 });
    }
    const limited = messages.some(
      (m) =>
        m.t === "error" && (m.code === "rate_limited" || m.code === "too_fast")
    );
    return this.pollResponse(identity, messages, limited ? 429 : 200);
  }

  private pollResponse(
    identity: Identity,
    messages: ServerMessage[],
    status = 200
  ): Response {
    const now = Date.now();
    const emotes = this.recentEmotes.filter(
      (r) => now - r.at < RECENT_EMOTES_MS
    );
    const body: RoomPollResponse = {
      state: this.stateFor(identity),
      chat: this.chatFor(identity.id),
      messages,
      ...(emotes.length ? { emotes } : {}),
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
    // Gone since they stopped polling (not since this sweep).
    for (const p of gone)
      await this.onGone(
        p.identity,
        undefined,
        p.lastSeen + ROOM_POLL_TIMEOUT_MS
      );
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
        const move = {
          from: msg.from,
          to: msg.to,
          ...(msg.promotion ? { promotion: msg.promotion } : {}),
          ...(msg.promote ? { promote: true } : {}),
          ...(msg.drop ? { drop: msg.drop } : {}),
        };
        const res = this.game.play(move, side);
        if (!res.ok)
          return this.reject(conn, res.error, "这步棋不合规则", identity);
        d.moves.push(move);
        d.drawOffer = null;
        d.turnSince = now;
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
      case "end_game": {
        // 「不等了，结束对局」: the other player has been away long enough,
        // or (untimed) has not moved for 10 minutes (G1 phase 3).
        const ending = side ? endableBy(d, side, this.game.turn) : null;
        if (!ending)
          return this.reject(
            conn,
            "cannot_end",
            "现在还不能结束对局",
            identity
          );
        await this.end(other(ending.loser), ending.reason);
        return;
      }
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
        // (Re-checked after the claim: a second 「再来一局」 may have
        // started it meanwhile — never twice.)
        if (
          d.rematch.r &&
          d.rematch.b &&
          (await this.claimSeats(true)) &&
          d.status === "ended"
        )
          this.startRematch();
        await this.save();
        this.broadcastState();
        return;
      }
      case "emote": {
        if (!side && d.settings.allowEmotes === false)
          return this.reject(conn, "not_allowed", "这个房间观众不能发贴图");
        if (msg.chat) {
          // a sticker line in my channel (`text`: its name, older clients)
          const line: ChatLine = {
            from: side,
            name: identity.name,
            ...(side ? {} : { channel: "audience" as const }),
            key: this.keyOf(identity.id),
            text: `[${EMOTE_FALLBACK[msg.id]}]`,
            emote: msg.id,
            at: Date.now(),
          };
          d.chat = appendChat(d.chat, line);
          await this.save();
          this.broadcastChat(line);
          return;
        }
        // a reaction over my avatar on the bench: spectators only
        if (side) return this.reject(conn, "not_allowed", "棋手在聊天里发贴图");
        this.queueReaction(this.keyOf(identity.id), msg.id);
        return;
      }
      case "chat":
      case "quick": {
        // (Rate: the connection's chat bucket, see checkMessage.)
        // Quick phrases travel as ids (each client shows its own language);
        // `text` keeps the Chinese for clients from before. Players speak in
        // 「对局」, spectators in 「观众席」. Free text goes through the word
        // filter (chat-filter.ts): words masked, ads not sent at all.
        let text: string;
        let masked = false;
        if (msg.t === "quick") text = QUICK_CHAT_FALLBACK[msg.id];
        else {
          const checked = await filterChat(this.env.DB, msg.text);
          if (!checked.ok)
            return this.reject(
              conn,
              "chat_refused",
              "不能发网址、联系方式或广告哦"
            );
          text = checked.text;
          masked = checked.masked;
        }
        const line: ChatLine = {
          from: side,
          name: identity.name,
          ...(side ? {} : { channel: "audience" as const }),
          key: this.keyOf(identity.id),
          text,
          ...(msg.t === "quick" ? { quick: msg.id } : {}),
          ...(masked ? { masked: true as const } : {}),
          at: Date.now(),
        };
        d.chat = appendChat(d.chat, line);
        await this.save();
        this.broadcastChat(line);
        return;
      }
      case "sit": {
        if (side) return;
        if (await this.busyElsewhere(identity.id))
          return this.reject(
            conn,
            "playing_elsewhere",
            "你还有一局没下完，下完再来坐吧",
            identity
          );
        const free = this.vacant();
        if (!free.length)
          return this.reject(conn, "not_allowed", "现在没有空座");
        if (d.status === "waiting") {
          if (await this.seat(identity)) {
            await this.save();
            this.broadcastState();
            if (this.data!.status === "playing") await this.scheduleAlarm();
          }
          return;
        }
        sitDown(d, free[0]!, { ...identity, avatar: avatarOf(identity) });
        this.notePlayers();
        await this.save();
        this.broadcastState();
        return;
      }
      case "kick":
        return this.kick(conn, identity, msg.key);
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
    const { cid } = ws.deserializeAttachment() as Attachment;
    if (cid) this.limiters.delete(cid);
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
    await this.reconcilePresence();
    if (d.status === "playing") await this.checkDeadlines();
    else if (d.status === "ended") await this.tellVacancy();
    // 「正在对局」: a write that waited for its turn (or a refresh). Not
    // stored here (a row write per alarm): the next save keeps it, and a
    // room that forgot it just writes its D1 row once more.
    if (this.data) await this.syncLive();
    if (d.status !== "playing" && Date.now() >= (d.expiresAt ?? 0)) {
      // Idle room: forget it if nobody is connected.
      if (this.ctx.getWebSockets().length === 0 && this.pollers.size === 0) {
        await this.syncDirectory(true);
        await this.syncLive(true);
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

  /**
   * Seat the visitor if possible (never with the watch link). Returns
   * whether the seats changed (then everyone gets the full state).
   */
  private async seat(identity: Identity, watch = false): Promise<boolean> {
    const d = this.data!;
    // Never trust what is stored or forwarded: re-validate the avatar.
    const seat: Seat = { ...identity, avatar: avatarOf(identity) };
    const existing = this.sideOf(identity.id);
    if (existing) {
      d.awayDeadline[existing] = null;
      if (d.leftAt) delete d.leftAt[existing];
      this.notePlayers();
      // Rejoining after changing the nickname / avatar: show the new ones.
      const old = d.seats[existing]!;
      if (
        old.name !== seat.name ||
        JSON.stringify(old.avatar) !== JSON.stringify(seat.avatar)
      ) {
        d.seats[existing] = { ...old, name: seat.name, avatar: seat.avatar };
        return true;
      }
      return false;
    }
    if (watch) return false;
    // Playing in another room: watch only (「一次只下一盘」, G1).
    if (await this.busyElsewhere(identity.id)) return false;
    const side = seatFor(d, identity.id);
    if (!side) return false;
    d.seats[side] = seat;
    this.notePlayers();
    if (
      d.seats.r &&
      d.seats.b &&
      (await this.claimSeats()) &&
      d.status === "waiting"
    ) {
      this.startGame();
      // No longer one of the host's waiting rooms.
      if (d.hostId) await stopHosting(this.env, d.hostId, d.code);
    }
    return true;
  }

  /**
   * Known to play in another room (G1): asked again before refusing a seat
   * — the game there may be over by now (「认输那一盘，来这里」).
   */
  private async busyElsewhere(id: string): Promise<boolean> {
    if (!this.elsewhere.has(id)) return false;
    const code = await gameElsewhere(this.env, id, this.data!.code);
    if (code) this.elsewhere.set(id, code);
    else this.elsewhere.delete(id);
    return !!code;
  }

  /**
   * 「一次只下一盘」 (G1): both players' PlayerRooms take this game before it
   * starts. Someone playing elsewhere meanwhile: no game — before the
   * first game they get up (and watch), before a rematch their 「再来一局」
   * is withdrawn; the other one's claim is given back. Fails open.
   */
  private async claimSeats(rematch = false): Promise<boolean> {
    const d = this.data!;
    const seats = (["r", "b"] as const).map((side) => ({
      side,
      seat: d.seats[side]!,
    }));
    const results = await Promise.all(
      seats.map(({ seat }) => claimGame(this.env, seat.id, d.code))
    );
    if (results.every((r) => r.ok)) {
      for (const { seat } of seats) this.elsewhere.delete(seat.id);
      return true;
    }
    for (const [i, { side, seat }] of seats.entries()) {
      const r = results[i]!;
      if (r.ok) {
        await releaseGame(this.env, seat.id, d.code, null);
        continue;
      }
      this.elsewhere.set(seat.id, r.code);
      if (rematch) d.rematch[side] = false;
      else d.seats[side] = null;
    }
    return false;
  }

  // ------------------------------------------------------------ who may come in

  /**
   * The checks for a newcomer (room-access.ts: bans, watch link, spectator
   * cap, 允许观战), then — for a person not connected here yet — their
   * PlayerRooms (at most 3 rooms each, 12 per IP). The room checks again
   * after that call, since others may have come in meanwhile.
   */
  private async admitVisitor(
    identity: Identity,
    ip: string,
    watch: boolean
  ): Promise<Admission> {
    const d = this.data!;
    const who = { id: identity.id, guest: identity.guest, ip };
    const check = () =>
      admit(d, who, { watch, spectators: this.spectatorIds() });
    const first = check();
    if (!first.ok || this.isHere(identity.id)) return first;
    const listed = await enterRoom(
      this.env,
      d.code,
      identity.id,
      ip,
      first.role !== "spectator"
    );
    if (!listed.ok)
      return {
        ok: false,
        denied:
          listed.scope === "person"
            ? {
                code: "too_many_rooms",
                limit: listed.limit,
                rooms: listed.rooms,
              }
            : { code: "too_many_rooms_ip" },
      };
    d.present = { ...d.present, [identity.id]: ip };
    if (listed.playing && listed.playing !== d.code)
      this.elsewhere.set(identity.id, listed.playing);
    else this.elsewhere.delete(identity.id);
    const again = check();
    if (!again.ok) await this.unlist(identity.id);
    return again;
  }

  /** Take a person out of their PlayerRooms (they left this room). */
  private async unlist(id: string) {
    const d = this.data;
    const ip = d?.present?.[id];
    if (!d || ip === undefined) return;
    delete d.present![id];
    await leaveRoom(this.env, d.code, id, ip);
  }

  /** Listed people who are not here any more (missed goodbyes, e.g. a restart). */
  private async reconcilePresence() {
    const d = this.data;
    if (!d?.present) return;
    const gone = Object.keys(d.present).filter((id) => !this.isHere(id));
    if (!gone.length) return;
    for (const id of gone) await this.unlist(id);
    await this.save();
  }

  /**
   * Send a person away (kicked, cooled down, left from another page): every
   * socket gets the reason and closes; a poller is forgotten (its next poll
   * gets the reason). Then they are gone like after closing the page.
   */
  private async dismiss(identity: Identity, denied: RoomDenial) {
    const sockets = this.ctx.getWebSockets(identity.id);
    for (const ws of sockets) {
      const { cid } = ws.deserializeAttachment() as Attachment;
      if (cid) this.limiters.delete(cid);
      closeDenied(ws, denied);
    }
    this.limiters.delete(`poll:${identity.id}`);
    if (this.pollers.remove(identity.id)) await this.pollers.save();
    await this.onGone(identity);
  }

  /** The host's 「请出房间」: only the host, only spectators, 10 a minute. */
  private async kick(conn: Conn, identity: Identity, key: string) {
    const d = this.data!;
    const target = [...this.visitors().values()].find(
      (v) => this.keyOf(v.identity.id) === key
    );
    if (!target) return; // already gone
    if (kickRefusal(d, identity.id, target.identity.id))
      return this.reject(conn, "not_allowed", "只有房主能请观众离开");
    if (!this.kicks.allow())
      return this.reject(conn, "too_fast", "操作太快啦，慢一点");
    d.bans = [...liveBans(d), kickBan(d, target.identity.id, target.ips)];
    await this.save();
    await this.dismiss(target.identity, { code: "kicked" });
  }

  /**
   * `POST /api/rooms/:code/leave` — 「离开」 in the 3-room list: the person
   * leaves this room from another page (their pages here are told so).
   */
  private async leaveFromElsewhere(
    identity: Identity,
    ip: string,
    code: string
  ): Promise<Response> {
    if (this.data) await this.dismiss(identity, { code: "left" });
    // Not listed by this room (gone, or never): clear the person's entry anyway.
    else await leaveRoom(this.env, code, identity.id, ip);
    return new Response(null, { status: 204 });
  }

  /**
   * `POST /api/rooms/:code/resign` — 「认输那一盘，来这里」 (G1): resign this
   * room's game from another room's page. 204 when it is over (also when
   * there was nothing to resign), 409 when they are not playing here.
   */
  private async resignFromElsewhere(
    identity: Identity,
    code: string
  ): Promise<Response> {
    const d = this.data;
    const side = this.sideOf(identity.id);
    if (d && side && d.status === "playing")
      await this.end(other(side), "resign");
    // Not (or no longer) their game here: clear a stale entry anyway.
    else await releaseGame(this.env, identity.id, code, null);
    return new Response(null, { status: 204 });
  }

  private startGame() {
    const d = this.data!;
    this.game = createGame(d.settings.variant);
    startGame(d);
    this.notePlayers();
  }

  private startRematch() {
    const d = this.data!;
    this.game = createGame(d.settings.variant);
    startRematch(d);
    this.notePlayers();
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

  /**
   * A socket closed or a poller timed out (`at`: when it stopped polling):
   * free the seat or start the grace period.
   */
  private async onGone(identity: Identity, ws?: WebSocket, at = Date.now()) {
    const d = this.data;
    if (!d) return;
    if (this.isHere(identity.id, ws)) return;
    const side = this.sideOf(identity.id);
    let seatsChanged = false;
    if (side && d.status === "playing") {
      markAway(d, side, Math.min(at, Date.now()));
      await this.scheduleAlarm();
    } else if (side && d.status === "ended") {
      // 「坐下来下一盘」: the seat goes to the spectators if they stay away.
      d.leftAt = { ...d.leftAt, [side]: Date.now() };
      await this.scheduleAlarm();
    } else if (side && d.status === "waiting") {
      d.seats[side] = null; // free the seat before the game starts
      seatsChanged = true;
      // The host walked away: no longer one of their waiting rooms.
      if (identity.id === d.hostId)
        await stopHosting(this.env, identity.id, d.code);
    }
    const listed = d.present?.[identity.id] !== undefined;
    await this.unlist(identity.id);
    if (side || listed) await this.save();
    // (A spectator count changed: 「正在对局」 too.)
    else if (await this.syncLive()) await this.ctx.storage.put("room", d);
    this.announce(seatsChanged, ws);
  }

  // ------------------------------------------------------------ clocks & deadlines

  private flagged(now: number): Side | null {
    return flaggedSide(this.data?.clocks, this.game.turn, now);
  }

  /** Flags and leave deadlines, decided in a fixed order (room-data `deadlineOutcome`). */
  private async checkDeadlines() {
    const d = this.data!;
    const now = Date.now();
    const outcome = deadlineOutcome(d, this.flagged(now), now);
    if (!outcome) return;
    if (outcome.kind === "end") return this.end(outcome.result, outcome.reason);
    if (outcome.kind === "idle") {
      // Nobody moved for a day: void, and no longer listed (room-data idleVoidAt).
      d.idleVoided = true;
      return this.end("draw", "aborted");
    }
    const flag = outcome.side;
    d.clocks![flag] = 0;
    d.clocks!.since = now;
    // The variant decides (chess: out of time against a bare king draws).
    this.game.timeout(flag);
    return this.end(this.game.result ?? other(flag), "timeout");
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

  private async end(asEnded: GameResult, endedBy: EndReason) {
    const d = this.data!;
    if (d.status !== "playing") return;
    const now = Date.now();
    // Before both moved: void, whatever ended it (B3).
    const { result, reason } = finalOutcome(
      asEnded,
      endedBy,
      this.game.moves.length
    );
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
    delete d.counted;
    try {
      const counted = await recordGame(this.env.DB, d, result, reason, now);
      if (counted) d.counted = counted;
    } catch (error) {
      console.error("Failed to record game", error);
    }
    await this.save();
    await this.releasePlayers(result, reason, now);
    this.broadcast({ t: "ended", result, reason });
    this.broadcastState();
    // The 「观众席」 they did not get while playing.
    if (d.chat.some((l) => l.channel === "audience"))
      for (const ws of this.ctx.getWebSockets()) {
        const { identity } = ws.deserializeAttachment() as Attachment;
        if (this.sideOf(identity.id))
          this.send(ws, { t: "chat_log", lines: this.chatFor(identity.id) });
      }
    await this.scheduleAlarm();
  }

  /**
   * The game is over: both players are free for another (「一次只下一盘」);
   * one who was not here gets the result on the home page later (§3.D).
   */
  private async releasePlayers(
    result: GameResult,
    reason: EndReason,
    endedAt: number
  ) {
    const d = this.data!;
    await Promise.all(
      (["r", "b"] as const).map((side) => {
        const seat = d.seats[side];
        if (!seat) return undefined;
        const foe = d.seats[other(side)];
        const last: FinishedGame | null = this.isHere(seat.id)
          ? null
          : {
              code: d.code,
              variant: d.settings.variant,
              outcome: isVoidReason(reason)
                ? "void"
                : result === "draw"
                  ? "draw"
                  : result === side
                    ? "win"
                    : "loss",
              ...(d.counted ? { counted: d.counted.counted[side] } : {}),
              reason,
              opponent: foe?.name ?? "",
              ply: this.game.moves.length,
              endedAt,
            };
        return releaseGame(this.env, seat.id, d.code, last);
      })
    );
  }

  /**
   * A player's seat has just become vacant (they left after the game):
   * the full state, so spectators see 「坐下来下一盘」.
   */
  private async tellVacancy() {
    const d = this.data!;
    const now = Date.now();
    const due = Object.values(d.leftAt ?? {})
      .map((t) => t + SEAT_FREE_AFTER_MS)
      .filter((t) => t <= now);
    if (!due.length || Math.max(...due) <= (d.vacancyToldAt ?? 0)) return;
    d.vacancyToldAt = now;
    await this.save();
    this.broadcastState();
  }

  /**
   * Bench reactions go out merged (「👏×5」), at most one broadcast per
   * EMOTE_FLUSH_MS however many come in. The first one after a quiet
   * EMOTE_FLUSH_MS goes out at once; later ones wait for the end of that
   * second. (A pending timer keeps the room from hibernating — billed
   * duration — so a lone reaction does not start one.)
   */
  private queueReaction(key: string, id: EmoteId) {
    const k = `${key}|${id}`;
    const item = this.pendingEmotes.get(k);
    if (item) item.n++;
    else this.pendingEmotes.set(k, { key, id, n: 1 });
    if (this.emoteTimer) return;
    const wait = this.lastEmoteFlush + EMOTE_FLUSH_MS - Date.now();
    if (wait <= 0) return this.flushReactions();
    this.emoteTimer = setTimeout(() => this.flushReactions(), wait);
  }

  private flushReactions() {
    if (this.emoteTimer) clearTimeout(this.emoteTimer);
    this.emoteTimer = null;
    const items = [...this.pendingEmotes.values()];
    this.pendingEmotes.clear();
    if (!items.length) return;
    const at = Date.now();
    this.lastEmoteFlush = at;
    this.recentEmotes = [
      ...this.recentEmotes.filter((r) => at - r.at < RECENT_EMOTES_MS),
      ...items.map((r) => ({ ...r, at })),
    ];
    this.broadcast({ t: "emotes", items });
  }

  /** A seated player away from the live game (coming back now: 欢迎回来). */
  private awayNow(id: string) {
    const d = this.data;
    const side = this.sideOf(id);
    return !!d && !!side && d.status === "playing" && !!d.awayDeadline[side];
  }

  /**
   * 防刷胜率 (G1 phase 3): remember each seated player's browser, and
   * whether the two are on the same network during the game (only that
   * conclusion; `present` has the addresses anyway). Called when people
   * sit down, come back, and when a game starts. No storage write of its
   * own (the callers save).
   */
  private notePlayers() {
    const d = this.data!;
    for (const side of ["r", "b"] as const) {
      const seat = d.seats[side];
      const device = seat ? this.deviceOf(seat.id) : "";
      if (device) d.devices = { ...d.devices, [side]: device };
      else if (!seat && d.devices?.[side]) {
        const { [side]: _gone, ...rest } = d.devices;
        d.devices = rest;
      }
    }
    const { r, b } = d.seats;
    if (
      d.status === "playing" &&
      r &&
      b &&
      sameNetwork(d.present?.[r.id], d.present?.[b.id])
    )
      d.sameNet = true;
  }

  /** The browser of a person here now ("" unknown). */
  private deviceOf(id: string): string {
    for (const ws of this.ctx.getWebSockets(id)) {
      const { device } = ws.deserializeAttachment() as Attachment;
      if (device) return device;
    }
    return this.pollDevices.get(id) ?? "";
  }

  /** `you.elsewhere`: playing in another room, can't sit here (G1). */
  private elsewhereField(id: string): { elsewhere?: string } {
    const code = this.elsewhere.get(id);
    return code && !this.sideOf(id) ? { elsewhere: code } : {};
  }

  /** `away` of the state, only when someone is (older clients ignore it). */
  private awayField(): Pick<RoomState, "away"> {
    const away = awayInfo(this.data!);
    return Object.keys(away).length ? { away } : {};
  }

  /** Seats a spectator may take now (RoomState.vacant). */
  private vacant() {
    return this.data ? vacantSeats(this.data, (id) => this.isHere(id)) : [];
  }

  /** The chat this person may see (the 「观众席」 is hidden from players mid-game). */
  private chatFor(id: string): ChatLine[] {
    const d = this.data!;
    const seated = !!this.sideOf(id);
    return d.chat.filter((l) => chatVisible(l, seated, d.status));
  }

  /** A new chat line to everyone who may see it. */
  private broadcastChat(line: ChatLine) {
    const d = this.data!;
    if (chatVisible(line, true, d.status))
      return this.broadcast({ t: "chat", line });
    const text = JSON.stringify({ t: "chat", line } satisfies ServerMessage);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws.readyState !== WebSocket.OPEN) continue;
      const { identity } = ws.deserializeAttachment() as Attachment;
      if (this.sideOf(identity.id)) continue;
      try {
        ws.send(text);
      } catch {
        // ignore
      }
    }
  }

  // ------------------------------------------------------------ messaging

  private playerInfos(): Record<Side, PlayerInfo | null> {
    const d = this.data!;
    const connected = (id: string) =>
      this.pollers.active(id) ||
      this.ctx.getWebSockets(id).some((s) => s.readyState === WebSocket.OPEN);
    const info = (s: Seat | null): PlayerInfo | null =>
      s && {
        // Never the raw id (see personKey).
        id: this.keyOf(s.id),
        name: s.name,
        image: s.image,
        avatar: avatarOf(s),
        guest: s.guest,
        connected: connected(s.id),
      };
    return { r: info(d.seats.r), b: info(d.seats.b) };
  }

  /**
   * Everyone here now (open sockets + active pollers), one entry per person,
   * in the order they came (sockets first).
   */
  private visitors(): Map<string, Visitor> {
    const map = new Map<string, Visitor>();
    const add = (identity: Identity, ip: string | undefined) => {
      const v = map.get(identity.id) ?? { identity, ips: [] };
      if (ip && !v.ips.includes(ip)) v.ips.push(ip);
      map.set(identity.id, v);
    };
    for (const s of this.ctx.getWebSockets())
      if (s.readyState === WebSocket.OPEN) {
        const att = s.deserializeAttachment() as Attachment;
        add(att.identity, att.ip);
      }
    for (const p of this.pollers.activeOnes()) add(p.identity, p.ip);
    return map;
  }

  /** Connected here now (another open socket than `except`, or polling). */
  private isHere(id: string, except?: WebSocket) {
    return (
      this.pollers.active(id) ||
      this.ctx
        .getWebSockets(id)
        .some((s) => s !== except && s.readyState === WebSocket.OPEN)
    );
  }

  /** The IPs a person is connected from (for bans). */
  private ipsOf(id: string) {
    return this.visitors().get(id)?.ips ?? [];
  }

  /** A person's key in this room (sent to clients instead of their id). */
  private keyOf(id: string) {
    const d = this.data!;
    return personKey(d.keySalt ?? d.code, id);
  }

  /** Spectators: people here without a seat. */
  private spectators(people = this.visitors()): Visitor[] {
    const d = this.data!;
    const seated = new Set([d.seats.r?.id, d.seats.b?.id]);
    return [...people.values()].filter((v) => !seated.has(v.identity.id));
  }

  private spectatorIds() {
    return new Set(this.spectators().map((v) => v.identity.id));
  }

  /** The bench (观众席): the first SPECTATOR_LIMIT spectators. */
  private audience(list = this.spectators()): AudienceMember[] {
    return list.slice(0, SPECTATOR_LIMIT).map(({ identity }) => ({
      key: this.keyOf(identity.id),
      name: identity.name,
      avatar: avatarOf(identity),
      guest: identity.guest,
    }));
  }

  /** `vacant` of the state, only when there is one (older clients ignore it). */
  private vacantField(): Pick<RoomState, "vacant"> {
    const vacant = this.vacant();
    return vacant.length ? { vacant } : {};
  }

  /** The state without `you` (computed once per broadcast). */
  private sharedState(): Omit<RoomState, "you"> {
    const d = this.data!;
    const spectators = this.spectators();
    return {
      code: d.code,
      settings: d.settings,
      status: d.status,
      players: this.playerInfos(),
      spectators: spectators.length,
      audience: this.audience(spectators),
      ...this.awayField(),
      ...(d.status === "playing"
        ? { turnSince: d.turnSince ?? d.startedAt ?? Date.now() }
        : {}),
      ...this.vacantField(),
      moves: this.game.moves,
      clocks: d.clocks,
      result: d.result,
      reason: d.reason,
      designs: d.designs,
      drawOffer: d.drawOffer,
      rematch: d.rematch,
      round: d.round,
      serverTime: Date.now(),
    };
  }

  private stateFor(identity: Identity, shared = this.sharedState()): RoomState {
    const d = this.data!;
    const side = this.sideOf(identity.id);
    return {
      ...shared,
      // 「计不计入胜率」: to the two players only (G1 phase 3).
      ...(side && d.status === "ended" && d.counted
        ? { counted: d.counted }
        : {}),
      you: {
        side: this.sideOf(identity.id),
        id: this.keyOf(identity.id),
        host: identity.id === d.hostId,
        key: this.keyOf(identity.id),
        ...this.elsewhereField(identity.id),
      },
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

  private broadcastState(except?: WebSocket) {
    const shared = this.sharedState();
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except || ws.readyState !== WebSocket.OPEN) continue;
      const { identity } = ws.deserializeAttachment() as Attachment;
      this.send(ws, { t: "state", state: this.stateFor(identity, shared) });
    }
  }

  /**
   * Someone came or went. Seats changed (someone sat down / got up, the
   * game started): the full state to everyone. Otherwise only who is here —
   * players' connection, spectator count and bench — one small message.
   * (Pollers see either on their next poll.)
   */
  private announce(seatsChanged: boolean, except?: WebSocket) {
    if (!this.data) return;
    if (seatsChanged) return this.broadcastState(except);
    const spectators = this.spectators();
    this.broadcast(
      {
        t: "presence",
        players: this.playerInfos(),
        spectators: spectators.length,
        audience: this.audience(spectators),
        away: awayInfo(this.data),
      },
      except
    );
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
    // Bans that no longer apply (and their IPs) are not kept.
    if (this.data.bans) {
      const bans = liveBans(this.data);
      if (bans.length) this.data.bans = bans;
      else delete this.data.bans;
    }
    await this.syncDirectory();
    await this.syncLive();
    await this.ctx.storage.put("room", this.data);
  }

  /** What 「正在对局」 shows of this room now (live-games.ts). */
  private liveView(): LiveView {
    const last = this.game.moves.at(-1);
    const people = this.visitors();
    return {
      board: boardText(this.game.board),
      lastMove: last ? lastMoveText(last.from, last.to) : "",
      ply: this.game.moves.length,
      turn: this.game.turn,
      spectators: this.spectators(people).length,
      vacant: this.vacant().length,
      someoneHere: people.size > 0,
    };
  }

  /**
   * Keep the room's 「正在对局」 row (D1 `live_games`) in step, throttled
   * (live-games.ts `planLive`: listing / removal now, key moments every 5 s,
   * the position every 30 s — never a write per move). A write that must
   * wait is left to the alarm (`d.live.due`). Returns whether `d.live`
   * changed (the caller stores the room).
   */
  private async syncLive(forceRemove = false): Promise<boolean> {
    const d = this.data;
    if (!d) return false;
    const now = Date.now();
    const row = forceRemove ? null : liveRow(d, () => this.liveView(), now);
    const plan = planLive(d.live, row, now);
    const before = d.live?.due;
    try {
      if (plan.kind === "write" && row) {
        await writeLiveGame(this.env.DB, d.code, row);
        d.live = written(row, now);
      } else if (plan.kind === "remove") {
        await removeLiveGame(this.env.DB, d.code);
        d.live = removed(now);
      } else if (plan.kind === "wait" && d.live) {
        if (d.live.due === plan.due) return false;
        d.live = { ...d.live, due: plan.due };
      } else if (d.live?.due !== undefined) {
        // Nothing to do (a failed write's retry no longer needed).
        const { due: _, ...rest } = d.live;
        d.live = rest;
      } else return false;
    } catch (error) {
      console.error("live games sync failed", error);
      // Try again with the next save, or the alarm in 30 s.
      d.live = { ...(d.live ?? removed(now)), due: now + LIVE_POSITION_GAP_MS };
    }
    if (d.live.due !== before && !forceRemove) await this.scheduleAlarm();
    return true;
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
