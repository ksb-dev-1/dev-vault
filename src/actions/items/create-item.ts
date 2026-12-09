"use server";

import { updateTag } from "next/cache";

import { count, eq } from "drizzle-orm";

import { db } from "@/db";
import { item, user as userTable } from "@/db/schema";
import { getUserPlan } from "@/lib/get-user-plan";
import { ITEM_TYPE_CONFIG } from "@/lib/items/item-types";
import { PLAN_LIMITS } from "@/lib/plans";
import { requireUser } from "@/lib/require-user";
import {
  type ItemFormValues,
  itemFormSchema,
} from "@/validation/items/item-validation";

// What the form gets back: success, or a message to show.
type CreateItemResult = { ok: true } | { ok: false; error: string };

// Called by the New Item form. Runs on the server only.
export async function createItem(
  values: ItemFormValues,
): Promise<CreateItemResult> {
  // 1. Who is asking? (logged out → redirected to sign-in)
  const user = await requireUser();

  // 2. Check the input again. The form already checked it, but anyone can
  //    send anything to this action, skipping the form (rule 3).
  const parsed = itemFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Please check the form and try again." };
  }

  // 3. How many items may this user have? (Infinity for Pro)
  const plan = await getUserPlan(user.id);
  const limit = PLAN_LIMITS[plan].items;

  // 4. Count and insert in one transaction, so the limit can't be passed.
  const created = await db.transaction(async (tx) => {
    // Lock this user's row until the transaction ends. If two requests try to
    // create at the same moment, the second one waits here, so they can't
    // both pass the count check and go over the limit together.
    await tx
      .select({ id: userTable.id })
      .from(userTable)
      .where(eq(userTable.id, user.id))
      .for("update");

    const [{ total }] = await tx
      .select({ total: count() })
      .from(item)
      .where(eq(item.userId, user.id));

    if (total >= limit) {
      return false; // nothing was written, so there's nothing to undo
    }

    await tx
      .insert(item)
      .values({ userId: user.id, ...toItemColumns(parsed.data) });

    return true;
  });

  // 5. Tell the form what happened. Returned, not thrown: in production
  //    Next.js hides the message of a thrown error.
  if (!created) {
    return {
      ok: false,
      error: `You've reached the ${limit}-item limit on the Free plan.`,
    };
  }

  // 6. This user's items changed: throw away the cached list (see get-items.ts),
  //    so the dashboard shows the new item right away.
  updateTag(`items:${user.id}`);

  return { ok: true };
}

// --- Helpers (not exported, so they are not actions) ---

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

// "" → null, so empty fields are stored as "no value".
function emptyToNull(value: string): string | null {
  return value.trim() === "" ? null : value;
}
