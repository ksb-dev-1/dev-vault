import { DashboardSidebar } from "@/features/items/components/dashboard-sidebar";
import { DashboardTopbar } from "@/features/items/components/dashboard-topbar";

// Wraps every page under /dashboard. A layout stays mounted when you move
// between those pages, so the sidebar and top bar don't re-render.
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    // 4rem = the height of the site navbar above (h-16)
    <div className="flex min-h-[calc(100svh-4rem)]">
      <DashboardSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
