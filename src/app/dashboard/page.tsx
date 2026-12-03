import { Suspense } from "react";

import {
  ItemList,
  ItemListSkeleton,
} from "@/features/items/components/item-list";

export default function DashboardPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      {/* Static: part of the prerendered shell */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Your developer knowledge hub</p>
      </div>

      {/* The user's items: streams in behind a skeleton */}
      <Suspense fallback={<ItemListSkeleton />}>
        <ItemList />
      </Suspense>
    </div>
  );
}
