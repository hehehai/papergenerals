import {
  SUBSCRIPTION_PLAN_FEATURES,
  normalizeSubscriptionPlan,
} from "@papergenerals/common";
import { getBinding, getEnvValue } from "@papergenerals/common/runtime-env";
import { type DbType, eq, sql } from "@papergenerals/db";
import { aiGenerations } from "@papergenerals/db/schema/ai";
import {
  AI_POLISH_HINT_MAX,
  AI_POLISH_IMAGES,
  AI_POLISH_PENDING_TTL_MS,
  AI_POLISH_SIDES,
  AI_POLISH_STYLES,
  aiPolishBlock,
  type AiPolishBlock,
  buildAiPolishPrompt,
  pieceTypeSchema,
  sanitizeAiHint,
  type Side,
  startOfChinaDay,
} from "@papergenerals/game";
import { z } from "zod";
import { protectedProcedure } from "../../index";
import {
  AIHUBMIX_MODEL,
  aihubmixImageToImage,
  base64ToBytes,
  sniffImageType,
} from "../../lib/aihubmix";
import { allOrNothing, mockFailingSides } from "../../lib/ai-sides";
import { allowRate } from "../../lib/rate-limit";
import { generateId } from "../../lib/utils";
import { appError } from "../../lib/errors";
import { assertCleanText } from "../../lib/moderation";

/** Max decoded input size (the panel sends 512×512 PNGs). */
const MAX_INPUT_BYTES = 400 * 1024;

const FAILED_MESSAGE = "AI 画师走神了，请稍后再试";

function decodeDataUrl(dataUrl: string) {
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(
    dataUrl
  );
  if (!match) throw appError("BAD_REQUEST", "ai_bad_image", "图片格式不对");
  const bytes = base64ToBytes(match[2]!);
  if (bytes.length > MAX_INPUT_BYTES)
    throw appError("BAD_REQUEST", "ai_image_too_large", "图片太大了");
  const type = sniffImageType(bytes);
  if (!type) throw appError("BAD_REQUEST", "ai_bad_image", "图片格式不对");
  return { bytes, type };
}

/**
 * Site-wide daily cap in pictures (cost control; `AI_DAILY_GLOBAL_CAP` in
 * wrangler.toml). A polish draws `AI_POLISH_IMAGES` of them.
 */
function globalDailyCap() {
  const raw = Number(getEnvValue("AI_DAILY_GLOBAL_CAP"));
  return Number.isFinite(raw) && raw > 0 ? raw : 100;
}

function dailyLimit(plan: unknown) {
  return SUBSCRIPTION_PLAN_FEATURES[
    normalizeSubscriptionPlan(typeof plan === "string" ? plan : null)
  ].aiPolishPerDay;
}

/**
 * SQL for "this row uses up quota": succeeded, or pending and started less
 * than `AI_POLISH_PENDING_TTL_MS` ago. Failed and stale pending rows are free.
 * A row is one polish for the user's daily count, and `cost` pictures for the
 * site-wide cap (2 since polishes draw both sides; older rows 1).
 */
function countsSql(now: number) {
  return sql`(status = 'succeeded' or (status = 'pending' and created_at > ${now - AI_POLISH_PENDING_TTL_MS}))`;
}

async function usage(db: DbType, userId: string, now = Date.now()) {
  const dayStart = startOfChinaDay(new Date(now)).getTime();
  const counts = countsSql(now);
  const liveSince = now - AI_POLISH_PENDING_TTL_MS;
  const row = await db.get<{
    used: number | null;
    inFlight: number | null;
    globalUsed: number | null;
  }>(sql`
    select
      sum(case when user_id = ${userId} then 1 else 0 end) as used,
      sum(case when user_id = ${userId} and status = 'pending' and created_at > ${liveSince} then 1 else 0 end) as inFlight,
      coalesce(sum(cost), 0) as globalUsed
    from ai_generations
    where created_at >= ${dayStart} and ${counts}`);
  return {
    used: Number(row?.used ?? 0),
    inFlight: Number(row?.inFlight ?? 0),
    globalUsed: Number(row?.globalUsed ?? 0),
  };
}

/**
 * Atomically start a polish: insert a `pending` row (worth `cost` pictures)
 * only if the user has none in flight, is under the daily limit and the
 * site's pictures today plus `cost` stay within its cap. One SQL statement,
 * so two requests at once cannot both get through.
 */
async function reserve(
  db: DbType,
  row: {
    id: string;
    userId: string;
    pieceType: string;
    style: string;
    hint: string | null;
    sourceKey: string;
  },
  limit: number,
  cap: number,
  cost: number
) {
  const now = Date.now();
  const dayStart = startOfChinaDay(new Date(now)).getTime();
  const counts = countsSql(now);
  const result = await db.run(sql`
    insert into ai_generations
      (id, user_id, kind, model, piece_type, style, hint, source_key, status, cost, created_at)
    select ${row.id}, ${row.userId}, 'polish', ${AIHUBMIX_MODEL}, ${row.pieceType},
      ${row.style}, ${row.hint}, ${row.sourceKey}, 'pending', ${cost}, ${now}
    where not exists (
        select 1 from ai_generations
        where user_id = ${row.userId} and status = 'pending'
          and created_at > ${now - AI_POLISH_PENDING_TTL_MS})
      and (select count(*) from ai_generations
        where user_id = ${row.userId} and created_at >= ${dayStart} and ${counts}) < ${limit}
      and (select coalesce(sum(cost), 0) from ai_generations
        where created_at >= ${dayStart} and ${counts}) + ${cost} <= ${cap}`);
  return (result.meta?.changes ?? 0) > 0;
}

function blockedError(block: AiPolishBlock, limit: number) {
  switch (block) {
    case "busy":
      return appError("CONFLICT", "ai_busy", "上一张还在画呢，等它画完再来～");
    case "quota":
      return appError(
        "TOO_MANY_REQUESTS",
        "ai_quota",
        `今天的 AI 润色次数用完啦（每天 ${limit} 次），明天再来～`,
        { limit }
      );
    case "global":
      return appError(
        "TOO_MANY_REQUESTS",
        "ai_global_cap",
        "今天全站的 AI 润色名额用完啦，明天再来～"
      );
  }
}

function mockDelayMs() {
  const value = getEnvValue("AI_MOCK_DELAY_MS").trim();
  const raw = value ? Number(value) : Number.NaN;
  return Number.isFinite(raw) && raw >= 0 ? Math.min(raw, 30_000) : 1500;
}

export const aiRouter = {
  quota: protectedProcedure.handler(async ({ context }) => {
    const limit = dailyLimit(context.session.user.subscriptionPlan);
    const { used, inFlight, globalUsed } = await usage(
      context.db,
      context.session.user.id
    );
    return {
      limit,
      used,
      remaining: Math.max(0, limit - used),
      /** A polish of this user is still running (e.g. in another tab). */
      busy: inFlight > 0,
      /** Not enough pictures left today site-wide for another polish. */
      globalExhausted: globalUsed + AI_POLISH_IMAGES > globalDailyCap(),
    };
  }),

  /**
   * Redraw a doodle as an illustration (cut out as a paper standee), once
   * per side: `image` is the doodle with its "auto" strokes in the red
   * side's colour, `imageB` the same doodle in the black side's. Both
   * pictures are drawn at once; the polish succeeds only if both do (one
   * polish of the player's daily ones, `AI_POLISH_IMAGES` pictures of the
   * site-wide cap). Without `imageB` (a page from before) only the red one.
   */
  polish: protectedProcedure
    .input(
      z.object({
        pieceType: pieceTypeSchema,
        image: z.string().max(600_000),
        imageB: z.string().max(600_000).optional(),
        /** The doodle has side-coloured strokes: say the side's colour. */
        sideColored: z.boolean().optional(),
        style: z.enum(AI_POLISH_STYLES).default("pencil"),
        hint: z.string().max(200).optional(),
      })
    )
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;
      const limit = dailyLimit(context.session.user.subscriptionPlan);
      const cap = globalDailyCap();
      const mock = getEnvValue("AI_MOCK") === "1";
      const apiKey = getEnvValue("AIHUBMIX_API_KEY").trim();
      if (!mock && !apiKey) {
        console.error("[AI] AIHUBMIX_API_KEY is not set (and AI_MOCK != 1)");
        throw appError(
          "SERVICE_UNAVAILABLE",
          "ai_unavailable",
          "AI 润色暂时用不了，请稍后再试"
        );
      }
      // Burst guard (the daily quota below is the real budget).
      if (!(await allowRate("RL_AI", `ai:${userId}`)))
        throw appError(
          "TOO_MANY_REQUESTS",
          "ai_rate_limited",
          "AI 画师忙不过来啦，请一分钟后再试"
        );

      const sources: Partial<Record<Side, ReturnType<typeof decodeDataUrl>>> = {
        r: decodeDataUrl(input.image),
      };
      if (input.imageB !== undefined) sources.b = decodeDataUrl(input.imageB);
      const sides = AI_POLISH_SIDES.filter((side) => sources[side]);
      const cost = sides.length;
      const hint = sanitizeAiHint(input.hint?.slice(0, AI_POLISH_HINT_MAX));
      // 内容安全: no listed words in what the AI is asked to draw.
      if (hint) await assertCleanText(context.db, hint);

      const id = generateId();
      const bucket = getBinding<R2Bucket>("R2");
      /** R2 key of a side's file: red `<id>…`, black `<id>-b…`. */
      const keyOf = (side: Side, suffix: string, type: string) =>
        `ai/${userId}/${id}${side === "b" ? "-b" : ""}${suffix}.${type.split("/")[1]}`;
      const reserved = await reserve(
        context.db,
        {
          id,
          userId,
          pieceType: input.pieceType,
          style: input.style,
          hint: hint ?? null,
          sourceKey: keyOf("r", "-src", sources.r!.type),
        },
        limit,
        cap,
        cost
      );
      if (!reserved) {
        const counts = await usage(context.db, userId);
        throw blockedError(
          aiPolishBlock({ ...counts, limit, globalCap: cap, cost }) ?? "busy",
          limit
        );
      }

      const finish = (values: Partial<typeof aiGenerations.$inferInsert>) =>
        context.db
          .update(aiGenerations)
          .set(values)
          .where(eq(aiGenerations.id, id));

      const mockFails = mock
        ? mockFailingSides(getEnvValue("AI_MOCK_FAIL"))
        : new Set<string>();
      /** Draw one side's picture and store it; its R2 key. */
      const drawSide = async (side: Side) => {
        const source = sources[side]!;
        await bucket.put(keyOf(side, "-src", source.type), source.bytes, {
          httpMetadata: { contentType: source.type },
        });
        let result: { bytes: Uint8Array; type: string };
        if (mock) {
          // Local development without a key: echo the doodle (after a short
          // pause, so the "drawing…" state and the one-at-a-time rule show).
          await new Promise((r) => setTimeout(r, mockDelayMs()));
          if (mockFails.has(side))
            throw new Error(`mock failure (AI_MOCK_FAIL, side ${side})`);
          result = source;
        } else {
          result = await aihubmixImageToImage({
            apiKey,
            image: source,
            prompt: buildAiPolishPrompt({
              pieceType: input.pieceType,
              style: input.style,
              hint,
              side: input.sideColored ? side : null,
            }),
          });
        }
        const key = keyOf(side, "", result.type);
        await bucket.put(key, result.bytes, {
          httpMetadata: {
            contentType: result.type,
            cacheControl: "public, max-age=31536000, immutable",
          },
        });
        return key;
      };

      let keys: Partial<Record<Side, string>>;
      try {
        keys = await allOrNothing(sides, drawSide);
      } catch (error) {
        // Messages from the aihubmix client never contain the key or bodies.
        const reason =
          error instanceof Error
            ? `${error.name}: ${error.message}`.slice(0, 300)
            : "unknown";
        console.error(`[AI] polish ${id} failed: ${reason}`);
        await finish({ status: "failed", error: reason }).catch(() => {});
        throw appError("INTERNAL_SERVER_ERROR", "ai_failed", FAILED_MESSAGE);
      }

      // result_key is the red picture; the black one is next to it (`<id>-b.*`).
      await finish({ status: "succeeded", resultKey: keys.r });
      const { used } = await usage(context.db, userId);
      return {
        id,
        url: `/media/${keys.r}`,
        urlB: keys.b ? `/media/${keys.b}` : undefined,
        remaining: Math.max(0, limit - used),
      };
    }),
};
