import { z } from "zod";
import { pieceSetDesignsSchema, type PieceSetDesigns } from "./design";
import type { EndReason, GameResult, MoveRecord } from "./game";
import type { Side } from "./rules";

// ---------------------------------------------------------------- settings
export const timeControlSchema = z.object({
  initialMs: z
    .number()
    .int()
    .min(60_000)
    .max(60 * 60_000),
  incrementMs: z.number().int().min(0).max(60_000),
});
export type TimeControl = z.infer<typeof timeControlSchema>;

export const TIME_CONTROLS = {
  "5+3": { initialMs: 5 * 60_000, incrementMs: 3_000 },
  "10+5": { initialMs: 10 * 60_000, incrementMs: 5_000 },
  "15+10": { initialMs: 15 * 60_000, incrementMs: 10_000 },
} as const satisfies Record<string, TimeControl>;

export const roomSettingsSchema = z.object({
  mode: z.enum(["friendly", "ranked"]).default("friendly"),
  timeControl: timeControlSchema.nullable().default(TIME_CONTROLS["10+5"]),
  allowCustomPieces: z.boolean().default(true),
  hostSide: z.enum(["r", "b", "random"]).default("r"),
  /** Show the room in the public 房间列表 while it waits for an opponent. */
  listed: z.boolean().default(true),
});
export type RoomSettings = z.infer<typeof roomSettingsSchema>;

export const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const roomCodeSchema = z
  .string()
  .regex(new RegExp(`^[${ROOM_CODE_ALPHABET}]{4,8}$`));

export function randomRoomCode(length = 4) {
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(length));
  return Array.from(
    bytes,
    (b: number) => ROOM_CODE_ALPHABET[b % ROOM_CODE_ALPHABET.length]
  ).join("");
}

// ---------------------------------------------------------------- client → server
const square = z.tuple([
  z.number().int().min(0).max(8),
  z.number().int().min(0).max(9),
]);

export const clientMessageSchema = z.discriminatedUnion("t", [
  z.object({
    t: z.literal("move"),
    from: square,
    to: square,
    ply: z.number().int().min(0),
  }),
  z.object({ t: z.literal("resign") }),
  z.object({ t: z.literal("draw_offer") }),
  z.object({ t: z.literal("draw_answer"), accept: z.boolean() }),
  z.object({ t: z.literal("rematch") }),
  z.object({ t: z.literal("chat"), text: z.string().trim().min(1).max(60) }),
  z.object({
    t: z.literal("designs"),
    designs: pieceSetDesignsSchema.nullable(),
  }),
  // Explicit clock sync. Keep-alives use ROOM_PING instead (answered by the
  // runtime without waking the room up).
  z.object({ t: z.literal("ping"), at: z.number().optional() }),
]);
export type ClientMessage = z.infer<typeof clientMessageSchema>;

// ---------------------------------------------------------------- server → client
export interface PlayerInfo {
  /** User id, or a stable guest id for anonymous players. */
  id: string;
  name: string;
  image: string | null;
  guest: boolean;
  rating: number | null;
  connected: boolean;
}

export interface Clocks {
  /** Remaining ms for each side at `since`. */
  r: number;
  b: number;
  /** Server time (ms) when the running clock (side to move) started, or null when paused. */
  since: number | null;
}

export interface RatingChange {
  r: { before: number; after: number } | null;
  b: { before: number; after: number } | null;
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
  ratingChange: RatingChange | null;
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
  text: string;
  at: number;
}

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
      ratingChange: RatingChange | null;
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
  | { t: "error"; code: string; message: string }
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

// ---------------------------------------------------------------- quick matchmaking
// WebSocket `/api/match/ws?mode=…&tc=…` (guests also pass `guest` + `name`).

/** Time controls offered by quick matchmaking (keys of `TIME_CONTROLS`). */
export const MATCH_TIME_CONTROL_KEYS = ["5+3", "10+5", "15+10"] as const;
export type MatchTimeControlKey = (typeof MATCH_TIME_CONTROL_KEYS)[number];

export const matchRequestSchema = z.object({
  mode: z.enum(["friendly", "ranked"]),
  tc: z.enum(MATCH_TIME_CONTROL_KEYS),
});
export type MatchRequest = z.infer<typeof matchRequestSchema>;

/**
 * Keep-alive frames. The matchmaker answers `MATCH_PING` with `MATCH_PONG`
 * without waking up (WebSocket auto-response), so they must match exactly.
 */
export const MATCH_PING = '{"t":"ping"}';
export const MATCH_PONG = '{"t":"pong"}';

/**
 * Close codes used by the matchmaker. 1000 follows a `matched` message; the
 * 4xxx codes follow an `error` message and mean "do not reconnect".
 */
export const MATCH_CLOSE = {
  matched: 1000,
  replaced: 4001,
  rejected: 4003,
} as const;

export type MatchErrorCode =
  | "bad_request"
  | "login_required"
  | "missing_identity"
  | "replaced";

export type MatchServerMessage =
  | {
      t: "queue";
      /** Players currently searching (all modes and time controls). */
      waiting: number;
      /** Players searching with the same mode + time control, including you. */
      sameQueue: number;
      /** How long the server has had you in the queue. */
      elapsedMs: number;
      /** Ranked: current ± rating range you can be paired within. */
      ratingWindow: number | null;
    }
  | { t: "matched"; code: string }
  | { t: "error"; code: MatchErrorCode; message: string }
  | { t: "pong" };
