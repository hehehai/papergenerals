import { z } from "zod";

// ============ User Profile Schemas ============

export const socialPlatformSchema = z.enum([
  "x",
  "website",
  "facebook",
  "instagram",
]);

export const socialLinkSchema = z.object({
  platform: socialPlatformSchema,
  url: z.url("Invalid social link URL"),
});

export const updateProfileSchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  image: z.url("Invalid image URL").nullable().optional(),
  bio: z.string().max(500, "Bio must be at most 500 characters").optional(),
  socialLinks: z
    .array(socialLinkSchema)
    .max(4, "At most 4 social links are allowed")
    .refine(
      (links) =>
        new Set(links.map((link) => link.platform)).size === links.length,
      "Social platforms must be unique"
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
