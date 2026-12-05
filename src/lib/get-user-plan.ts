// Reads the user's plan from the database. It trusts the userId it is given,
// so only call it on the server with an id that came from requireUser().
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
