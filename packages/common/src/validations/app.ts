import { z } from "zod";
import { makeNicknameSchema, zhValidationMessages } from "./common";

// ============ User Profile Schemas ============

export const socialPlatformSchema = z.enum([
  "x",
  "website",
  "facebook",
  "instagram",
]);

export const socialLinkSchema = z.object({
  platform: socialPlatformSchema,
  url: z.url("社交链接格式不正确"),
});

export const updateProfileSchema = z.object({
  name: makeNicknameSchema(zhValidationMessages).optional(),
  image: z.url("图片链接格式不正确").nullable().optional(),
  bio: z.string().max(500, "个人简介不能超过 500 个字符").optional(),
  socialLinks: z
    .array(socialLinkSchema)
    .max(4, "最多添加 4 个社交链接")
    .refine(
      (links) =>
        new Set(links.map((link) => link.platform)).size === links.length,
      "每个平台只能添加一个链接"
    )
    .optional(),
});

export const userPublicProfileSchema = z.object({
  id: z.string(),
});

// ============ Type Exports ============

export type UpdateProfile = z.infer<typeof updateProfileSchema>;
export type SocialLink = z.infer<typeof socialLinkSchema>;
export type UserPublicProfileInput = z.infer<typeof userPublicProfileSchema>;
