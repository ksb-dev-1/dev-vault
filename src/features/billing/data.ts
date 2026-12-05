// Database logic for plans and subscriptions ("cashier" functions: they trust
// the userId they are given, so only call them with an id from requireUser()).
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { subscription } from "@/db/schema";
import { type Plan, planFromSubscriptionStatus } from "@/lib/plans";

// "free" or "pro" for this user, based on their subscription row (if any).
export async function getUserPlan(userId: string): Promise<Plan> {
  const [row] = await db
    .select({ status: subscription.status })
    .from(subscription)
    .where(eq(subscription.userId, userId));

  return planFromSubscriptionStatus(row?.status);
}
