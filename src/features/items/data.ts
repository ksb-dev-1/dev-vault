// The "cashier" functions: database logic for items.
// They take `userId` as an argument and trust it, so they must only be called
// from actions.ts / queries.ts with an id that came from requireUser().
import { count, eq } from "drizzle-orm";

import { db } from "@/db";
import { item, user } from "@/db/schema";
import { getUserPlan } from "@/features/billing/data";
import { PLAN_LIMITS } from "@/lib/plans";

import { ITEM_TYPE_CONFIG, type Item } from "./item-types";
import type { ItemFormValues } from "./schemas";

// Thrown when a Free user tries to create more items than their plan allows.
export class LimitReachedError extends Error {
  constructor(message = "You've reached the item limit for the Free plan.") {
    super(message);
    this.name = "LimitReachedError";
  }
}

// "" → null, so empty fields are stored as "no value".
function emptyToNull(value: string): string | null {
  return value.trim() === "" ? null : value;
}

// Turns validated form values into the columns to save.
// Fields the type doesn't use are saved as null, even if they were filled in.
function toItemColumns(input: ItemFormValues) {
  const { fields } = ITEM_TYPE_CONFIG[input.type];

  return {
    type: input.type,
    title: input.title,
    description: emptyToNull(input.description),
    content: emptyToNull(input.content),
    language: fields.language ? emptyToNull(input.language) : null,
    url: fields.url ? emptyToNull(input.url) : null,
  };
}

// Creates an item for this user, if their plan allows one more (rule 6).
export async function createItemForUser(
  userId: string,
  input: ItemFormValues,
): Promise<Item> {
  const plan = await getUserPlan(userId);
  const limit = PLAN_LIMITS[plan].items; // Infinity for Pro

  return db.transaction(async (tx) => {
    // Lock this user's row until the transaction ends. If two requests try to
    // create at the same moment, the second one waits here, so they can't
    // both pass the count check and go over the limit together.
    await tx
      .select({ id: user.id })
      .from(user)
      .where(eq(user.id, userId))
      .for("update");

    const [{ total }] = await tx
      .select({ total: count() })
      .from(item)
      .where(eq(item.userId, userId));

    if (total >= limit) {
      throw new LimitReachedError();
    }

    const [created] = await tx
      .insert(item)
      .values({ userId, ...toItemColumns(input) })
      .returning();

    return created;
  });
}
