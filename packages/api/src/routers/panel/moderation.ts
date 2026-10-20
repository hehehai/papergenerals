/**
 * 敏感词 (/panel/moderation, admins only; docs/内容安全.md §5): the
 * built-in lists' sizes, the moderators' own block / allow words (D1
 * `moderation_words`) and a test box. Changes reach every Worker within
 * MODERATION_TTL_MS (each isolate re-reads the table a minute at most
 * after its last read); this isolate drops its cache at once.
 */
import {
  ALLOW_WORDS,
  builtinCounts,
  EN_WORDS,
  normalizeEntry,
  TextFilter,
  WORD_CATEGORIES,
  ZH_WORDS,
} from "@papergenerals/common/moderation";
import { and, desc, eq } from "@papergenerals/db";
import {
  forgetServerTextFilter,
  loadCustomWords,
  MODERATION_TTL_MS,
} from "@papergenerals/db/moderation";
import { moderationWords } from "@papergenerals/db/schema/moderation";
import { ORPCError } from "@orpc/server";
import { z } from "zod";
import { adminProcedure } from "../../index";

const CATEGORIES = [...WORD_CATEGORIES, "custom"] as const;
const kindSchema = z.enum(["block", "allow"]);

/** A word as typed: folded, one space between words, `*` only at the ends. */
const wordSchema = z
  .string()
  .max(60)
  .transform((w) => normalizeEntry(w))
  .refine((w) => w.length >= 1 && w.length <= 40, "词要 1–40 个字")
  .refine((w) => !/.\*./.test(w.replace(/^\*|\*$/g, "")), "* 只能放在词的两头");

export const moderationPanelRouter = {
  overview: adminProcedure.handler(async ({ context }) => {
    const rows = await context.db
      .select()
      .from(moderationWords)
      .orderBy(desc(moderationWords.createdAt));
    return {
      counts: builtinCounts(),
      builtin: {
        en: EN_WORDS,
        zh: ZH_WORDS,
        allow: ALLOW_WORDS,
      },
      custom: rows,
      ttlSeconds: MODERATION_TTL_MS / 1000,
    };
  }),

  add: adminProcedure
    .input(
      z.object({
        word: wordSchema,
        kind: kindSchema,
        category: z.enum(CATEGORIES).default("custom"),
        note: z.string().trim().max(200).optional(),
      })
    )
    .handler(async ({ input, context }) => {
      const row = {
        word: input.word,
        kind: input.kind,
        category: input.kind === "allow" ? "custom" : input.category,
        note: input.note || null,
        createdBy: context.session.user.id,
        createdAt: Date.now(),
      };
      await context.db
        .insert(moderationWords)
        .values(row)
        .onConflictDoUpdate({
          target: [moderationWords.kind, moderationWords.word],
          set: { category: row.category, note: row.note },
        });
      forgetServerTextFilter();
      return row;
    }),

  remove: adminProcedure
    .input(z.object({ word: z.string().max(60), kind: kindSchema }))
    .handler(async ({ input, context }) => {
      const deleted = await context.db
        .delete(moderationWords)
        .where(
          and(
            eq(moderationWords.word, input.word),
            eq(moderationWords.kind, input.kind)
          )
        )
        .returning({ word: moderationWords.word });
      if (!deleted.length)
        throw new ORPCError("NOT_FOUND", { message: "没有这个词" });
      forgetServerTextFilter();
      return { ok: true };
    }),

  /** What the filter does with a text now (the D1 words read fresh). */
  test: adminProcedure
    .input(z.object({ text: z.string().min(1).max(500) }))
    .handler(async ({ input, context }) => {
      const filter = new TextFilter(await loadCustomWords(context.db));
      const result = filter.check(input.text);
      return {
        hits: result.hits.map((h) => ({
          ...h,
          text: input.text.slice(h.start, h.end),
        })),
        contact: result.contact,
        refuse: result.refuse,
        clean: result.clean,
        masked: filter.mask(input.text, result.hits),
      };
    }),
};
