/**
 * Validation (zod) of what crosses the room protocol (protocol.ts): room
 * settings, room codes and client messages, per variant.
 */
import { z } from "zod";
import { PROMOTION_PIECE_TYPES, SHOGI_HAND_PIECE_TYPES } from "./board";
import { pieceSetDesignsSchema } from "./design";
import { EMOTE_IDS } from "./emotes";
import {
  type ClientMessage,
  QUICK_CHAT_IDS,
  ROOM_CODE_ALPHABET,
  TIME_CONTROLS,
} from "./protocol";
import {
  LEGACY_VARIANT,
  MAX_FILES,
  MAX_RANKS,
  type Variant,
  VARIANTS,
  variantInfo,
} from "./variant";

export const variantSchema = z.enum(VARIANTS);

/** A `[x, y]` square of this variant's board (zod). */
export const squareSchemaFor = (variant: Variant) =>
  z.tuple([
    z
      .number()
      .int()
      .min(0)
      .max(variantInfo(variant).files - 1),
    z
      .number()
      .int()
      .min(0)
      .max(variantInfo(variant).ranks - 1),
  ]);

// ---------------------------------------------------------------- settings
export const timeControlSchema = z.object({
  initialMs: z
    .number()
    .int()
    .min(60_000)
    .max(60 * 60_000),
  incrementMs: z.number().int().min(0).max(60_000),
});

export const roomSettingsSchema = z.object({
  /**
   * 棋种. Older clients do not send it: xiangqi. Only playable variants
   * (`variantInfo(v).playable`) are accepted.
   */
  variant: variantSchema
    .default(LEGACY_VARIANT)
    .refine((v) => variantInfo(v).playable, {
      message: "Variant not available yet",
    }),
  timeControl: timeControlSchema.nullable().default(TIME_CONTROLS["10+5"]),
  allowCustomPieces: z.boolean().default(true),
  hostSide: z.enum(["r", "b", "random"]).default("r"),
  /** Show the room in the public 房间列表 while it waits for an opponent. */
  listed: z.boolean().default(true),
  /** 允许观战: people who don't get a seat may watch (older rooms: on). */
  allowSpectators: z.boolean().default(true),
  /** 观众可以发贴图: spectators may send emotes (older rooms: on). */
  allowEmotes: z.boolean().default(true),
});

export const roomCodeSchema = z
  .string()
  .regex(new RegExp(`^[${ROOM_CODE_ALPHABET}]{4,8}$`));

// ---------------------------------------------------------------- client → server
/** Any square of any variant (the room checks its own board: `clientMessageSchemaFor`). */
const anySquare = z.tuple([
  z
    .number()
    .int()
    .min(0)
    .max(MAX_FILES - 1),
  z
    .number()
    .int()
    .min(0)
    .max(MAX_RANKS - 1),
]);

const otherClientMessages = [
  z.object({ t: z.literal("resign") }),
  z.object({ t: z.literal("draw_offer") }),
  z.object({ t: z.literal("draw_answer"), accept: z.boolean() }),
  z.object({ t: z.literal("rematch") }),
  z.object({ t: z.literal("chat"), text: z.string().trim().min(1).max(60) }),
  /** A 快捷聊天 phrase by id (shown in each player's language). */
  z.object({ t: z.literal("quick"), id: z.enum(QUICK_CHAT_IDS) }),
  z.object({
    t: z.literal("designs"),
    designs: pieceSetDesignsSchema.nullable(),
  }),
  /**
   * 贴图表情 by id: a reaction over my avatar on the bench (spectators), or
   * with `chat` a sticker line in my chat channel. Never a picture.
   */
  z.object({
    t: z.literal("emote"),
    id: z.enum(EMOTE_IDS),
    chat: z.boolean().optional(),
  }),
  /**
   * 「不等了，结束对局」: the player who stayed ends the game once the other
   * one is away long enough (RoomState.away `endFrom`; since G1).
   */
  z.object({ t: z.literal("end_game") }),
  /** 「坐下来下一盘」: a spectator takes a vacant seat (RoomState.vacant). */
  z.object({ t: z.literal("sit") }),
  /** The host asks a spectator (AudienceMember key) to leave. */
  z.object({ t: z.literal("kick"), key: z.string().min(1).max(32) }),
  // Explicit clock sync. Keep-alives use ROOM_PING instead (answered by the
  // runtime without waking the room up).
  z.object({ t: z.literal("ping"), at: z.number().optional() }),
] as const;

const moveMessage = <
  F extends z.ZodType,
  T extends z.ZodType,
  P extends z.ZodType,
  Pr extends z.ZodType,
  D extends z.ZodType,
>(
  from: F,
  to: T,
  promotion: P,
  promote: Pr,
  drop: D
) =>
  z.object({
    t: z.literal("move"),
    from,
    to,
    /** Chess: the piece a pawn promotes to. Must be absent in xiangqi/shogi. */
    promotion,
    /** Shogi: whether the moving piece promotes. Must be absent in chess/xiangqi. */
    promote,
    /** Shogi: hand piece dropped onto `to` (when `from` is `null`). */
    drop,
    ply: z.number().int().min(0),
  });

/**
 * Any client message of any variant (squares within the largest board,
 * `promotion` / `promote` / `drop` allowed). Rooms parse with
 * `clientMessageSchemaFor(variant)`.
 */
export const clientMessageSchema = z.discriminatedUnion("t", [
  moveMessage(
    anySquare.nullable(),
    anySquare,
    z.enum(PROMOTION_PIECE_TYPES).optional(),
    z.boolean().optional(),
    z.enum(SHOGI_HAND_PIECE_TYPES).optional()
  ),
  ...otherClientMessages,
]);

const schemaByVariant = new Map<Variant, z.ZodType<ClientMessage>>();

/**
 * Client messages in a room of this variant: squares on its board (xiangqi
 * x 0–8 / y 0–9, chess 0–7 / 0–7, shogi 0–8 / 0–8), `promotion` only in
 * chess, `promote` / `drop` only in shogi.
 */
export function clientMessageSchemaFor(
  variant: Variant
): z.ZodType<ClientMessage> {
  let schema = schemaByVariant.get(variant);
  if (!schema) {
    const square = squareSchemaFor(variant);
    if (variant === "shogi") {
      const shogiMove = z
        .object({
          t: z.literal("move"),
          from: square.nullable(),
          to: square,
          promotion: z.undefined().optional(),
          promote: z.boolean().optional(),
          drop: z.enum(SHOGI_HAND_PIECE_TYPES).optional(),
          ply: z.number().int().min(0),
        })
        .refine(
          (m) =>
            m.from === null
              ? m.drop !== undefined && !m.promote
              : m.drop === undefined,
          { message: "Invalid shogi move shape" }
        );
      schema = z.discriminatedUnion("t", [
        shogiMove,
        ...otherClientMessages,
      ]) as unknown as z.ZodType<ClientMessage>;
    } else {
      const promotion = variantInfo(variant).promotion
        ? z.enum(PROMOTION_PIECE_TYPES).optional()
        : z.undefined().optional();
      schema = z.discriminatedUnion("t", [
        moveMessage(
          square,
          square,
          promotion,
          z.undefined().optional(),
          z.undefined().optional()
        ),
        ...otherClientMessages,
      ]) as z.ZodType<ClientMessage>;
    }
    schemaByVariant.set(variant, schema);
  }
  return schema;
}
