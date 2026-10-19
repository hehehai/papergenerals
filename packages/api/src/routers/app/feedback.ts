import {
  feedbackCreateSchema,
  feedbackDeleteSchema,
  feedbackUpdateSchema,
} from "@papergenerals/common";
import { and, eq, isNull } from "@papergenerals/db";
import { feedbacks } from "@papergenerals/db/schema/feedback";
import { protectedProcedure } from "../../index";
import { generateId } from "../../lib/utils";
import { appError } from "../../lib/errors";

function sanitizeSnapshots(snapshots?: string[]) {
  return (snapshots ?? []).slice(0, 3);
}

export const feedbackRouter = {
  list: protectedProcedure.handler(async ({ context }) => {
    const userId = context.session.user.id;
    const { db } = context;

    return db.query.feedbacks.findMany({
      where: and(
        eq(feedbacks.createdById, userId),
        isNull(feedbacks.deletedAt)
      ),
      orderBy: (feedback, { desc: descFn }) => [descFn(feedback.createdAt)],
    });
  }),

  create: protectedProcedure
    .input(feedbackCreateSchema)
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;
      const { db } = context;

      const [created] = await db
        .insert(feedbacks)
        .values({
          id: generateId(),
          title: input.title.trim(),
          content: input.content.trim(),
          snapshots: sanitizeSnapshots(input.snapshots),
          createdById: userId,
        })
        .returning();

      return created;
    }),

  update: protectedProcedure
    .input(feedbackUpdateSchema)
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;
      const { db } = context;

      const existing = await db.query.feedbacks.findFirst({
        where: and(
          eq(feedbacks.id, input.id),
          eq(feedbacks.createdById, userId),
          isNull(feedbacks.deletedAt)
        ),
      });

      if (!existing) {
        throw appError(
          "NOT_FOUND",
          "feedback_not_found",
          "反馈不存在或已被删除"
        );
      }

      if (existing.status !== "PENDING") {
        throw appError(
          "FORBIDDEN",
          "feedback_locked",
          "只有待处理的反馈可以修改"
        );
      }

      const updates: Partial<typeof feedbacks.$inferInsert> = {};

      if (input.title !== undefined) {
        updates.title = input.title.trim();
      }
      if (input.content !== undefined) {
        updates.content = input.content.trim();
      }
      if (input.snapshots) {
        updates.snapshots = sanitizeSnapshots(input.snapshots);
      }

      if (Object.keys(updates).length === 0) {
        return existing;
      }

      const [updated] = await db
        .update(feedbacks)
        .set({
          ...updates,
          updatedAt: new Date(),
        })
        .where(eq(feedbacks.id, input.id))
        .returning();

      return updated;
    }),

  delete: protectedProcedure
    .input(feedbackDeleteSchema)
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;
      const { db } = context;

      const existing = await db.query.feedbacks.findFirst({
        where: and(
          eq(feedbacks.id, input.id),
          eq(feedbacks.createdById, userId),
          isNull(feedbacks.deletedAt)
        ),
      });

      if (!existing) {
        throw appError(
          "NOT_FOUND",
          "feedback_not_found",
          "反馈不存在或已被删除"
        );
      }

      const [deleted] = await db
        .update(feedbacks)
        .set({ deletedAt: new Date() })
        .where(eq(feedbacks.id, input.id))
        .returning({ id: feedbacks.id });

      return { id: deleted.id };
    }),
};
