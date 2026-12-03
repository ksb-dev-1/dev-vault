import { Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { SidebarContent } from "./dashboard-sidebar";
import { MobileSidebar } from "./mobile-sidebar";

export function DashboardTopbar() {
  return (
    <header className="flex h-14 items-center gap-3 border-b px-4">
      <MobileSidebar>
        <SidebarContent />
      </MobileSidebar>

      {/* Looks real but doesn't search yet: search is its own feature later. */}
      <div className="relative w-full max-w-md">
        <Search
          className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          placeholder="Search items..."
          aria-label="Search items"
          className="pl-9"
        />
      </div>

      {/* Opens the create form in piece 6. */}
      <Button className="ml-auto">
        <Plus />
        <span className="hidden sm:inline">New Item</span>
      </Button>
    </header>
  );
}
