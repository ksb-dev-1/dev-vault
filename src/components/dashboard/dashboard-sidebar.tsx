import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { getItems } from "@/lib/items/get-items";
import { ITEM_TYPES, ITEM_TYPE_CONFIG } from "@/lib/items/item-types";
import { cn } from "@/lib/utils";

// The sidebar on desktop. Hidden on small screens, where the same
// <SidebarContent /> opens from the menu button in the top bar.
export function DashboardSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r md:block">
      <SidebarContent />
    </aside>
  );
}

// Shared by the desktop sidebar and the mobile menu.
// The heading is static (part of the prerendered shell);
// the counts depend on the user's items, so they stream in behind <Suspense>.
export function SidebarContent() {
  return (
    <nav aria-label="Item types" className="flex flex-col gap-1 p-4">
      <p className="px-2 pb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Types
      </p>
      <Suspense fallback={<TypeListSkeleton />}>
        <TypeList />
      </Suspense>
    </nav>
  );
}

async function TypeList() {
  const items = await getItems();

  return (
    <ul className="flex flex-col gap-1">
      {ITEM_TYPES.map((type) => {
        const { pluralLabel, icon: Icon, colorClass } = ITEM_TYPE_CONFIG[type];
        const count = items.filter((item) => item.type === type).length;

        return (
          <li
            key={type}
            className="flex items-center gap-3 rounded-md px-2 py-2 text-sm"
          >
            <Icon className={cn("size-4", colorClass)} aria-hidden />
            <span className="flex-1">{pluralLabel}</span>
            <span className="text-xs text-muted-foreground">{count}</span>
          </li>
        );
      })}
    </ul>
  );
}

function TypeListSkeleton() {
  return (
    <div className="flex flex-col gap-1">
      {ITEM_TYPES.map((type) => (
        <Skeleton key={type} className="h-9 w-full" />
      ))}
    </div>
  );
}
