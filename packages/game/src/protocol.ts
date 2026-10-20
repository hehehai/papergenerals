/**
 * The room protocol: settings, the messages between a client and its room
 * (WebSocket or the polling fallback), the room state, quick chat. Plain
 * types and data; their validation (zod) is in protocol-schema.ts.
 */
import type { AvatarConfig } from "./avatar";
import type { PieceSetDesigns } from "./design";
import type { Side } from "./board";
import type { EndReason, GameResult, MoveRecord } from "./game";
import { variantOf } from "./variant";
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
 * `variant`: they are xiangqi. Never throws; the rest is kept as stored.
 */
export function normalizeRoomSettings(
  settings: Omit<RoomSettings, "variant"> & { variant?: unknown }
): RoomSettings {
  return { ...settings, variant: variantOf(settings) };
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

// ---------------------------------------------------------------- client → server
/** Validated by `clientMessageSchemaFor(variant)` (protocol-schema.ts). */
export type ClientMessage = z.infer<typeof clientMessageSchema>;

// ---------------------------------------------------------------- server → client
export interface PlayerInfo {
  /** User id, or a stable guest id for anonymous players. */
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
  spectators: number;
  moves: MoveRecord[];
  clocks: Clocks | null;
  result: GameResult | null;
  reason: EndReason | null;
  designs: Record<Side, PieceSetDesigns | null>;
  drawOffer: Side | null;
  rematch: Record<Side, boolean>;
  /** Number of games played in this room (rematches increment it). */
  round: number;
  you: { side: Side | null; id: string };
  serverTime: number;
}

export interface ChatLine {
  from: Side | null;
  name: string;
  /** What was typed; for quick phrases the Chinese text (older clients). */
  text: string;
  /** Set for 快捷聊天: clients show the phrase in their own language. */
  quick?: QuickChatId;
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
  | "notice";

/**
 * `code` of the JSON errors of the room HTTP endpoints (`{ error, code }`,
 * polling fallback): `error` is the Chinese fallback.
 */
export type RoomHttpErrorCode =
  | "room_not_found"
  | "not_joined"
  | "too_large"
  | "no_identity";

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
  | { t: "draw_offer"; from: Side }
  | { t: "draw_declined"; by: Side }
  | {
      t: "presence";
      players: Record<Side, PlayerInfo | null>;
      spectators: number;
    }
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
}

/** Polling clients fetch the state this often (visible tab, live room). */
export const ROOM_POLL_INTERVAL_MS = 5_000;
/** A polling client counts as connected if it polled this recently. */
export const ROOM_POLL_TIMEOUT_MS = 15_000;
