import { Suspense } from "react";

import { Plus } from "lucide-react";

import { getIsPro } from "@/lib/subscription";

import { Button } from "../ui/button";
import { MobileSidebar } from "./mobile-sidebar";
import { NewCollectionDialog } from "./new-collection-dialog";
import { NewItemDialog } from "./new-item-dialog";
import { Searchbar } from "./searchbar";
import { SidebarContent } from "./sidebar-content";

export function DashboardTopbar() {
  return (
    <div className="h-16 border-b flex items-center justify-between px-4 gap-4">
      <div className="flex flex-1 min-w-0 items-center gap-4">
        <MobileSidebar>
          <SidebarContent />
        </MobileSidebar>
        <Searchbar />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Suspense
          fallback={
            <Button aria-label="New Item" disabled>
              <Plus />
              <span className="hidden md:inline">New Item</span>
            </Button>
          }
        >
          <NewItem />
        </Suspense>
        <NewCollectionDialog />
      </div>
    </div>
  );
}

async function NewItem() {
  const isPro = await getIsPro();

  return <NewItemDialog isPro={isPro} />;
}
