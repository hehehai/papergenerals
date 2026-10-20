import {
  updateProfileSchema,
  userPublicProfileSchema,
} from "@papergenerals/common";
import {
  PREF_LIMITS,
  type PrefItems,
  SYNCED_PREF_KEYS,
} from "@papergenerals/common/prefs";
import { avatarConfigSchema } from "@papergenerals/game";
import { z } from "zod";
import { protectedProcedure, publicProcedure } from "../../index";
import {
  deleteAllUserFeedbackService,
  ensureBillingCustomerService,
  getCurrentProfileService,
  getLinkedAccountsService,
  getPublicProfileService,
  getUserSessionsService,
  revokeSessionService,
  setPasswordService,
  syncBillingSnapshotService,
  updateAvatarService,
  updateProfileService,
} from "../../services/app/user-service";
import {
  getPrefsService,
  putPrefsService,
} from "../../services/app/prefs-service";

/** A device's synced settings (known keys only, size-capped). */
const prefItemsSchema = z.object({
  items: z
    .partialRecord(
      z.enum(SYNCED_PREF_KEYS),
      z.object({
        value: z.string().max(PREF_LIMITS.valueChars),
        at: z.number().int().min(0),
      })
    )
    .transform((items) => items as PrefItems),
});

export const appUserRouter = {
  publicProfile: publicProcedure
    .input(userPublicProfileSchema)
    .handler(async ({ context, input }) =>
      getPublicProfileService(context, input)
    ),

  getProfile: protectedProcedure.handler(async ({ context }) =>
    getCurrentProfileService(context)
  ),

  ensureBillingCustomer: protectedProcedure.handler(async ({ context }) =>
    ensureBillingCustomerService(context)
  ),

  syncBillingSnapshot: protectedProcedure.handler(async ({ context }) =>
    syncBillingSnapshotService(context)
  ),

  updateProfile: protectedProcedure
    .input(updateProfileSchema)
    .handler(async ({ context, input }) =>
      updateProfileService(context, input)
    ),

  /** Save the 手绘组合头像 (validated: known ids, ≤ 3 stickers). */
  updateAvatar: protectedProcedure
    .input(avatarConfigSchema)
    .handler(async ({ context, input }) => updateAvatarService(context, input)),

  getSessions: protectedProcedure.handler(async ({ context }) =>
    getUserSessionsService(context)
  ),

  getLinkedAccounts: protectedProcedure.handler(async ({ context }) =>
    getLinkedAccountsService(context)
  ),

  revokeSession: protectedProcedure
    .input(z.object({ sessionId: z.string() }))
    .handler(async ({ context, input }) =>
      revokeSessionService(context, input)
    ),

  deleteAllFeedback: protectedProcedure.handler(async ({ context }) =>
    deleteAllUserFeedbackService(context)
  ),

  /** Synced settings (偏好同步): the account's copy. */
  getPrefs: protectedProcedure.handler(async ({ context }) =>
    getPrefsService(context)
  ),

  /** Merge this device's settings into the account's; returns the result. */
  putPrefs: protectedProcedure
    .input(prefItemsSchema)
    .handler(async ({ context, input }) => putPrefsService(context, input)),

  setPassword: protectedProcedure
    .input(z.object({ newPassword: z.string().min(8) }))
    .handler(async ({ context, input }) => setPasswordService(context, input)),
};
