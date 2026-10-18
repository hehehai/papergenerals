import {
  SUBSCRIPTION_PLAN_FEATURES,
  normalizeSubscriptionPlan,
} from "@papergenerals/common";
import {
  getBinding,
  getEnvValue,
  getRuntimeEnv,
} from "@papergenerals/common/runtime-env";
import { and, type DbType, eq, gte, sql } from "@papergenerals/db";
import { aiGenerations } from "@papergenerals/db/schema/ai";
import { pieceTypeSchema, type PieceType } from "@papergenerals/game";
import { ORPCError } from "@orpc/server";
import { z } from "zod";
import { protectedProcedure } from "../../index";
import { allowRate } from "../../lib/rate-limit";
import { generateId } from "../../lib/utils";

/** Cloudflare Workers AI image models (multi-reference editing, image input). */
export const AI_MODELS = {
  fast: "@cf/black-forest-labs/flux-2-klein-4b",
  fine: "@cf/black-forest-labs/flux-2-klein-9b",
} as const;
const COST = { fast: 1, fine: 3 } as const;

export const AI_STYLES = ["pencil", "crayon", "ink"] as const;
type AiStyle = (typeof AI_STYLES)[number];

const STYLE_PROMPTS: Record<AiStyle, string> = {
  pencil:
    "soft colored-pencil illustration, visible pencil hatching strokes, warm cheerful colors, slightly wobbly hand-drawn dark outline",
  crayon:
    "wax crayon drawing, chunky waxy strokes, bright playful colors, thick hand-drawn outline",
  ink: "ballpoint pen and watercolor doodle, blue ink linework with light watercolor washes",
};

const PIECE_SUBJECTS: Record<PieceType, string> = {
  K: "a king or general character",
  A: "a royal guard character",
  B: "an elephant or minister character",
  N: "a horse",
  R: "a chariot or cart",
  C: "a cannon",
  P: "a little soldier",
};

/** Max decoded input size (PNG/JPEG, ≤ 512×512 as required by the model). */
const MAX_INPUT_BYTES = 400 * 1024;

interface WorkersAI {
  run(
    model: string,
    input: { multipart: { body: ReadableStream | null; contentType: string } }
  ): Promise<{ image?: string }>;
}

function startOfChinaDay(now = new Date()) {
  const offset = 8 * 60 * 60_000; // Asia/Shanghai, no DST
  const local = new Date(now.getTime() + offset);
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() - offset);
}

function decodeDataUrl(dataUrl: string) {
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(
    dataUrl
  );
  if (!match) throw new ORPCError("BAD_REQUEST", { message: "图片格式不对" });
  const bin = atob(match[2]!);
  if (bin.length > MAX_INPUT_BYTES)
    throw new ORPCError("BAD_REQUEST", { message: "图片太大了" });
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { bytes, type: `image/${match[1]}` };
}

function base64ToBytes(b64: string) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function sniffImageType(bytes: Uint8Array) {
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return "image/png";
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "image/jpeg";
  if (bytes[8] === 0x57 && bytes[9] === 0x45) return "image/webp";
  return "image/png";
}

/** Site-wide daily cap so Workers AI stays inside the free allocation. */
function globalDailyCap() {
  const raw = Number(getEnvValue("AI_DAILY_GLOBAL_CAP"));
  return Number.isFinite(raw) && raw > 0 ? raw : 100;
}

async function usedTodayGlobal(db: DbType) {
  const row = await db
    .select({ used: sql<number>`coalesce(sum(${aiGenerations.cost}), 0)` })
    .from(aiGenerations)
    .where(
      and(
        eq(aiGenerations.status, "succeeded"),
        gte(aiGenerations.createdAt, startOfChinaDay())
      )
    )
    .get();
  return Number(row?.used ?? 0);
}

async function usedToday(db: DbType, userId: string) {
  const row = await db
    .select({ used: sql<number>`coalesce(sum(${aiGenerations.cost}), 0)` })
    .from(aiGenerations)
    .where(
      and(
        eq(aiGenerations.userId, userId),
        eq(aiGenerations.status, "succeeded"),
        gte(aiGenerations.createdAt, startOfChinaDay())
      )
    )
    .get();
  return Number(row?.used ?? 0);
}

function planFeatures(plan: unknown) {
  return SUBSCRIPTION_PLAN_FEATURES[
    normalizeSubscriptionPlan(typeof plan === "string" ? plan : null)
  ];
}

export const aiRouter = {
  quota: protectedProcedure.handler(async ({ context }) => {
    const features = planFeatures(context.session.user.subscriptionPlan);
    const used = await usedToday(context.db, context.session.user.id);
    const globalLeft = Math.max(
      0,
      globalDailyCap() - (await usedTodayGlobal(context.db))
    );
    return {
      globalExhausted: globalLeft <= 0,
      limit: features.aiPolishPerDay,
      used,
      remaining: Math.max(0, features.aiPolishPerDay - used),
      fineQuality: features.aiFineQuality,
      costs: COST,
    };
  }),

  /** Redraw a doodle as a colored-pencil illustration (paper cut-out piece). */
  polish: protectedProcedure
    .input(
      z.object({
        pieceType: pieceTypeSchema,
        image: z.string().max(600_000),
        style: z.enum(AI_STYLES).default("pencil"),
        quality: z.enum(["fast", "fine"]).default("fast"),
        hint: z.string().trim().max(40).optional(),
        seed: z.number().int().min(0).max(2_147_483_647).optional(),
      })
    )
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;
      const features = planFeatures(context.session.user.subscriptionPlan);
      if (input.quality === "fine" && !features.aiFineQuality)
        throw new ORPCError("FORBIDDEN", { message: "这个画质暂时用不了" });
      // Burst guard (the daily quota below is the real budget).
      if (!(await allowRate("RL_AI", `ai:${userId}`)))
        throw new ORPCError("TOO_MANY_REQUESTS", {
          message: "AI 画师忙不过来啦，请一分钟后再试",
          data: { reason: "rate_limited" },
        });
      const cost = COST[input.quality];
      const used = await usedToday(context.db, userId);
      if (used + cost > features.aiPolishPerDay)
        throw new ORPCError("TOO_MANY_REQUESTS", {
          message: `今天的 AI 润色次数用完啦（每天 ${features.aiPolishPerDay} 次），明天再来～`,
        });
      if ((await usedTodayGlobal(context.db)) + cost > globalDailyCap())
        throw new ORPCError("TOO_MANY_REQUESTS", {
          message: "今天全站的 AI 润色名额用完啦，明天再来～",
          data: { reason: "global_cap" },
        });

      const source = decodeDataUrl(input.image);
      const subject = input.hint
        ? `${input.hint} (${PIECE_SUBJECTS[input.pieceType]})`
        : `the subject drawn in image 0 — probably ${PIECE_SUBJECTS[input.pieceType]}`;
      const prompt = [
        `Redraw the child's doodle in image 0 as a cute character illustration of ${subject}.`,
        "Keep the same pose, silhouette and composition as the doodle; keep it simple and readable at small size.",
        `Style: ${STYLE_PROMPTS[input.style]}.`,
        "Single character, full body, centered, isolated on a plain pure white background.",
        "No text, no letters, no frame, no ground shadow, no extra objects.",
      ].join(" ");

      const id = generateId();
      const model = AI_MODELS[input.quality];
      const bucket = getBinding<R2Bucket>("R2");
      const sourceKey = `ai/${userId}/${id}-src.${source.type.split("/")[1]}`;
      const record = {
        id,
        userId,
        kind: "polish",
        model,
        pieceType: input.pieceType,
        style: input.style,
        hint: input.hint ?? null,
        sourceKey,
        cost,
      };

      let result: Uint8Array;
      try {
        await bucket.put(sourceKey, source.bytes, {
          httpMetadata: { contentType: source.type },
        });
        const ai = getRuntimeEnv().AI as WorkersAI | undefined;
        if (!ai || getEnvValue("AI_MOCK") === "1") {
          if (getEnvValue("AI_MOCK") !== "1")
            throw new Error("AI binding missing");
          // Local development without Cloudflare credentials: echo the sketch.
          result = source.bytes;
        } else {
          const form = new FormData();
          form.append("prompt", prompt);
          form.append(
            "input_image_0",
            new Blob([source.bytes], { type: source.type }),
            "doodle.png"
          );
          form.append("width", "768");
          form.append("height", "768");
          if (input.seed !== undefined) form.append("seed", String(input.seed));
          const body = new Response(form);
          const out = await ai.run(model, {
            multipart: {
              body: body.body,
              contentType:
                body.headers.get("content-type") ?? "multipart/form-data",
            },
          });
          if (!out?.image) throw new Error("empty AI response");
          result = base64ToBytes(out.image);
        }
      } catch (error) {
        console.error("[AI] polish failed", error);
        await context.db.insert(aiGenerations).values({
          ...record,
          status: "failed",
          error:
            error instanceof Error ? error.message.slice(0, 500) : "unknown",
        });
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "AI 画师走神了，请稍后再试",
        });
      }

      const resultType = sniffImageType(result);
      const resultKey = `ai/${userId}/${id}.${resultType.split("/")[1]}`;
      await bucket.put(resultKey, result, {
        httpMetadata: {
          contentType: resultType,
          cacheControl: "public, max-age=31536000, immutable",
        },
      });
      await context.db
        .insert(aiGenerations)
        .values({ ...record, resultKey, status: "succeeded" });

      return {
        id,
        url: `/media/${resultKey}`,
        remaining: Math.max(0, features.aiPolishPerDay - used - cost),
      };
    }),
};
