import { z } from "zod";

const snapshotsArraySchema = z
  .array(z.string().url("截图链接格式不正确"))
  .max(3, "最多添加 3 张截图");

const snapshotsTransform = snapshotsArraySchema
  .optional()
  .transform((value) => value?.slice(0, 3) ?? []);

export const feedbackStatusFilterSchema = z.enum(["ALL", "PENDING", "REPLIED"]);
export type FeedbackStatusFilter = z.infer<typeof feedbackStatusFilterSchema>;

export const feedbackCreateSchema = z.object({
  title: z.string().min(1, "请填写标题").max(200, "标题不能超过 200 个字符"),
  content: z
    .string()
    .min(1, "请填写内容")
    .max(2000, "内容不能超过 2000 个字符"),
  snapshots: snapshotsTransform,
});

export const feedbackUpdateSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).max(2000).optional(),
  snapshots: snapshotsTransform,
});

export const feedbackIdSchema = z.object({
  id: z.string(),
});

export const feedbackDeleteSchema = feedbackIdSchema;

export const feedbackReplySchema = z.object({
  id: z.string(),
  replyContent: z
    .string()
    .min(1, "请填写回复内容")
    .max(2000, "回复不能超过 2000 个字符"),
});

const adminPaginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(10),
});

export const feedbackListSchema = adminPaginationSchema.extend({
  search: z.string().optional(),
  status: feedbackStatusFilterSchema.default("PENDING"),
  userId: z.string().optional(),
  sortBy: z.enum(["createdAt", "updatedAt"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type FeedbackListInput = z.infer<typeof feedbackListSchema>;
export type FeedbackCreate = z.infer<typeof feedbackCreateSchema>;
export type FeedbackUpdate = z.infer<typeof feedbackUpdateSchema>;
export type FeedbackReply = z.infer<typeof feedbackReplySchema>;
