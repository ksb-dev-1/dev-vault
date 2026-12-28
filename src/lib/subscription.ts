import "server-only";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const PRO_STATUSES = ["active", "trialing"];

export async function getIsPro(): Promise<boolean> {
  const user = await getCurrentUser();

  const subscription = await prisma.subscription.findUnique({
    where: { userId: user.id },
    select: { status: true, currentPeriodEnd: true },
  });

  if (!subscription || !PRO_STATUSES.includes(subscription.status)) {
    return false;
  }

  return (
    !subscription.currentPeriodEnd || subscription.currentPeriodEnd > new Date()
  );
}
