import { sanitizeNickname, type SocialLink } from "@papergenerals/common";

interface UpdateProfileInput {
  name?: string;
  image?: string | null;
  bio?: string;
  socialLinks?: SocialLink[];
}

export function buildProfileUpdateData(input: UpdateProfileInput) {
  const updateData: {
    name?: string;
    image?: string | null;
    bio?: string | null;
    socialLinks?: SocialLink[];
  } = {};

  if (input.name !== undefined) {
    // Validated by updateProfileSchema; cleaned again as a last line.
    updateData.name = sanitizeNickname(input.name);
  }

  if (input.image !== undefined) {
    updateData.image = input.image;
  }

  if (input.bio !== undefined) {
    updateData.bio = input.bio.trim() ? input.bio : null;
  }

  if (input.socialLinks !== undefined) {
    updateData.socialLinks = input.socialLinks;
  }

  return updateData;
}
