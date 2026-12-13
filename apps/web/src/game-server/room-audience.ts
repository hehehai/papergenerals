/**
 * The room's connected people and what each may see. Sockets are owned by
 * the runtime, pollers by RoomPollers. No presence snapshots survive an
 * await: connections, seats and deadlines can all change meanwhile.
 */
import {
  type AudienceMember,
  avatarOf,
  boardText,
  type ChatLine,
  type EmoteId,
  type EmoteReaction,
  lastMoveText,
  type PlayerInfo,
  type RoomState,
  sameNetwork,
  type ServerMessage,
  SPECTATOR_LIMIT,
  type VariantGame,
} from "@papergenerals/game";
import type { Identity } from "./identity";
import type { LiveView } from "./live-games";
import { personKey } from "./person-key";
import {
  awayInfo,
  chatVisible,
  type RoomData,
  type Seat,
  sideOf,
  vacantSeats,
} from "./room-data";
import type { RoomPollers } from "./room-pollers";

export interface Attachment {
  identity: Identity;
  /** Since 观战 W1 (sockets accepted before have neither). */
  ip?: string;
  /** Connection id (its rate limits). */
  cid?: string;
  /** The browser (identity.ts `deviceToken`; since G1 phase 3). */
  device?: string;
}

/** Bench reactions are merged this long, then sent together. */
export const EMOTE_FLUSH_MS = 1000;
/** Polling clients get the reactions of this long (they poll every ~5 s). */
const RECENT_EMOTES_MS = 6000;

/** Only room-specific keys go on the wire, never a person's raw id. */
export const keyOf = (d: RoomData, id: string) =>
  personKey(d.keySalt ?? d.code, id);

export function chatFor(d: RoomData, id: string) {
  if (d.status !== "playing" || !sideOf(d, id)) return d.chat;
  return d.chat.filter((line) => chatVisible(line, true, d.status));
}

function sendText(ws: WebSocket, text: string) {
  try {
    ws.send(text);
  } catch {
    // socket already closed
  }
}

export function send(ws: WebSocket, msg: ServerMessage) {
  sendText(ws, JSON.stringify(msg));
}

const identityOf = (ws: WebSocket) =>
  (ws.deserializeAttachment() as Attachment).identity;

export class RoomAudience {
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
  readonly elsewhere = new Map<string, string>();
  /** Pollers' browsers (id → device token; sockets keep theirs in the attachment). */
  readonly pollDevices = new Map<string, string>();

  constructor(
    private ctx: DurableObjectState,
    private pollers: RoomPollers
  ) {}

  /** Connected here now (another open socket than `except`, or polling). */
  isHere(id: string, except?: WebSocket) {
    return (
      this.pollers.active(id) ||
      this.ctx
        .getWebSockets(id)
        .some((ws) => ws !== except && ws.readyState === WebSocket.OPEN)
    );
  }

  /** One entry per person, in arrival order (sockets first). */
  visitors() {
    const people = new Map<string, Identity>();
    const add = (who: Identity) => {
      if (!people.has(who.id)) people.set(who.id, who);
    };
    for (const ws of this.ctx.getWebSockets())
      if (ws.readyState === WebSocket.OPEN) add(identityOf(ws));
    for (const p of this.pollers.activeOnes()) add(p.identity);
    return people;
  }

  /** Only bans need IPs; kickBan/cooldownBan deduplicate them. */
  ipsOf(id: string) {
    const ips: string[] = [];
    for (const ws of this.ctx.getWebSockets(id)) {
      if (ws.readyState !== WebSocket.OPEN) continue;
      const { ip } = ws.deserializeAttachment() as Attachment;
      if (ip) ips.push(ip);
    }
    const ip = this.pollers.get(id)?.ip;
    if (ip && this.pollers.active(id)) ips.push(ip);
    return ips;
  }

  /**
   * 防刷胜率 (G1 phase 3): remember each seated player's browser, and
   * whether the two are on the same network during the game (only that
   * conclusion; `present` has the addresses anyway). Called when people
   * sit down, come back, and when a game starts. No storage write of its
   * own (the callers save).
   */
  notePlayers(d: RoomData) {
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

  vacant(d: RoomData) {
    return vacantSeats(d, (id) => this.isHere(id));
  }

  /** Remove the seats from a fresh visitors snapshot. */
  spectators(d: RoomData, people = this.visitors()) {
    if (d.seats.r) people.delete(d.seats.r.id);
    if (d.seats.b) people.delete(d.seats.b.id);
    return people;
  }

  /** What 「正在对局」 shows of this room now (live-games.ts). */
  liveView(d: RoomData, game: VariantGame): LiveView {
    const last = game.moves.at(-1);
    const people = this.visitors();
    const someoneHere = people.size > 0;
    return {
      board: boardText(game.board),
      lastMove: last ? lastMoveText(last.from, last.to) : "",
      ply: game.moves.length,
      turn: game.turn,
      spectators: this.spectators(d, people).size,
      vacant: this.vacant(d).length,
      someoneHere,
    };
  }

  playerInfos(d: RoomData, people?: Map<string, Identity>) {
    const info = (s: Seat | null): PlayerInfo | null =>
      s && {
        id: keyOf(d, s.id),
        name: s.name,
        image: s.image,
        avatar: avatarOf(s),
        guest: s.guest,
        connected: people ? people.has(s.id) : this.isHere(s.id),
      };
    return { r: info(d.seats.r), b: info(d.seats.b) };
  }

  private presence(d: RoomData) {
    const people = this.visitors();
    const players = this.playerInfos(d, people);
    const bench = this.spectators(d, people);
    const audience: AudienceMember[] = [];
    for (const person of bench.values()) {
      if (audience.length >= SPECTATOR_LIMIT) break;
      audience.push({
        key: keyOf(d, person.id),
        name: person.name,
        avatar: avatarOf(person),
        guest: person.guest,
      });
    }
    return { players, spectators: bench.size, audience };
  }

  /** The state without `you` (computed once per broadcast). */
  private sharedState(d: RoomData, game: VariantGame): Omit<RoomState, "you"> {
    const away = awayInfo(d);
    const vacant = this.vacant(d);
    return {
      code: d.code,
      settings: d.settings,
      status: d.status,
      ...this.presence(d),
      ...(Object.keys(away).length ? { away } : {}),
      ...(d.status === "playing"
        ? { turnSince: d.turnSince ?? d.startedAt ?? Date.now() }
        : {}),
      ...(vacant.length ? { vacant } : {}),
      moves: game.moves,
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

  stateFor(
    d: RoomData,
    game: VariantGame,
    id: string,
    shared = this.sharedState(d, game)
  ): RoomState {
    const side = sideOf(d, id);
    const key = keyOf(d, id);
    const elsewhere = this.elsewhere.get(id);
    return {
      ...shared,
      // 「计不计入胜率」: to the two players only (G1 phase 3).
      ...(side && d.status === "ended" && d.counted
        ? { counted: d.counted }
        : {}),
      you: {
        side,
        id: key,
        host: id === d.hostId,
        key,
        ...(elsewhere && !side ? { elsewhere } : {}),
      },
    };
  }

  broadcast(
    msg: ServerMessage,
    except?: WebSocket,
    include?: (id: string) => boolean
  ) {
    let text: string | undefined;
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except || ws.readyState !== WebSocket.OPEN) continue;
      if (include && !include(identityOf(ws).id)) continue;
      sendText(ws, (text ??= JSON.stringify(msg)));
    }
  }

  broadcastState(d: RoomData, game: VariantGame, except?: WebSocket) {
    let shared: Omit<RoomState, "you"> | undefined;
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except || ws.readyState !== WebSocket.OPEN) continue;
      shared ??= this.sharedState(d, game);
      send(ws, {
        t: "state",
        state: this.stateFor(d, game, identityOf(ws).id, shared),
      });
    }
  }

  /** Seats changed: full state. Otherwise just send who came or went. */
  announce(
    d: RoomData,
    game: VariantGame,
    seatsChanged: boolean,
    except?: WebSocket
  ) {
    if (seatsChanged) return this.broadcastState(d, game, except);
    this.broadcast(
      { t: "presence", ...this.presence(d), away: awayInfo(d) },
      except
    );
  }

  broadcastChat(d: RoomData, line: ChatLine) {
    this.broadcast(
      { t: "chat", line },
      undefined,
      chatVisible(line, true, d.status) ? undefined : (id) => !sideOf(d, id)
    );
  }

  /** After the game, the players catch up with the hidden 「观众席」. */
  revealChat(d: RoomData) {
    if (
      d.status === "ended" &&
      d.chat.some((line) => line.channel === "audience")
    )
      this.broadcast(
        { t: "chat_log", lines: d.chat },
        undefined,
        (id) => !!sideOf(d, id)
      );
  }

  recentReactions() {
    const now = Date.now();
    return this.recentEmotes.filter((r) => now - r.at < RECENT_EMOTES_MS);
  }

  /**
   * Bench reactions go out merged (「👏×5」), at most one broadcast per
   * EMOTE_FLUSH_MS however many come in. The first one after a quiet
   * EMOTE_FLUSH_MS goes out at once; later ones wait for the end of that
   * second. (A pending timer keeps the room from hibernating — billed
   * duration — so a lone reaction does not start one.)
   */
  queueReaction(key: string, id: EmoteId) {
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
}
