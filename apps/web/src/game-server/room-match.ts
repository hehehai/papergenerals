/**
 * A room's match, shared by WebSockets and polling. Seats, messages, clocks
 * and round transitions all use the same live record and rules engine. The
 * Durable Object owns the connections, storage and single alarm.
 */
import {
  EMOTE_FALLBACK,
  avatarOf,
  publicPieceSet,
  type ChatLine,
  type ClientMessage,
  createGame,
  type CurrentGame,
  type FinishedGame,
  type EndReason,
  finalOutcome,
  gameFromMoves,
  isVoidReason,
  type GameResult,
  QUICK_CHAT_FALLBACK,
  type RoomErrorCode,
  type ServerMessage,
  type Side,
  other,
  type VariantGame,
} from "@papergenerals/game";
import { filterChat } from "./chat-filter";
import type { Identity } from "./identity";
import { claimGame, gameElsewhere, releaseGame, stopHosting } from "./presence";
import { keyOf, type RoomAudience } from "./room-audience";
import { recordGame } from "./room-records";
import {
  appendChat,
  awayInfo,
  deadlineOutcome,
  endableBy,
  flaggedSide,
  type RoomData,
  ROOM_TTL_MS,
  SEAT_FREE_AFTER_MS,
  type Seat,
  seatFor,
  sideOf,
  sitDown,
  startGame,
  startRematch,
} from "./room-data";

/** Where a reply goes: a WebSocket, or the body of an HTTP (polling) response. */
export interface Conn {
  send(msg: ServerMessage): void;
}

interface RoomEffects {
  save(): Promise<void>;
  scheduleAlarm(): Promise<void>;
  kick(conn: Conn, identity: Identity, key: string): Promise<void>;
}

export class RoomMatch {
  data: RoomData | null = null;
  game: VariantGame = createGame();

  constructor(
    private env: Env,
    private audience: RoomAudience,
    private room: RoomEffects
  ) {}

  /** New, restored after hibernation, or expired: replace both together. */
  reset(data: RoomData | null) {
    this.game = data
      ? gameFromMoves(data.settings.variant, data.moves)
      : createGame();
    this.data = data;
  }

  /** The home page's 「你还有一局在下」 (G1): my game here, or null. No ids. */
  gameFor(id: string): CurrentGame | null {
    const d = this.data;
    const side = sideOf(d, id);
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

  // ------------------------------------------------------------ seating

  /**
   * Seat the visitor if possible (never with the watch link). Returns
   * whether the seats changed (then everyone gets the full state).
   */
  async seat(identity: Identity, watch = false): Promise<boolean> {
    const d = this.data!;
    // Never trust what is stored or forwarded: re-validate the avatar.
    const seat: Seat = { ...identity, avatar: avatarOf(identity) };
    const existing = sideOf(d, identity.id);
    if (existing) {
      d.awayDeadline[existing] = null;
      if (d.leftAt) delete d.leftAt[existing];
      this.audience.notePlayers(d);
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
    this.audience.notePlayers(d);
    if (
      d.seats.r &&
      d.seats.b &&
      (await this.claimSeats()) &&
      d.status === "waiting"
    ) {
      this.startRound();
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
    if (!this.audience.elsewhere.has(id)) return false;
    const code = await gameElsewhere(this.env, id, this.data!.code);
    if (code) this.audience.elsewhere.set(id, code);
    else this.audience.elsewhere.delete(id);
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
      for (const { seat } of seats) this.audience.elsewhere.delete(seat.id);
      return true;
    }
    for (const [i, { side, seat }] of seats.entries()) {
      const r = results[i]!;
      if (r.ok) {
        await releaseGame(this.env, seat.id, d.code, null);
        continue;
      }
      this.audience.elsewhere.set(seat.id, r.code);
      if (rematch) d.rematch[side] = false;
      else d.seats[side] = null;
    }
    return false;
  }

  private startRound(rematch = false) {
    const d = this.data!;
    this.game = createGame(d.settings.variant);
    if (rematch) startRematch(d);
    else startGame(d);
    this.audience.notePlayers(d);
    if (rematch) void this.room.scheduleAlarm();
  }

  /** A seated player away from the live game (coming back now: 欢迎回来). */
  awayNow(id: string) {
    const d = this.data;
    const side = sideOf(d, id);
    return !!d && !!side && d.status === "playing" && !!d.awayDeadline[side];
  }

  /**
   * A player's seat has just become vacant (they left after the game):
   * the full state, so spectators see 「坐下来下一盘」.
   */
  async tellVacancy() {
    const d = this.data!;
    const now = Date.now();
    const due = Object.values(d.leftAt ?? {})
      .map((t) => t + SEAT_FREE_AFTER_MS)
      .filter((t) => t <= now);
    if (!due.length || Math.max(...due) <= (d.vacancyToldAt ?? 0)) return;
    d.vacancyToldAt = now;
    await this.room.save();
    this.audience.broadcastState(d, this.game);
  }

  // ------------------------------------------------------------ client messages

  async handleMessage(conn: Conn, identity: Identity, msg: ClientMessage) {
    if (msg.t === "ping") {
      conn.send({ t: "pong", at: msg.at ?? 0, serverTime: Date.now() });
      return;
    }
    const d = this.data;
    if (!d) return;
    const side = sideOf(d, identity.id);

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
        this.audience.broadcast({
          t: "moved",
          move: res.record,
          ply: this.game.moves.length,
          clocks: d.clocks,
          serverTime: now,
        });
        if (this.game.over)
          await this.end(this.game.result!, this.game.reason!);
        else {
          await this.room.save();
          await this.room.scheduleAlarm();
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
        await this.room.save();
        this.audience.broadcast({ t: "draw_offer", from: side });
        return;
      case "draw_answer":
        if (!side || d.status !== "playing" || d.drawOffer !== other(side))
          return;
        if (msg.accept) await this.end("draw", "agreement");
        else {
          d.drawOffer = null;
          await this.room.save();
          this.audience.broadcast({ t: "draw_declined", by: side });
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
          this.startRound(true);
        await this.room.save();
        this.audience.broadcastState(d, this.game);
        return;
      }
      case "emote":
      case "chat":
      case "quick": {
        // Stickers and quick phrases keep their Chinese text for older clients.
        let text: string;
        let masked = false;
        if (msg.t === "emote") {
          if (!side && d.settings.allowEmotes === false)
            return this.reject(conn, "not_allowed", "这个房间观众不能发贴图");
          if (!msg.chat) {
            // A reaction over my avatar on the bench: spectators only.
            if (side)
              return this.reject(conn, "not_allowed", "棋手在聊天里发贴图");
            return this.audience.queueReaction(keyOf(d, identity.id), msg.id);
          }
          text = `[${EMOTE_FALLBACK[msg.id]}]`;
        } else if (msg.t === "quick") text = QUICK_CHAT_FALLBACK[msg.id];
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
          key: keyOf(d, identity.id),
          text,
          ...(msg.t === "quick" ? { quick: msg.id } : {}),
          ...(msg.t === "emote" ? { emote: msg.id } : {}),
          ...(masked ? { masked: true as const } : {}),
          at: Date.now(),
        };
        d.chat = appendChat(d.chat, line);
        await this.room.save();
        this.audience.broadcastChat(d, line);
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
        const free = this.audience.vacant(d);
        if (!free.length)
          return this.reject(conn, "not_allowed", "现在没有空座");
        const waiting = d.status === "waiting";
        if (waiting) {
          if (!(await this.seat(identity))) return;
        } else {
          sitDown(d, free[0]!, { ...identity, avatar: avatarOf(identity) });
          this.audience.notePlayers(d);
        }
        await this.room.save();
        this.audience.broadcastState(d, this.game);
        if (waiting && this.data!.status === "playing")
          await this.room.scheduleAlarm();
        return;
      }
      case "kick":
        return this.room.kick(conn, identity, msg.key);
      case "designs":
        if (!side) return;
        if (!d.settings.allowCustomPieces)
          return this.reject(conn, "custom_disabled", "这个房间只允许经典棋子");
        d.designs[side] = publicPieceSet(msg.designs);
        await this.room.save();
        this.audience.broadcast({
          t: "designs",
          side,
          designs: d.designs[side],
        });
        return;
    }
  }

  reject(
    conn: Conn,
    code: RoomErrorCode,
    message: string,
    identity?: Identity
  ) {
    conn.send({ t: "error", code, message });
    // Resync the client so it can recover from optimistic updates.
    if (identity)
      conn.send({
        t: "state",
        state: this.audience.stateFor(this.data!, this.game, identity.id),
      });
  }

  // ------------------------------------------------------------ clocks & deadlines

  private flagged(now: number): Side | null {
    return flaggedSide(this.data?.clocks, this.game.turn, now);
  }

  /** Flags and leave deadlines, decided in a fixed order (room-data `deadlineOutcome`). */
  async checkDeadlines() {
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

  // ------------------------------------------------------------ ending

  async end(asEnded: GameResult, endedBy: EndReason) {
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
    await this.room.save();
    await this.releasePlayers(result, reason, now);
    this.audience.broadcast({ t: "ended", result, reason });
    this.audience.broadcastState(d, this.game);
    this.audience.revealChat(d);
    await this.room.scheduleAlarm();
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
        const last: FinishedGame | null = this.audience.isHere(seat.id)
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
}
