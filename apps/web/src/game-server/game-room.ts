/**
 * GameRoom: one Durable Object per room. WebSockets (runtime keep-alive)
 * and HTTP polling share the same RoomMatch. One alarm drives the clocks,
 * reconnect deadlines, poller sweeps and idle TTL.
 */
import {
  type ClientMessage,
  clientMessageSchemaFor,
  type CurrentGame,
  ROOM_POLL_TIMEOUT_MS,
  ROOM_PING,
  ROOM_PONG,
  type RoomDenial,
  type RoomPollResponse,
  type RoomSettings,
  roomSettingsSchema,
  type ServerMessage,
  normalizeRoomSettings,
  other,
  type Variant,
  variantOf,
} from "@papergenerals/game";
import { DurableObject } from "cloudflare:workers";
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
  planLive,
  removed,
  written,
} from "./live-games";
import { enterRoom, leaveRoom, releaseGame, stopHosting } from "./presence";
import {
  type Admission,
  admit,
  cooldownBan,
  kickBan,
  kickRefusal,
  liveBans,
} from "./room-access";
import { newKeySalt } from "./person-key";
import {
  type Attachment,
  RoomAudience,
  chatFor,
  keyOf,
  send,
} from "./room-audience";
import {
  ConnectionLimiter,
  KICKS_PER_MINUTE,
  MAX_MESSAGE_BYTES,
  messageKind,
  pollTooSoon,
  SlidingWindow,
} from "./room-limits";
import { POLL_PERSIST_GAP_MS, RoomPollers } from "./room-pollers";
import { removeLiveGame, syncOpenRoom, writeLiveGame } from "./room-records";
import {
  freshRoom,
  markAway,
  nextAlarmAt,
  type RoomData,
  ROOM_TTL_MS,
  sideOf,
} from "./room-data";
import { type Conn, RoomMatch } from "./room-match";

export { EMOTE_FLUSH_MS } from "./room-audience";
export const ROOM_HEADER = "x-pg-room";

export class GameRoom extends DurableObject<Env> {
  private readonly match: RoomMatch;
  /** Polling clients (compatibility mode). */
  private readonly pollers: RoomPollers;
  private readonly audience: RoomAudience;
  /** Per-connection message limits (socket cid / `poll:<id>`); reset by hibernation. */
  private limiters = new Map<string, ConnectionLimiter>();
  /** The host's 「请出房间」 a minute. */
  private kicks = new SlidingWindow(KICKS_PER_MINUTE, 60_000);
  /** The pending alarm as last set by us (null after it fired / on wake-up). */
  private alarmAt: number | null = null;
  /** Since this instance woke up (dev diagnostics, see debugInfo). */
  private wsMessages = 0;
  private alarmWrites = 0;
  private saves = 0;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.pollers = new RoomPollers(ctx.storage);
    this.audience = new RoomAudience(ctx, this.pollers);
    this.match = new RoomMatch(env, this.audience, {
      save: () => this.save(),
      scheduleAlarm: () => this.scheduleAlarm(),
      kick: (conn, identity, key) => this.kick(conn, identity, key),
    });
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
        this.match.reset(stored);
      }
      await this.pollers.load();
    });
  }

  private get data() {
    return this.match.data;
  }

  private get game() {
    return this.match.game;
  }

  // ------------------------------------------------------------ RPC (from the Worker / API)

  /** Create the room with settings. Fails if a game already started here. */
  async init(code: string, settings: RoomSettings, host: Identity) {
    if (this.data && (this.data.status !== "waiting" || this.data.moves.length))
      throw new Error("room_in_use");
    this.match.reset(
      freshRoom(code, roomSettingsSchema.parse(settings), host.id)
    );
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
      players: this.audience.playerInfos(d),
    };
  }

  /**
   * 「一次只下一盘」 check from PlayerRooms (G1): is `id` seated in a game
   * in progress here?
   */
  async seatedInGame(id: string) {
    return this.data?.status === "playing" && !!sideOf(this.data, id);
  }

  /** The home page's 「你还有一局在下」 (G1): my game here, or null. No ids. */
  async gameFor(id: string): Promise<CurrentGame | null> {
    return this.match.gameFor(id);
  }

  // ------------------------------------------------------------ WebSocket / HTTP

  async fetch(request: Request): Promise<Response> {
    const identity = decodeIdentity(request.headers.get(IDENTITY_HEADER));
    const code = request.headers.get(ROOM_HEADER);
    if (!identity || !code) return new Response("Bad request", { status: 400 });
    const ip = request.headers.get(IP_HEADER) ?? "";
    const device = request.headers.get(DEVICE_HEADER) ?? "";
    const url = new URL(request.url);
    const actionName = url.pathname.slice(url.pathname.lastIndexOf("/") + 1);
    // 观战链接 /r/CODE?watch=1: never take a seat.
    const watch = url.searchParams.get("watch") === "1";
    const action =
      request.headers.get("Upgrade") === "websocket"
        ? "ws"
        : request.method === "GET" && actionName === "state"
          ? "state"
          : request.method === "POST" &&
              (actionName === "send" ||
                actionName === "leave" ||
                actionName === "resign")
            ? actionName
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
      const settings = roomSettingsSchema.parse({ listed: false });
      this.match.reset(freshRoom(code, settings, identity.id));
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

    const back = this.match.awayNow(identity.id);
    const seated = await this.match.seat(identity, watch);
    // Back after a deadline passed while the other one was away too (G1).
    if (this.data?.status === "playing") await this.match.checkDeadlines();
    await this.save();
    const d = this.data!;
    send(server, {
      t: "state",
      state: this.audience.stateFor(d, this.game, identity.id),
    });
    if (back && d.status === "playing") send(server, { t: "welcome_back" });
    const log = chatFor(d, identity.id);
    if (log.length) send(server, { t: "chat_log", lines: log });
    this.audience.announce(d, this.game, seated, server);
    if (d.status === "playing") await this.scheduleAlarm();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    this.wsMessages++;
    // Normally auto-answered (see constructor); never treat it as a message.
    if (raw === ROOM_PING) return void ws.send(ROOM_PONG);
    const att = ws.deserializeAttachment() as Attachment;
    const conn: Conn = { send: (m) => send(ws, m) };
    const text = typeof raw === "string" ? raw : new TextDecoder().decode(raw);
    const msg = await this.checkMessage(
      conn,
      att.identity,
      att.cid ?? att.identity.id,
      text
    );
    if (msg) await this.match.handleMessage(conn, att.identity, msg);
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
    const msg = parseClientMessage(variantOf(this.data?.settings), text);
    if (msg) {
      const kind = messageKind(msg);
      if (limiter.allow(kind, now)) return msg;
      if (kind === "chat")
        this.match.reject(conn, "rate_limited", "说话太快啦，歇一会儿再发吧");
      else if (kind === "emote")
        this.match.reject(conn, "emote_too_fast", "贴图发得太快啦，3 秒一个");
      else this.match.reject(conn, "too_fast", "操作太快啦，慢一点");
    } else this.match.reject(conn, "bad_message", "无法识别的消息");
    if (limiter.refused(now)) await this.coolDown(identity);
    return null;
  }

  /** Too many refused messages: send the person away for COOLDOWN_MS. */
  private async coolDown(identity: Identity) {
    const d = this.data;
    if (!d) return;
    const ban = cooldownBan(identity.id, this.audience.ipsOf(identity.id));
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
    if (
      known &&
      pollTooSoon(known.lastPoll, !!sideOf(this.data, identity.id), now)
    )
      return Response.json(
        { error: "刷新太快啦", code: "poll_too_fast" },
        { status: 429, headers: { "cache-control": "no-store" } }
      );
    if (!known) {
      const admission = await this.admitVisitor(identity, ip, watch);
      if (!admission.ok) return deniedJson(admission.denied);
    }
    if (device) this.audience.pollDevices.set(identity.id, device);
    const prev = this.pollers.seen(identity, now, ip);
    if (!prev) {
      const back = this.match.awayNow(identity.id);
      const seated = await this.match.seat(identity, watch);
      if (this.data!.status === "playing") await this.match.checkDeadlines();
      if (back && this.data!.status === "playing")
        messages.push({ t: "welcome_back" });
      await this.save();
      await this.pollers.save();
      this.audience.announce(this.data!, this.game, seated);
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
    if (msg && msg.t !== "ping")
      await this.match.handleMessage(conn, identity, msg);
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
    const emotes = this.audience.recentReactions();
    const body: RoomPollResponse = {
      state: this.audience.stateFor(this.data!, this.game, identity.id),
      chat: chatFor(this.data!, identity.id),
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

  async webSocketClose(ws: WebSocket) {
    const { identity, cid } = ws.deserializeAttachment() as Attachment;
    if (cid) this.limiters.delete(cid);
    await this.onGone(identity, ws);
  }

  async webSocketError(ws: WebSocket) {
    await this.webSocketClose(ws);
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
    if (d.status === "playing") await this.match.checkDeadlines();
    else if (d.status === "ended") await this.match.tellVacancy();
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
        this.match.reset(null);
        this.limiters.clear();
        this.audience.pollDevices.clear();
        this.audience.elsewhere.clear();
        this.pollers.clear();
        return;
      }
      d.expiresAt = Date.now() + ROOM_TTL_MS;
      await this.save();
    }
    await this.scheduleAlarm();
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
      admit(d, who, { watch, spectators: this.audience.spectators(d) });
    const first = check();
    if (!first.ok || this.audience.isHere(identity.id)) return first;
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
      this.audience.elsewhere.set(identity.id, listed.playing);
    else this.audience.elsewhere.delete(identity.id);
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
    const gone = Object.keys(d.present).filter(
      (id) => !this.audience.isHere(id)
    );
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
    const target = [...this.audience.visitors().values()].find(
      (v) => keyOf(d, v.id) === key
    );
    if (!target) return; // already gone
    if (kickRefusal(d, identity.id, target.id))
      return this.match.reject(conn, "not_allowed", "只有房主能请观众离开");
    if (!this.kicks.allow())
      return this.match.reject(conn, "too_fast", "操作太快啦，慢一点");
    d.bans = [
      ...liveBans(d),
      kickBan(d, target.id, this.audience.ipsOf(target.id)),
    ];
    await this.save();
    await this.dismiss(target, { code: "kicked" });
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
    const side = sideOf(d, identity.id);
    if (d && side && d.status === "playing")
      await this.match.end(other(side), "resign");
    // Not (or no longer) their game here: clear a stale entry anyway.
    else await releaseGame(this.env, identity.id, code, null);
    return new Response(null, { status: 204 });
  }

  /**
   * A socket closed or a poller timed out (`at`: when it stopped polling):
   * free the seat or start the grace period.
   */
  private async onGone(identity: Identity, ws?: WebSocket, at = Date.now()) {
    const d = this.data;
    if (!d) return;
    if (this.audience.isHere(identity.id, ws)) return;
    const side = sideOf(d, identity.id);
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
    if (this.data)
      this.audience.announce(this.data, this.game, seatsChanged, ws);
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
    const row = forceRemove
      ? null
      : liveRow(d, () => this.audience.liveView(d, this.game), now);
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
  if (raw.length > MAX_MESSAGE_BYTES) return null;
  try {
    const parsed = clientMessageSchemaFor(variant).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
