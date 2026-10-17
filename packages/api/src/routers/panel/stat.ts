import { getMonthRange } from "@papergenerals/common";
import { and, count, gte, lt } from "@papergenerals/db";
import { user } from "@papergenerals/db/schema/auth";
import { adminProcedure } from "../../index";
import { calculateChangePercent, getCountFromResult } from "../../lib/utils";

export const statRouter = {
  getDashboardStats: adminProcedure.handler(async ({ context }) => {
    const { db } = context;
    const thisMonth = getMonthRange(0);
    const lastMonth = getMonthRange(1);

    const totalUsers = getCountFromResult(
      await db.select({ count: count() }).from(user)
    );
    const thisMonthUsers = getCountFromResult(
      await db
        .select({ count: count() })
        .from(user)
        .where(gte(user.createdAt, thisMonth.start))
    );
    const lastMonthUsers = getCountFromResult(
      await db
        .select({ count: count() })
        .from(user)
        .where(
          and(
            gte(user.createdAt, lastMonth.start),
            lt(user.createdAt, lastMonth.end)
          )
        )
    );

    return {
      users: {
        total: totalUsers,
        currentMonth: thisMonthUsers,
        previousMonth: lastMonthUsers,
        changePercent: calculateChangePercent(thisMonthUsers, lastMonthUsers),
      },
    };
  }),

  getUserGrowthChart: adminProcedure.handler(async ({ context }) => {
    const { db } = context;
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ] as const;
    const lastThreeMonths: Array<{ month: string; count: number }> = [];

    for (let i = 2; i >= 0; i--) {
      const range = getMonthRange(i);
      const monthCount = getCountFromResult(
        await db
          .select({ count: count() })
          .from(user)
          .where(
            and(
              gte(user.createdAt, range.start),
              lt(user.createdAt, new Date(range.end.getTime() + 1))
            )
          )
      );
      lastThreeMonths.push({
        month: monthNames[new Date(range.start).getMonth()] ?? "",
        count: monthCount,
      });
    }

    return lastThreeMonths;
  }),
};
