// Helpers for tests that use the test database (.env.test).
// Every test creates its own users with random IDs, and cleanupTestUsers()
// deletes them at the end. ON DELETE CASCADE removes their items too.
import { randomUUID } from "node:crypto";

import { inArray } from "drizzle-orm";

import { db } from "@/db";
import { subscription, user } from "@/db/schema";

const createdUserIds: string[] = [];

// Inserts a fake user and returns its id.
export async function createTestUser(): Promise<string> {
  const id = `test-${randomUUID()}`;
  await db.insert(user).values({
    id,
    name: "Test User",
    email: `${id}@test.devvault.local`,
  });
  createdUserIds.push(id);
  return id;
}

// Gives a user a subscription row. status "active" = Pro (rule 6).
export async function giveSubscription(userId: string, status: string) {
  await db.insert(subscription).values({
    userId,
    stripeCustomerId: `cus_${userId}`,
    status,
  });
}

// Deletes every user created by createTestUser() in this test file.
export async function cleanupTestUsers() {
  if (createdUserIds.length > 0) {
    await db.delete(user).where(inArray(user.id, createdUserIds));
    createdUserIds.length = 0;
  }
}
