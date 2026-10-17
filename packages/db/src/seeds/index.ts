import type { db as DbType } from "../index";
import { seedFeedbacks } from "./feedbacks";
import { seedUsers } from "./users";

export async function runAllSeeds(db: typeof DbType) {
  console.info("Starting database seeding...\n");

  // 1. Seed users first (other tables depend on user IDs)
  const users = await seedUsers(db);
  const userIds = users.map((u) => u.id);

  // 2. Seed feedbacks (depends on users)
  await seedFeedbacks(db, userIds);

  console.info("\nDatabase seeding completed!");
}
