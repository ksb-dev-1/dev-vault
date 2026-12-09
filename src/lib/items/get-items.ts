import { cacheTag } from "next/cache";

import { desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { item } from "@/db/schema";
import { requireUser } from "@/lib/require-user";

import type { Item } from "./item-types";

// The logged-in user's items, newest first.
// Used by the dashboard list and the sidebar counts.
export async function getItems(): Promise<Item[]> {
  // Reads the login cookie. This can't happen inside a "use cache" function,
  // so we do it here and pass only the id down.
  const user = await requireUser();

  return getItemsForUser(user.id);
}

// Not exported: it trusts the userId it's given, so only getItems() calls it.
// "use cache" keeps one saved copy per userId, so each user gets their own
// list and never sees someone else's. createItem (and later edit/delete)
// calls updateTag with the same tag to throw this copy away when items change.
async function getItemsForUser(userId: string): Promise<Item[]> {
  "use cache";
  cacheTag(`items:${userId}`);

  return db
    .select()
    .from(item)
    .where(eq(item.userId, userId)) // only this user's items (rule 4)
    .orderBy(desc(item.createdAt));
}
