/**
 * Synced settings (偏好同步, @papergenerals/common prefs.ts): read the
 * account's copy; merge a device's copy into it (per item, the one changed
 * last wins) and store the result. Writes are counted (PREF_LIMITS
 * .writesPerHour) — the client batches changes, so a person never gets
 * near it.
 */
import {
  mergePrefItems,
  PREF_LIMITS,
  type PrefItems,
  parsePrefItems,
} from "@papergenerals/common/prefs";
import { eq } from "@papergenerals/db";
import { userPreferences } from "@papergenerals/db/schema/prefs";
import { consumeUsage } from "@papergenerals/db/usage";
import { appError } from "../../lib/errors";
import type { ProtectedAppContext } from "../../lib/context-types";

async function stored(context: ProtectedAppContext): Promise<PrefItems> {
  const row = await context.db
    .select({ data: userPreferences.data })
    .from(userPreferences)
    .where(eq(userPreferences.userId, context.session.user.id))
    .get();
  if (!row) return {};
  try {
    return parsePrefItems(JSON.parse(row.data));
  } catch {
    return {};
  }
}

export async function getPrefsService(
  context: ProtectedAppContext
): Promise<{ items: PrefItems }> {
  return { items: await stored(context) };
}

export async function putPrefsService(
  context: ProtectedAppContext,
  input: { items: PrefItems },
  now = Date.now()
): Promise<{ items: PrefItems }> {
  const userId = context.session.user.id;
  const used = await consumeUsage(
    context.db,
    [
      {
        key: `prefs:user:${userId}`,
        period: "hour",
        maxCount: PREF_LIMITS.writesPerHour,
        tag: "user",
      },
    ],
    {},
    now
  );
  if (!used.ok)
    throw appError(
      "TOO_MANY_REQUESTS",
      "prefs_rate_limited",
      "设置保存得太频繁啦，稍后会自动同步",
      { retryAfter: used.retryAfter }
    );
  // Change times from the future (a fast clock) count as now.
  const incoming = parsePrefItems(input.items);
  for (const item of Object.values(incoming))
    if (item.at > now + PREF_LIMITS.futureSkewMs) item.at = now;
  const items = mergePrefItems(await stored(context), incoming);
  const data = JSON.stringify(items);
  if (data.length > PREF_LIMITS.totalChars)
    throw appError("BAD_REQUEST", "prefs_too_large", "设置太多了，存不下");
  await context.db
    .insert(userPreferences)
    .values({ userId, data, updatedAt: now })
    .onConflictDoUpdate({
      target: userPreferences.userId,
      set: { data, updatedAt: now },
    });
  return { items };
}
