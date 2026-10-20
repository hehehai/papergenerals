import { z } from "zod";
import {
  makeNicknameSchema,
  paginationSchema,
  zhValidationMessages,
} from "./common";

const nickname = makeNicknameSchema(zhValidationMessages);
/** An image link: absolute, or one of our files (`/media/uploads/…`, api common.adminUpload). */
const imageUrl = z.union([
  z.url(),
  z.string().regex(/^\/media\/[A-Za-z0-9_./-]+$/),
]);

// User list query
export const userListSchema = paginationSchema.extend({
  search: z.string().optional(),
  role: z.enum(["ADMIN", "USER"]).optional(),
  status: z.enum(["normal", "ban"]).optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

// User create
export const userCreateSchema = z.object({
  name: nickname,
  email: z.email("邮箱格式不正确"),
  role: z.enum(["ADMIN", "USER"]).default("USER"),
  image: imageUrl.nullable().optional(),
  password: z.string().min(8, "密码至少需要 8 位"),
});

// User update
export const userUpdateSchema = z.object({
  id: z.string(),
  name: nickname.optional(),
  email: z.email().optional(),
  role: z.enum(["ADMIN", "USER"]).optional(),
  image: imageUrl.nullable().optional(),
  password: z.string().min(8).optional(),
});

// User form schema (for client-side validation)
export const userFormSchema = z
  .object({
    name: nickname,
    email: z.email("邮箱格式不正确"),
    role: z.enum(["ADMIN", "USER"]),
    image: imageUrl.nullable(),
    password: z.string(),
    mode: z.enum(["create", "edit"]),
  })
  .refine(
    (data) => {
      if (data.mode === "create") {
        return data.password && data.password.length >= 8;
      }
      return (
        !data.password ||
        data.password.length === 0 ||
        data.password.length >= 8
      );
    },
    {
      message: "密码至少需要 8 位",
      path: ["password"],
    }
  );

export type UserFormData = z.infer<typeof userFormSchema>;

// User ban
export const userBanSchema = z.object({
  id: z.string(),
  reason: z.string().min(1, "请填写封禁原因"),
  expiresAt: z.coerce.date().optional(),
});

// User ID schema
export const userIdSchema = z.object({
  id: z.string(),
});

// Batch delete users
export const userBatchDeleteSchema = z.object({
  ids: z.array(z.string()).min(1, "请至少选择一个用户"),
});

// User list for filter dropdown (lightweight)
export const userListForFilterSchema = z.object({
  search: z.string().optional(),
  limit: z.number().min(1).max(50).default(20),
});

// Type exports
export type UserList = z.infer<typeof userListSchema>;
export type UserCreate = z.infer<typeof userCreateSchema>;
export type UserUpdate = z.infer<typeof userUpdateSchema>;
export type UserBan = z.infer<typeof userBanSchema>;
export type UserBatchDelete = z.infer<typeof userBatchDeleteSchema>;
export type UserListForFilter = z.infer<typeof userListForFilterSchema>;
