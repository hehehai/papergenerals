import { z } from "zod";
import { adminProcedure } from "../../index";
import {
  FAIR_PLAY_DAYS,
  fairPlayReport,
} from "../../services/panel/fair-play-report";

export const fairPlayRouter = {
  /**
   * 可疑对局 (G1 phase 3): pairs of accounts that played a lot together,
   * games on one network / browser. Read only — for a person to look at.
   */
  report: adminProcedure
    .input(
      z
        .object({
          days: z.number().int().min(1).max(90).default(FAIR_PLAY_DAYS),
        })
        .default({ days: FAIR_PLAY_DAYS })
    )
    .handler(({ input, context }) =>
      fairPlayReport(context.db, { days: input.days })
    ),
};
