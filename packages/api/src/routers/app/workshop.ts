import { ORPCError } from "@orpc/server";
import { z } from "zod";
import { protectedProcedure, publicProcedure } from "../../index";
import type { Context } from "../../context";
import {
  storeUpload,
  type Uploader,
  uploadBurstGuard,
} from "../../lib/uploads";
import { validateWorkshopPng } from "../../lib/workshop-image";

const file = z
  .file()
  .mime("image/png")
  .max(4 * 1024 * 1024);
/** Same shape as game-server/identity.ts and the room API. */
const guestIdSchema = z.string().regex(/^[A-Za-z0-9_-]{8,40}$/);

async function readPng(file: File, maxSide: number) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!validateWorkshopPng(bytes, maxSide))
    throw new ORPCError("BAD_REQUEST", { message: "Invalid workshop image" });
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const id = Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
  return { bytes, id };
}

const uploader = (context: Context, guestId?: string): Uploader => ({
  userId: context.session?.user.id ?? null,
  guestId: context.session ? null : (guestId ?? null),
  ip: context.ip,
});

export const workshopRouter = {
  /**
   * A finished render (`/media/custom/<sha256>.png`), shown to everyone in a
   * room. Guests may publish too (their sets live on their device); daily
   * quotas in lib/uploads.ts.
   */
  publish: publicProcedure
    .input(z.object({ file, guestId: guestIdSchema.optional() }))
    .handler(async ({ input, context }) => {
      const who = uploader(context, input.guestId);
      await uploadBurstGuard("workshop", who);
      const { bytes, id } = await readPng(input.file, 840);
      await storeUpload({
        db: context.db,
        who,
        kind: "workshop",
        key: `custom/${id}.png`,
        body: bytes,
        contentType: "image/png",
      });
      return { id, url: `/media/custom/${id}.png` };
    }),
  /** An original photo of a collage, kept private to its account. */
  source: protectedProcedure
    .input(z.object({ file }))
    .handler(async ({ input, context }) => {
      const who = uploader(context);
      await uploadBurstGuard("workshop-source", who);
      const { bytes, id } = await readPng(input.file, 1600);
      await storeUpload({
        db: context.db,
        who,
        kind: "workshop_source",
        key: `workshop-private/${context.session.user.id}/${id}.png`,
        body: bytes,
        contentType: "image/png",
      });
      return { id };
    }),
};
