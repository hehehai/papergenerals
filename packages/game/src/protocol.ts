/**
 * The room protocol: settings, the messages between a client and its room
 * (WebSocket or the polling fallback), the room state, quick chat. Plain
 * types and data; their validation (zod) is in protocol-schema.ts.
 */
import type { AvatarConfig } from "./avatar";
import type { EmoteId } from "./emotes";
import type { PieceSetDesigns } from "./design";
import type { Side } from "./board";
import type { EndReason, GameResult, MoveRecord } from "./game";
import { type Variant, variantOf } from "./variant";
import type { Counting } from "./fair-play";
import type {
  clientMessageSchema,
  roomSettingsSchema,
  timeControlSchema,
} from "./protocol-schema";
import type { z } from "zod";

// ---------------------------------------------------------------- settings
export type TimeControl = z.infer<typeof timeControlSchema>;

export const TIME_CONTROLS = {
  "5+3": { initialMs: 5 * 60_000, incrementMs: 3_000 },
  "10+5": { initialMs: 10 * 60_000, incrementMs: 5_000 },
  "15+10": { initialMs: 15 * 60_000, incrementMs: 10_000 },
} as const satisfies Record<string, TimeControl>;

export type RoomSettings = z.infer<typeof roomSettingsSchema>;

/**
 * Settings stored before variants existed (a room's persisted state) lack
 * `variant`: they are xiangqi; before 观战 settings, `allowSpectators`: on.
 * Never throws; the rest is kept as stored.
 */
export function normalizeRoomSettings(
  settings: Omit<
    RoomSettings,
    "variant" | "allowSpectators" | "allowEmotes"
  > & {
    variant?: unknown;
    allowSpectators?: unknown;
    allowEmotes?: unknown;
  }
): RoomSettings {
  return {
    ...settings,
    variant: variantOf(settings),
    allowSpectators: settings.allowSpectators !== false,
    allowEmotes: settings.allowEmotes !== false,
  };
}

export const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const ROOM_CODE_RE = new RegExp(`^[${ROOM_CODE_ALPHABET}]{4,8}$`);

/** A room code: 4–8 characters of ROOM_CODE_ALPHABET (upper case, no 0 O 1 I). */
export const isRoomCode = (code: unknown): code is string =>
  typeof code === "string" && ROOM_CODE_RE.test(code);

export function randomRoomCode(length = 4) {
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(length));
  return Array.from(
    bytes,
    (b: number) => ROOM_CODE_ALPHABET[b % ROOM_CODE_ALPHABET.length]
  ).join("");
}

// ---------------------------------------------------------------- quick chat
/**
 * 快捷聊天 phrases. Clients send only the id (`{ t: "quick", id }`) and
 * every player shows it in their own language; the server adds the Chinese
 * text to the chat line for clients from before quick ids existed.
 */
export const QUICK_CHAT_IDS = [
  "hello",
  "nice_move",
  "hurry",
  "rematch",
  "haha",
] as const;
export type QuickChatId = (typeof QUICK_CHAT_IDS)[number];

/** Chinese text of each phrase (fallback `text` of quick chat lines). */
export const QUICK_CHAT_FALLBACK: Record<QuickChatId, string> = {
  hello: "你好！",
  nice_move: "好棋！",
  hurry: "快点吧～",
  rematch: "再来一局？",
  haha: "哈哈",
};

// ---------------------------------------------------------------- spectators (观战)
/** At most this many spectators (different people) watch one room. */
export const SPECTATOR_LIMIT = 8;
/** One person (account, or guest id) is in at most this many rooms at once. */
export const ROOMS_PER_PERSON = 3;

/**
 * Someone on the bench (观众席). No ids: a guest id is the guest's only
 * credential, so people are told apart by `key`, an opaque per-room hash
 * (same as PlayerInfo.id; also the target of the host's `kick`).
 */
export interface AudienceMember {
  key: string;
  name: string;
  avatar: AvatarConfig;
  guest: boolean;
}

/** A room someone is connected to (the 「每人最多 3 个房间」 list). */
export interface PresenceRoom {
  code: string;
  /** Seated there when they came in (leaving a live game ends it after RECONNECT_GRACE_MS). */
  seated: boolean;
}

// ---------------------------------------------------------------- leaving a game (离开与结束对局)
/**
 * A player who leaves a live game (closed page, lost connection, phone in
 * the background) keeps the seat this long; then the game ends (abandon).
 * docs/方案-离开与结束对局.md §5: 3 minutes (90 s before G1).
 */
export const RECONNECT_GRACE_MS = 3 * 60_000;
/** Away this long, the player who stayed may end the game (「不等了，结束对局」). */
export const AWAY_END_AFTER_MS = RECONNECT_GRACE_MS / 2;

/** A seated player who left a live game (RoomState.away, server times). */
export interface AwayInfo {
  /** When they left. */
  since: number;
  /** The game ends at this time unless they come back. */
  until: number;
  /** From this time the other player may end the game (`end_game`). */
  endFrom: number;
}

// ---------------------------------------------------------------- one game at a time (G1 phase 2)
/**
 * The game a person is playing now (docs/方案-离开与结束对局.md §3.C), for
 * the home page's 「你还有一局在下」 note. No ids: names and the room code.
 */
export interface CurrentGame {
  code: string;
  variant: Variant;
  /** Moves played so far. */
  ply: number;
  /** My side. */
  side: Side;
  opponent: { name: string; avatar: AvatarConfig; guest: boolean } | null;
  /** Untimed: null. */
  timeControl: TimeControl | null;
  /** Me / the opponent away from the game (RoomState.away). */
  away?: { me?: AwayInfo; foe?: AwayInfo };
  /** Server time of this answer (for the countdowns). */
  serverTime: number;
}

/**
 * A game that ended while the person was not in the room (they left, the
 * opponent resigned, time ran out…): told once on the home page (§3.D).
 */
export interface FinishedGame {
  code: string;
  variant: Variant;
  /** `void`: 作废 (since G1 phase 3). */
  outcome: "win" | "loss" | "draw" | "void";
  /** Does it count for my win rate (since G1 phase 3; absent: not known). */
  counted?: boolean;
  reason: EndReason;
  opponent: string;
  ply: number;
  endedAt: number;
}

/** `game.mine`: my game in progress, and a result I have not seen yet. */
export interface MyGames {
  playing: CurrentGame | null;
  last: FinishedGame | null;
}

/**
 * Why a room did not let you in (or sent you away): WebSocket `denied`
 * (then the room closes the socket), HTTP 403 `{ denied }` when polling.
 * Clients must not reconnect on their own after one.
 */
export type RoomDenial =
  /** All SPECTATOR_LIMIT bench places are taken (no queue). */
  | { code: "spectators_full"; limit: number }
  /** The host turned 「允许观战」 off and both seats are taken. */
  | { code: "no_spectators" }
  /** The host asked you to leave: not before this game ends / the next starts. */
  | { code: "kicked" }
  /** Already in ROOMS_PER_PERSON rooms (leave one of `rooms` first). */
  | { code: "too_many_rooms"; limit: number; rooms: PresenceRoom[] }
  /** Too many room connections from this network. */
  | { code: "too_many_rooms_ip" }
  /** Too many joins a minute (per IP / per person). */
  | { code: "join_rate_limited" }
  /** Too many rejected messages: not back in this room until `until`. */
  | { code: "cooldown"; until: number }
  /** You left this room from another page (the 3-room list). */
  | { code: "left" };

export type RoomDenialCode = RoomDenial["code"];

/** WebSocket close code after a `denied` message (clients don't reconnect). */
export const ROOM_DENIED_CLOSE = 4001;

// ---------------------------------------------------------------- client → server
/** Validated by `clientMessageSchemaFor(variant)` (protocol-schema.ts). */
export type ClientMessage = z.infer<typeof clientMessageSchema>;

// ---------------------------------------------------------------- server → client
export interface PlayerInfo {
  /**
   * The player's key in this room (stable within the room, opaque). Since
   * 观战 W1 never the account / guest id: a guest id is the guest's
   * credential. Only use it to tell people apart (avatar seed, sounds).
   */
  id: string;
  name: string;
  image: string | null;
  /** 手绘组合头像 (saved, or the fixed one of the id); shown to everyone. */
  avatar: AvatarConfig;
  guest: boolean;
  connected: boolean;
}

export interface Clocks {
  /** Remaining ms for each side at `since`. */
  r: number;
  b: number;
  /** Server time (ms) when the running clock (side to move) started, or null when paused. */
  since: number | null;
}

export interface RoomState {
  code: string;
  settings: RoomSettings;
  status: "waiting" | "playing" | "ended";
  players: Record<Side, PlayerInfo | null>;
  /** Number of spectators (people, not pages). */
  spectators: number;
  /** The first SPECTATOR_LIMIT spectators (since 观战 W1; absent from older rooms). */
  audience?: AudienceMember[];
  /**
   * Players who left the live game and the countdown until it ends (since
   * G1). Absent: nobody is away (and in older rooms).
   */
  away?: Partial<Record<Side, AwayInfo>>;
  /**
   * While playing: server time the side to move started thinking (since G1
   * phase 3; untimed games: 10 minutes later the other may end the game,
   * STALL_END_AFTER_MS). Clients move it to `moved.serverTime`.
   */
  turnSince?: number;
  /**
   * After a game, to its two players only: does it count for their win
   * rates (「这盘不计胜：对局太短」, since G1 phase 3). Absent: not stored
   * (two guests) or an older room.
   */
  counted?: Counting;
  /**
   * Seats a spectator may take now with `{ t: "sit" }` (「坐下来下一盘」,
   * since 观战 W2): after a game whose player left, or a free seat while
   * the room waits. Absent: none.
   */
  vacant?: Side[];
  moves: MoveRecord[];
  clocks: Clocks | null;
  result: GameResult | null;
  reason: EndReason | null;
  designs: Record<Side, PieceSetDesigns | null>;
  drawOffer: Side | null;
  rematch: Record<Side, boolean>;
  /** Number of games played in this room (rematches increment it). */
  round: number;
  you: {
    side: Side | null;
    /** My key in this room (same as my PlayerInfo.id / AudienceMember.key). */
    id: string;
    /** I created the room (may ask spectators to leave). */
    host?: boolean;
    /** My AudienceMember key (spectators: find myself on the bench). */
    key?: string;
    /**
     * I'm playing a game in another room (this code): I can't take a seat
     * here until it is over — watching is fine (since G1 phase 2).
     */
    elsewhere?: string;
  };
  serverTime: number;
}

/**
 * Chat channels (docs/方案-观战.md §5.4): 「对局」 (`game`) — the two players
 * speak, spectators read; 「观众席」 (`audience`) — spectators among
 * themselves, hidden from the players while their game is on (the room
 * does not even send it to them), readable once it ends.
 */
export type ChatChannel = "game" | "audience";

/** One merged bench reaction (`emotes` message). */
export interface EmoteReaction {
  key: string;
  id: EmoteId;
  n: number;
}

export interface ChatLine {
  from: Side | null;
  name: string;
  /**
   * `audience`: a spectator's line (since 观战 W2). Absent: the 「对局」
   * channel (and every line of older rooms).
   */
  channel?: "audience";
  /** The speaker's key in this room (avatar lookup; since 观战 W2). */
  key?: string;
  /** What was typed; for quick phrases the Chinese text (older clients). */
  text: string;
  /** Set for 快捷聊天: clients show the phrase in their own language. */
  quick?: QuickChatId;
  /** A sticker line (贴图表情, since 观战 W2): `text` is its Chinese name. */
  emote?: EmoteId;
  /**
   * Words in `text` were masked by the room's word filter (each one is
   * `***`; since 内容安全 M1). Pages draw a scribble over them.
   */
  masked?: true;
  at: number;
}

/**
 * `code` of the room's `error` messages. Clients translate the code; the
 * Chinese `message` stays as a fallback for older clients / unknown codes.
 * (`notice` carries free text; `game_over` / `not_your_turn` / `illegal`
 * are the MoveError of a rejected move.)
 */
export type RoomErrorCode =
  | "bad_message"
  | "not_playing"
  | "stale"
  | "game_over"
  | "not_your_turn"
  | "illegal"
  | "rate_limited"
  | "custom_disabled"
  /** Too many actions a second (not chat): the room's per-connection limit. */
  | "too_fast"
  /** Only the host can ask someone to leave, and only spectators. */
  | "not_allowed"
  /**
   * `end_game` too early (the other player is not away long enough) or
   * when there is nothing to end (since G1).
   */
  | "cannot_end"
  /**
   * Taking a seat (「坐下来下一盘」) while playing in another room (since G1
   * phase 2; RoomState.you.elsewhere has the room).
   */
  | "playing_elsewhere"
  /** Emotes: one every 3 seconds (since 观战 W2). */
  | "emote_too_fast"
  /**
   * A chat line with a web address, contact details or an ad: not sent
   * (since 内容安全 M1; only the sender is told).
   */
  | "chat_refused"
  | "notice";

/**
 * `code` of the JSON errors of the room HTTP endpoints (`{ error, code }`,
 * polling fallback): `error` is the Chinese fallback.
 */
export type RoomHttpErrorCode =
  | "room_not_found"
  | "not_joined"
  | "too_large"
  | "no_identity"
  /** Polled again too soon (see ROOM_POLL_MIN_GAP_MS): try again later. */
  | "poll_too_fast"
  /** Not let in: the body has `denied` (RoomDenial). */
  | "denied";

export type ServerMessage =
  | { t: "state"; state: RoomState }
  | {
      t: "moved";
      move: MoveRecord;
      ply: number;
      clocks: Clocks | null;
      serverTime: number;
    }
  | {
      t: "ended";
      result: GameResult;
      reason: EndReason;
    }
  | { t: "chat"; line: ChatLine }
  /**
   * Bench reactions of the last second, merged (since 观战 W2): who (bench
   * key), which emote, how many times (「👏×5」). Older clients ignore it.
   */
  | { t: "emotes"; items: EmoteReaction[] }
  /**
   * The chat so far that this client may see (since 观战 W2): on joining,
   * and to the players when their game ends (the 观众席 lines they did not
   * get while playing). Clients merge it with what they have.
   */
  | { t: "chat_log"; lines: ChatLine[] }
  | { t: "draw_offer"; from: Side }
  | { t: "draw_declined"; by: Side }
  | {
      /**
       * Someone came or went without a seat changing (seat changes send a
       * full `state`). `audience` since 观战 W1.
       */
      t: "presence";
      players: Record<Side, PlayerInfo | null>;
      spectators: number;
      audience?: AudienceMember[];
      /** Who is away from the live game (since G1; `{}`: nobody). */
      away?: Partial<Record<Side, AwayInfo>>;
    }
  /**
   * To a player coming back to their live game while it still runs (since
   * G1): 「欢迎回来，对局还在继续」. Older clients ignore it.
   */
  | { t: "welcome_back" }
  | { t: "denied"; denied: RoomDenial }
  | { t: "designs"; side: Side; designs: PieceSetDesigns | null }
  | { t: "error"; code: RoomErrorCode; message: string }
  | { t: "pong"; at?: number; serverTime?: number };

/**
 * Room keep-alive frames. The GameRoom answers `ROOM_PING` with `ROOM_PONG`
 * via WebSocket auto-response, without waking the hibernated Durable Object
 * (no request, no duration), so they must match exactly. Clock offsets come
 * from the `serverTime` of `state` / `moved` messages instead.
 */
export const ROOM_PING = '{"t":"ping"}';
export const ROOM_PONG = '{"t":"pong"}';

// ---------------------------------------------------------------- polling fallback
// Networks that break WebSockets use plain HTTP instead (「兼容模式」):
// `GET /api/rooms/:code/state` every ~2 s and `POST /api/rooms/:code/send`
// with a ClientMessage body (guests pass `guest` + `name` in the query string).

/** Body of both polling endpoints. */
export interface RoomPollResponse {
  /** Same as the WebSocket `state` message. */
  state: RoomState;
  /** Recent chat lines (oldest first); clients de-duplicate. */
  chat: ChatLine[];
  /** Direct replies to this request: errors and notices. */
  messages: ServerMessage[];
  /**
   * Bench reactions of the last few seconds (no push channel here; since
   * 观战 W2): clients show the ones they have not seen (`at`).
   */
  emotes?: (EmoteReaction & { at: number })[];
}

/** Polling clients fetch the state this often (visible tab, live room). */
export const ROOM_POLL_INTERVAL_MS = 5_000;
/**
 * The room answers polls closer together than this with 429 (per person;
 * players poll a little faster). Clients never poll faster on purpose.
 */
export const ROOM_POLL_MIN_GAP_MS = { player: 1_500, spectator: 3_000 };
/** A polling client counts as connected if it polled this recently. */
export const ROOM_POLL_TIMEOUT_MS = 15_000;
