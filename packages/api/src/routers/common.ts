import { adminUploadSchema, userUploadSchema } from "@papergenerals/common";
import { ORPCError } from "@orpc/server";
import { adminProcedure, protectedProcedure } from "../index";
import { sniffImageType } from "../lib/aihubmix";
import { storeUpload, uploadBurstGuard } from "../lib/uploads";
import { generateId } from "../lib/utils";

const VIDEO_TYPES = new Set(["video/mp4", "video/webm"]);

/**
 * What a file really is: images by their first bytes (so a "png" can't be
 * an SVG or HTML page served from our origin), videos (admin only) by the
 * declared type. Null: refuse.
 */
async function readMedia(file: File, videos: boolean) {
  const body = new Uint8Array(await file.arrayBuffer());
  const type =
    sniffImageType(body) ??
    (videos && VIDEO_TYPES.has(file.type) ? file.type : null);
  if (!type) throw new ORPCError("BAD_REQUEST", { message: "只能上传图片" });
  return { body, type, ext: type.split("/")[1]! };
}

export const commonRouter = {
  /**
   * A signed-in user's picture (feedback screenshots; max 5 MB, PNG / JPEG /
   * WebP). Served only to its owner and admins: `/media/feedback/<user>/…`
   * (game-server/media.ts). Daily quota: UPLOAD_LIMITS.feedback.
   */
  upload: protectedProcedure
    .input(userUploadSchema)
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;
      const who = { userId, ip: context.ip };
      await uploadBurstGuard("feedback", who);
      const { body, type, ext } = await readMedia(input.file, false);
      const filename = `feedback/${userId}/${generateId()}.${ext}`;
      await storeUpload({
        db: context.db,
        who,
        kind: "feedback",
        key: filename,
        body,
        contentType: type,
        fresh: true,
      });
      return { type, filename, url: `/media/${filename}` };
    }),

  /**
   * Admin upload (max 20 MB, images + videos), public: `/media/uploads/…`.
   * Logged, not counted.
   */
  adminUpload: adminProcedure
    .input(adminUploadSchema)
    .handler(async ({ input, context }) => {
      const { body, type, ext } = await readMedia(input.file, true);
      const filename = `uploads/${generateId()}.${ext}`;
      await storeUpload({
        db: context.db,
        who: { userId: context.session.user.id, ip: context.ip },
        kind: "admin",
        key: filename,
        body,
        contentType: type,
        cacheControl: "public, max-age=31536000, immutable",
        unmetered: true,
        fresh: true,
      });
      return { type, filename, url: `/media/${filename}` };
    }),
};
