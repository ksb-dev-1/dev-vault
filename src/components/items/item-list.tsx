import { Skeleton } from "@/components/ui/skeleton";
import { getItems } from "@/lib/items/get-items";

import { ItemsView } from "./items-view";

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

  // Server part ends here: the items go to the client component as a prop.
  return <ItemsView items={items} />;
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
