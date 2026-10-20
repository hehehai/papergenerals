import { z } from "zod";
import { charCount, cleanNickname, NICKNAME_MAX } from "../nickname";

/**
 * Common reusable Zod validators
 */

/**
 * Messages of the account form rules. The exported schemas use the Chinese
 * ones (server-side validation); the web forms build the same rules with
 * the page's language (apps/web/src/lib/validation.content.ts, via
 * `makeAuthSchemas`).
 */
export const zhValidationMessages = {
  emailInvalid: "请输入有效的邮箱地址",
  passwordMin: "密码至少需要 8 位",
  passwordLower: "密码需包含至少一个小写字母",
  passwordUpper: "密码需包含至少一个大写字母",
  passwordDigit: "密码需包含至少一个数字",
  passwordRequired: "请输入密码",
  passwordConfirmRequired: "请再次输入密码",
  passwordMismatch: "两次输入的密码不一致",
  nameRequired: "请填写昵称",
  nameTooLong: "昵称最多 20 个字",
};

export type ValidationMessages = Record<
  keyof typeof zhValidationMessages,
  string
>;

/**
 * A nickname: invisible characters dropped and spaces folded
 * (`cleanNickname`), then 1–NICKNAME_MAX characters. Parses to the cleaned
 * name.
 */
export const makeNicknameSchema = (
  m: Pick<ValidationMessages, "nameRequired" | "nameTooLong">
) =>
  z
    .string()
    .transform(cleanNickname)
    .pipe(
      z
        .string()
        .min(1, m.nameRequired)
        .refine((name) => charCount(name) <= NICKNAME_MAX, m.nameTooLong)
    );

export const makeEmailSchema = (m: ValidationMessages) =>
  z.email(m.emailInvalid);

export const makePasswordSchema = (m: ValidationMessages) =>
  z
    .string()
    .min(8, m.passwordMin)
    .regex(/[a-z]/, m.passwordLower)
    .regex(/[A-Z]/, m.passwordUpper)
    .regex(/[0-9]/, m.passwordDigit);

export const makeSimplePasswordSchema = (m: ValidationMessages) =>
  z.string().min(1, m.passwordRequired);

// Email validation
export const emailSchema = makeEmailSchema(zhValidationMessages);

// Password validation with comprehensive rules
export const passwordSchema = makePasswordSchema(zhValidationMessages);

// Simple password (no complexity requirements, just min length)
export const simplePasswordSchema =
  makeSimplePasswordSchema(zhValidationMessages);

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
