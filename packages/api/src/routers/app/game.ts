import { GUEST_NAME_MAX, sanitizeNickname } from "@papergenerals/common";
import { getBinding } from "@papergenerals/common/runtime-env";
import { and, desc, eq, gt, or, sql } from "@papergenerals/db";
import { games, pieceSets } from "@papergenerals/db/schema/game";
import { openRooms } from "@papergenerals/db/schema/rooms";
import {
  type AvatarConfig,
  type CurrentGame,
  type FinishedGame,
  avatarFromSeed,
  avatarOf,
  emptyPieceSet,
  guestAvatarSeed,
  parseAvatar,
  normalizePieceSet,
  pieceSetDesignsSchema,
  randomRoomCode,
  roomCodeSchema,
  roomSettingsSchema,
  type RoomSettings,
  variantOf,
  variantSchema,
} from "@papergenerals/game";
import { z } from "zod";
import { protectedProcedure, publicProcedure } from "../../index";
import { assertCleanName, shownName } from "../../lib/moderation";
import { allowRate } from "../../lib/rate-limit";
import { generateId } from "../../lib/utils";
import { appError } from "../../lib/errors";
import { myGames } from "../../services/app/my-game";

interface RoomIdentity {
  id: string;
  name: string;
  image: string | null;
  avatar: AvatarConfig;
  guest: boolean;
}

/** Minimal view of the GameRoom Durable Object RPC surface. */
interface GameRoomStub {
  init(
    code: string,
    settings: RoomSettings,
    host: RoomIdentity
  ): Promise<{ code: string }>;
  summary(): Promise<{
    code: string;
    status: string;
    settings: RoomSettings;
  } | null>;
  gameFor(id: string): Promise<CurrentGame | null>;
}
interface GameRoomNamespace {
  idFromName(name: string): unknown;
  get(id: unknown): GameRoomStub;
}

const roomStub = (code: string) => {
  const ns = getBinding<GameRoomNamespace>("GAME_ROOM");
  return ns.get(ns.idFromName(code));
};

/** Minimal view of the PlayerRooms Durable Object (apps/web game-server/player-rooms.ts). */
interface PlayerRoomsStub {
  hosting(): Promise<string[]>;
  host(code: string): Promise<void>;
  current(
    id: string
  ): Promise<{ playing: string | null; last: FinishedGame | null }>;
  finish(code: string, last: FinishedGame | null): Promise<void>;
  seen(code: string): Promise<void>;
}
interface PlayerRoomsNamespace {
  idFromName(name: string): unknown;
  get(id: unknown): PlayerRoomsStub;
}

/** A person's PlayerRooms (same name as the rooms use: `p:<id>`), null without the binding. */
const playerRooms = (id: string) => {
  try {
    const ns = getBinding<PlayerRoomsNamespace | undefined>("PLAYER_ROOMS");
    return ns ? ns.get(ns.idFromName(`p:${id}`)) : null;
  } catch {
    return null;
  }
};

/** Rooms one person may have waiting for an opponent at once. */
export const WAITING_ROOMS_PER_PERSON = 3;

const guestIdSchema = z.string().regex(/^[A-Za-z0-9_-]{8,40}$/);

/** The person asking: the signed-in account, else the guest id (rooms' ids). */
function personId(
  sessionUser: { id: string } | undefined,
  guestId: string | undefined
) {
  return sessionUser ? sessionUser.id : guestId ? `guest:${guestId}` : null;
}

export const gameRouter = {
  createRoom: publicProcedure
    .input(
      z.object({
        settings: roomSettingsSchema,
        guestId: guestIdSchema.optional(),
        guestName: z.string().max(16).optional(),
      })
    )
    .handler(async ({ input, context }) => {
      const sessionUser = context.session?.user;
      // 内容安全: a guest picks a name right here, so a bad one is refused;
      // an account's old name is shown masked (docs/内容安全.md §4).
      const guestName = sanitizeNickname(input.guestName, GUEST_NAME_MAX);
      if (!sessionUser && guestName)
        await assertCleanName(context.db, guestName);
      const host: RoomIdentity | null = sessionUser
        ? {
            id: sessionUser.id,
            name: await shownName(
              context.db,
              sanitizeNickname(sessionUser.name) || "棋手",
              "棋手"
            ),
            image: sessionUser.image ?? null,
            avatar: avatarOf(sessionUser),
            guest: false,
          }
        : input.guestId
          ? {
              id: `guest:${input.guestId}`,
              name: guestName || "游客",
              image: null,
              avatar: avatarFromSeed(guestAvatarSeed(input.guestId)),
              guest: true,
            }
          : null;
      if (!host)
        throw appError("BAD_REQUEST", "missing_identity", "缺少身份信息");
      const rateKey = sessionUser
        ? `room:user:${sessionUser.id}`
        : `room:ip:${context.ip}`;
      if (!(await allowRate("RL_ROOM", rateKey)))
        throw appError(
          "TOO_MANY_REQUESTS",
          "room_rate_limited",
          "开房间太频繁啦，歇一分钟再来吧"
        );

      // 「同时等人的房间每人最多 3 个」 (rooms created and not started yet;
      // they stop counting when the game starts or the host walks away).
      const presence = playerRooms(host.id);
      const waiting = presence
        ? await presence.hosting().catch(() => [] as string[])
        : [];
      // 「一次只下一盘」 (G1): no new room while a game is on elsewhere.
      const busy = presence
        ? await presence
            .current(host.id)
            .then((r) => r.playing)
            .catch(() => null)
        : null;
      if (busy)
        throw appError(
          "CONFLICT",
          "game_in_progress",
          "你还有一局没下完，先把那一盘下完吧",
          { room: busy }
        );
      if (waiting.length >= WAITING_ROOMS_PER_PERSON)
        throw appError(
          "TOO_MANY_REQUESTS",
          "too_many_waiting_rooms",
          `你已经有 ${waiting.length} 个房间在等人了，先去那边看看吧`,
          { limit: WAITING_ROOMS_PER_PERSON, rooms: waiting }
        );

      for (let attempt = 0; attempt < 6; attempt++) {
        const code = randomRoomCode(attempt < 3 ? 4 : 5);
        try {
          await roomStub(code).init(code, input.settings, host);
          await presence?.host(code).catch((error: unknown) => {
            console.warn("[presence] host failed", error);
          });
          return { code };
        } catch (error) {
          if (
            !(error instanceof Error) ||
            !error.message.includes("room_in_use")
          )
            throw error;
        }
      }
      throw appError(
        "CONFLICT",
        "room_codes_exhausted",
        "房间号用完啦，请重试"
      );
    }),

  /**
   * The home page (G1): my game in progress (「你还有一局在下」) and the
   * result of one that ended while I was away (told once). Accounts by
   * account, guests by their guest id. No ids in the answer.
   */
  mine: publicProcedure
    .input(z.object({ guestId: guestIdSchema.optional() }))
    .handler(async ({ input, context }) => {
      const id = personId(context.session?.user, input.guestId);
      const presence = id ? playerRooms(id) : null;
      if (!id || !presence) return { playing: null, last: null };
      if (!(await allowRate("RL_LIVE_IP", `mine:${context.ip}`)))
        throw appError(
          "TOO_MANY_REQUESTS",
          "room_rate_limited",
          "刷新太快啦，歇一会儿再来吧"
        );
      return myGames({
        current: () => presence.current(id),
        clear: (code) => presence.finish(code, null),
        gameFor: (code) => roomStub(code).gameFor(id),
      });
    }),

  /** The home page showed the result of `code` (told once). */
  seenGame: publicProcedure
    .input(
      z.object({ guestId: guestIdSchema.optional(), code: roomCodeSchema })
    )
    .handler(async ({ input, context }) => {
      const id = personId(context.session?.user, input.guestId);
      const presence = id ? playerRooms(id) : null;
      await presence?.seen(input.code).catch(() => undefined);
      return { ok: true };
    }),

  /** Public room list: rooms waiting for an opponent (newest first). */
  openRooms: publicProcedure.handler(async ({ context }) => {
    const since = new Date(Date.now() - 60 * 60_000);
    const rows = await context.db
      .select()
      .from(openRooms)
      .where(gt(openRooms.updatedAt, since))
      .orderBy(desc(openRooms.createdAt))
      .limit(30);
    return rows.map((r) => ({
      code: r.code,
      variant: variantOf(r),
      hostName: r.hostName,
      // Rows written before avatars existed: a fixed one from the code.
      hostAvatar: parseAvatar(r.hostAvatar) ?? avatarFromSeed(r.code),
      openSide: r.openSide,
      timeControl: r.timeControl,
      allowCustomPieces: r.allowCustomPieces,
      createdAt: r.createdAt,
    }));
  }),

  roomSummary: publicProcedure
    .input(z.object({ code: roomCodeSchema }))
    .handler(async ({ input }) => roomStub(input.code).summary()),

  /**
   * 战绩: wins / losses / draws and the latest games of the signed-in player,
   * of one variant (棋种) or of all games when `variant` is left out (the
   * page shows all for now).
   */
  me: protectedProcedure
    .input(z.object({ variant: variantSchema.optional() }).optional())
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;
      const { db } = context;
      const mineAnyVariant = or(
        eq(games.redUserId, userId),
        eq(games.blackUserId, userId)
      );
      const mine = input?.variant
        ? and(mineAnyVariant, eq(games.variant, input.variant))
        : mineAnyVariant;
      const won = or(
        and(eq(games.redUserId, userId), eq(games.result, "r")),
        and(eq(games.blackUserId, userId), eq(games.result, "b"))
      );
      const row = await db
        .select({
          games: sql<number>`count(*)`,
          wins: sql<number>`coalesce(sum(case when ${won} then 1 else 0 end), 0)`,
          draws: sql<number>`coalesce(sum(case when ${games.result} = 'draw' then 1 else 0 end), 0)`,
        })
        .from(games)
        .where(mine)
        .get();
      const total = Number(row?.games ?? 0);
      const wins = Number(row?.wins ?? 0);
      const draws = Number(row?.draws ?? 0);
      const recent = await db
        .select()
        .from(games)
        .where(mine)
        .orderBy(desc(games.endedAt))
        .limit(10);
      return {
        games: total,
        wins,
        losses: total - wins - draws,
        draws,
        recent: recent.map((g) => ({
          id: g.id,
          variant: variantOf(g),
          side: g.redUserId === userId ? ("r" as const) : ("b" as const),
          opponent: g.redUserId === userId ? g.blackName : g.redName,
          result: g.result,
          reason: g.reason,
          plyCount: g.plyCount,
          endedAt: g.endedAt,
        })),
      };
    }),

  pieceSet: {
    get: protectedProcedure.handler(async ({ context }) => {
      const set = await context.db.query.pieceSets.findFirst({
        where: and(
          eq(pieceSets.userId, context.session.user.id),
          eq(pieceSets.isActive, true)
        ),
      });
      return set
        ? {
            id: set.id,
            name: set.name,
            // Rows saved before decorations use the legacy flat shape.
            designs: normalizePieceSet(set.designs) ?? emptyPieceSet(),
            updatedAt: set.updatedAt,
          }
        : null;
    }),

    save: protectedProcedure
      .input(
        z.object({
          name: z.string().trim().min(1).max(40).default("我的套装"),
          designs: pieceSetDesignsSchema,
        })
      )
      .handler(async ({ input, context }) => {
        const userId = context.session.user.id;
        const { db } = context;
        const existing = await db.query.pieceSets.findFirst({
          where: and(
            eq(pieceSets.userId, userId),
            eq(pieceSets.isActive, true)
          ),
        });
        if (existing) {
          await db
            .update(pieceSets)
            .set({ name: input.name, designs: input.designs })
            .where(eq(pieceSets.id, existing.id));
          return { id: existing.id };
        }
        const id = generateId();
        await db.insert(pieceSets).values({
          id,
          userId,
          name: input.name,
          designs: input.designs,
          isActive: true,
        });
        return { id };
      }),
  },
};
