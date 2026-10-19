import { ORPCError } from "@orpc/server";
import { getBinding } from "@papergenerals/common/runtime-env";
import { z } from "zod";
import { protectedProcedure, publicProcedure } from "../../index";
import { allowRate } from "../../lib/rate-limit";
import { validateWorkshopPng } from "../../lib/workshop-image";

const input = z.object({
  file: z
    .file()
    .mime("image/png")
    .max(4 * 1024 * 1024),
});
async function store(file: File, prefix: string, maxSide: number) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!validateWorkshopPng(bytes, maxSide))
    throw new ORPCError("BAD_REQUEST", { message: "Invalid workshop image" });
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const id = Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
  const bucket = getBinding<R2Bucket>("R2"),
    key = `${prefix}/${id}.png`;
  if (!(await bucket.head(key)))
    await bucket.put(key, bytes, {
      httpMetadata: { contentType: "image/png" },
    });
  return { id, url: `/media/custom/${id}.png` };
}
export const workshopRouter = {
  // Guests publish only finished renders. Original sources remain on-device.
  publish: publicProcedure.input(input).handler(async ({ input, context }) => {
    if (!(await allowRate("RL_WORKSHOP", `workshop:${context.ip}`)))
      throw new ORPCError("TOO_MANY_REQUESTS");
    return store(input.file, "custom", 840);
  }),
  source: protectedProcedure
    .input(input)
    .handler(async ({ input, context }) => {
      if (
        !(await allowRate(
          "RL_ROOM",
          `workshop-source:${context.session.user.id}`
        ))
      )
        throw new ORPCError("TOO_MANY_REQUESTS");
      const { id } = await store(
        input.file,
        `workshop-private/${context.session.user.id}`,
        1600
      );
      return { id };
    }),
};
