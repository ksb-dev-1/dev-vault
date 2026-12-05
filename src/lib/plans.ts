// The only place plan limits are defined (CLAUDE.md).
// Free limits are low for testing; raise them before deploying (50 items, 3 collections).
export const PLAN_LIMITS = {
  free: { items: 5, collections: 1 },
  pro: { items: Infinity, collections: Infinity },
} as const;

export type Plan = keyof typeof PLAN_LIMITS; // "free" | "pro"

// Rule 6: only an active subscription is Pro. Any other status, or no
// subscription at all, is Free.
export function planFromSubscriptionStatus(
  status: string | null | undefined,
): Plan {
  return status === "active" ? "pro" : "free";
}
