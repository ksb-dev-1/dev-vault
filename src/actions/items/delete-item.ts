"use server";

import { updateTag } from "next/cache";

import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { item } from "@/db/schema";
import { requireUser } from "@/lib/require-user";
import { itemIdSchema } from "@/validation/items/item-validation";

// What the dialog gets back: success, or a message to show.
type DeleteItemResult = { ok: true } | { ok: false; error: string };

// Called by the delete confirm dialog. Runs on the server only.
export async function deleteItem(itemId: string): Promise<DeleteItemResult> {
  // 1. Who is asking? (logged out → redirected to sign-in)
  const user = await requireUser();

  // 2. Is it a real item ID? Anyone can send anything to this action.
  if (!itemIdSchema.safeParse(itemId).success) {
    return { ok: false, error: "Item not found." };
  }

  // 3. Delete it ONLY if it belongs to this user (rule 4). Both conditions
  //    are in one WHERE, so someone else's ID simply matches 0 rows.
  //    Its versions, tag links and collection links are deleted by the
  //    database too (ON DELETE CASCADE in the schema).
  //    Later, for file and image items: also delete the file from
  //    Cloudinary using `file_public_id` (rule 6).
  const deleted = await db
    .delete(item)
    .where(and(eq(item.id, itemId), eq(item.userId, user.id)))
    .returning({ id: item.id });

  // 4. Nothing deleted = it doesn't exist, or it isn't theirs. Same message
  //    for both, so we never confirm that someone else's item exists.
  if (deleted.length === 0) {
    return { ok: false, error: "Item not found." };
  }

  // 5. This user's items changed: throw away the cached list.
  updateTag(`items:${user.id}`);

  return { ok: true };
}
