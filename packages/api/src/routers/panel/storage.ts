import { z } from "zod";
import { adminProcedure } from "../../index";
import {
  STORAGE_PREFIXES,
  storageReport,
} from "../../services/panel/storage-report";

export const storageRouter = {
  /**
   * Report only — which user files in R2 are still used (see
   * services/panel/storage-report.ts). Nothing is deleted. One page of up to
   * 1000 objects per call; pass `cursor` back for the next.
   */
  report: adminProcedure
    .input(
      z.object({
        prefix: z.enum(STORAGE_PREFIXES),
        cursor: z.string().max(1000).optional(),
        olderThanDays: z.number().int().min(0).max(3650).default(90),
      })
    )
    .handler(({ input, context }) => storageReport(context.db, input)),
};
