/** Validation (zod) of a player's avatar, for the API (see avatar.ts `parseAvatar`). */
import { z } from "zod";
import {
  AVATAR_BASES,
  AVATAR_BGS,
  AVATAR_COLORS,
  AVATAR_EXPRS,
  MAX_AVATAR_STICKERS,
} from "./avatar";
import { stickerSchema } from "./design";

export const avatarConfigSchema = z.object({
  v: z.literal(1),
  base: z.enum(AVATAR_BASES),
  expr: z.enum(AVATAR_EXPRS),
  bg: z.enum(AVATAR_BGS),
  color: z.enum(AVATAR_COLORS).optional(),
  stickers: z.array(stickerSchema).max(MAX_AVATAR_STICKERS).default([]),
});
