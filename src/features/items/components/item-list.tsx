import { Skeleton } from "@/components/ui/skeleton";

import { getItems } from "../queries";
import { ItemCard } from "./item-card";

export async function ItemList() {
  const items = await getItems();

  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        No items yet. Click <span className="font-medium">New Item</span> to
        save your first snippet, command, prompt, note or link.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.id}>
          <ItemCard item={item} />
        </li>
      ))}
    </ul>
  );
}

export function ItemListSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-18 w-full rounded-lg" />
      ))}
    </div>
  );
}
