import { getBinding } from "@papergenerals/common/runtime-env";
import { and, desc, eq, gt, or } from "@papergenerals/db";
import { user } from "@papergenerals/db/schema/auth";
import { games, pieceSets, userRatings } from "@papergenerals/db/schema/game";
import { openRooms } from "@papergenerals/db/schema/rooms";
import {
  DEFAULT_RATING,
  emptyPieceSet,
  normalizePieceSet,
  pieceSetDesignsSchema,
  randomRoomCode,
  rankFor,
  roomCodeSchema,
  roomSettingsSchema,
  type RoomSettings,
} from "@papergenerals/game";
import { ORPCError } from "@orpc/server";
import { z } from "zod";
import { protectedProcedure, publicProcedure } from "../../index";
import { allowRate } from "../../lib/rate-limit";
import { generateId } from "../../lib/utils";

interface RoomIdentity {
  id: string;
  name: string;
  image: string | null;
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
}
interface GameRoomNamespace {
  idFromName(name: string): unknown;
  get(id: unknown): GameRoomStub;
}

const roomStub = (code: string) => {
  const ns = getBinding<GameRoomNamespace>("GAME_ROOM");
  return ns.get(ns.idFromName(code));
};

const guestIdSchema = z.string().regex(/^[A-Za-z0-9_-]{8,40}$/);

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
      if (input.settings.mode === "ranked" && !sessionUser)
        throw new ORPCError("UNAUTHORIZED", { message: "积分赛需要先登录" });
      const host: RoomIdentity | null = sessionUser
        ? {
            id: sessionUser.id,
            name: sessionUser.name,
            image: sessionUser.image ?? null,
            guest: false,
          }
        : input.guestId
          ? {
              id: `guest:${input.guestId}`,
              name: input.guestName || "游客",
              image: null,
              guest: true,
            }
          : null;
      if (!host)
        throw new ORPCError("BAD_REQUEST", { message: "缺少身份信息" });
      const rateKey = sessionUser
        ? `room:user:${sessionUser.id}`
        : `room:ip:${context.ip}`;
      if (!(await allowRate("RL_ROOM", rateKey)))
        throw new ORPCError("TOO_MANY_REQUESTS", {
          message: "开房间太频繁啦，歇一分钟再来吧",
          data: { reason: "rate_limited" },
        });

      for (let attempt = 0; attempt < 6; attempt++) {
        const code = randomRoomCode(attempt < 3 ? 4 : 5);
        try {
          await roomStub(code).init(code, input.settings, host);
          return { code };
        } catch (error) {
          if (
            !(error instanceof Error) ||
            !error.message.includes("room_in_use")
          )
            throw error;
        }
      }
      throw new ORPCError("CONFLICT", { message: "房间号用完啦，请重试" });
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
      hostName: r.hostName,
      hostImage: r.hostImage,
      openSide: r.openSide,
      timeControl: r.timeControl,
      allowCustomPieces: r.allowCustomPieces,
      createdAt: r.createdAt,
    }));
  }),

  roomSummary: publicProcedure
    .input(z.object({ code: roomCodeSchema }))
    .handler(async ({ input }) => roomStub(input.code).summary()),

  me: protectedProcedure.handler(async ({ context }) => {
    const userId = context.session.user.id;
    const { db } = context;
    const rating = await db.query.userRatings.findFirst({
      where: eq(userRatings.userId, userId),
    });
    const value = rating?.rating ?? DEFAULT_RATING.rating;
    const recent = await db
      .select()
      .from(games)
      .where(or(eq(games.redUserId, userId), eq(games.blackUserId, userId)))
      .orderBy(desc(games.endedAt))
      .limit(10);
    return {
      rating: value,
      rd: rating?.rd ?? DEFAULT_RATING.rd,
      games: rating?.games ?? 0,
      wins: rating?.wins ?? 0,
      losses: rating?.losses ?? 0,
      draws: rating?.draws ?? 0,
      rank: rankFor(value),
      recent: recent.map((g) => ({
        id: g.id,
        mode: g.mode,
        side: g.redUserId === userId ? ("r" as const) : ("b" as const),
        opponent: g.redUserId === userId ? g.blackName : g.redName,
        result: g.result,
        reason: g.reason,
        plyCount: g.plyCount,
        ratingAfter:
          g.redUserId === userId ? g.redRatingAfter : g.blackRatingAfter,
        ratingBefore:
          g.redUserId === userId ? g.redRatingBefore : g.blackRatingBefore,
        endedAt: g.endedAt,
      })),
    };
  }),

  leaderboard: publicProcedure
    .input(
      z
        .object({ limit: z.number().int().min(1).max(100).default(50) })
        .default({ limit: 50 })
    )
    .handler(async ({ input, context }) => {
      const rows = await context.db
        .select({
          userId: userRatings.userId,
          rating: userRatings.rating,
          games: userRatings.games,
          wins: userRatings.wins,
          name: user.name,
          image: user.image,
        })
        .from(userRatings)
        .innerJoin(user, eq(user.id, userRatings.userId))
        .where(gt(userRatings.games, 0))
        .orderBy(desc(userRatings.rating))
        .limit(input.limit);
      return rows.map((r, i) => ({
        ...r,
        place: i + 1,
        rank: rankFor(r.rating).name,
      }));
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
