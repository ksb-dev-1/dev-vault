import type { Item } from "./item-types";
import { SAMPLE_ITEMS } from "./sample-data";

// TEMPORARY (step 2a): returns the sample items.
// In step 2b/2c the inside becomes a real database query for the logged-in user.
// Pages and components call getItems() the same way, so they won't change.
export async function getItems(): Promise<Item[]> {
  // Newest first. The real query will do this with ORDER BY in the database.
  return [...SAMPLE_ITEMS].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );
}
