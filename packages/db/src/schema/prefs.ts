import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth";

/**
 * A signed-in person's synced settings (偏好同步, @papergenerals/common
 * prefs.ts): one row per account, `data` = JSON `{ [key]: { value, at } }`
 * (each value is the device-storage string, ≤ 4 KB; ≤ 24 KB in all).
 */
export const userPreferences = sqliteTable("user_preferences", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  data: text("data").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export type UserPreferences = typeof userPreferences.$inferSelect;
