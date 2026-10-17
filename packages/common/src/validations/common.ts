import { z } from "zod";

/**
 * Common reusable Zod validators
 */

// Email validation
export const emailSchema = z.email("请输入有效的邮箱地址");

// Password validation with comprehensive rules
export const passwordSchema = z
  .string()
  .min(8, "密码至少需要 8 位")
  .regex(/[a-z]/, "密码需包含至少一个小写字母")
  .regex(/[A-Z]/, "密码需包含至少一个大写字母")
  .regex(/[0-9]/, "密码需包含至少一个数字");

// Simple password (no complexity requirements, just min length)
export const simplePasswordSchema = z.string().min(1, "请输入密码");

// Image validation
export const imageSchema = z
  .file()
  .max(5_000_000, "图片不能超过 5MB")
  .mime(["image/jpeg", "image/png", "image/webp"]);

// URL validation
export const urlSchema = z.url("请输入有效的链接");

// Optional URL (empty string or valid URL)
export const optionalUrlSchema = z
  .string()
  .transform((val) => val.trim())
  .refine((val) => val === "" || z.string().safeParse(val).success, {
    message: "请输入有效的链接",
  });

// UUID validation
export const uuidSchema = z.uuid("ID 格式不正确");

// Pagination schemas
export const paginationSchema = z.object({
  page: z.number().int().min(0).default(0),
  limit: z.number().int().min(1).max(100).default(10),
});

export const cursorPaginationSchema = z.object({
  cursor: z.string().nullish(),
  limit: z.number().int().min(1).max(100).default(10),
});

// Name fields
export const nameSchema = z.string().min(1, "请填写姓名").max(100);

// Search query
export const searchSchema = z.string().max(200).optional();

/**
 * Helper to create a password confirmation schema
 */
export function createPasswordConfirmationSchema(passwordField = "password") {
  return z
    .object({
      [passwordField]: passwordSchema,
      passwordConfirmation: z.string().min(1, "请再次输入密码"),
    })
    .refine((data) => data[passwordField] === data.passwordConfirmation, {
      message: "两次输入的密码不一致",
      path: ["passwordConfirmation"],
    });
}

// Slug validation schema - URL-friendly identifier
export const slugSchema = z
  .string()
  .min(1, "请填写标识")
  .max(255, "标识不能超过 255 个字符")
  .regex(
    /^[a-z0-9]+(?:[_-][a-z0-9]+)*$/,
    "标识只能包含小写字母、数字、连字符或下划线"
  );
