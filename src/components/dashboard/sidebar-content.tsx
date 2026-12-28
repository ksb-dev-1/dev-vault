import { Suspense } from "react";

import Link from "next/link";

import {
  Code,
  File,
  Image,
  LinkInterlocked,
  NotebookText,
  Sparkles,
  Terminal,
} from "lucide-react";

import { ROUTES } from "@/lib/navigation-paths";
import { getCurrentUser } from "@/lib/session";

import { ModeToggle } from "../mode-toggle";
import { Skeleton } from "../ui/skeleton";
import { UserMenu } from "./user-menu";

const SIDEBAR_LINKS = [
  {
    title: "Snippets",
    icon: Code,
    href: "/dashboard/snippets",
    color: "text-blue-600 dark:text-blue-400",
    count: 4,
  },
  {
    title: "Prompts",
    icon: Sparkles,
    href: "/dashboard/prompts",
    color: "text-violet-600 dark:text-violet-400",
    count: 13,
  },
  {
    title: "Commands",
    icon: Terminal,
    href: "/dashboard/commands",
    color: "text-orange-600 dark:text-orange-400",
    count: 8,
  },
  {
    title: "Notes",
    icon: NotebookText,
    href: "/dashboard/notes",
    color: "text-amber-600 dark:text-amber-400",
    count: 5,
  },
  {
    title: "Links",
    icon: LinkInterlocked,
    href: "/dashboard/links",
    color: "text-emerald-600 dark:text-emerald-400",
    count: 3,
  },
  {
    title: "Files",
    icon: File,
    href: "/dashboard/files",
    color: "text-cyan-600 dark:text-cyan-400",
    count: 5,
  },
  {
    title: "Images",
    icon: Image,
    href: "/dashboard/images",
    color: "text-pink-600 dark:text-pink-400",
    count: 2,
  },
];

export function SidebarContent() {
  return (
    <>
      <div className="p-4 mb-4">
        <p className="text-lg font-semibold">DevVault</p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 text-sm space-y-2">
        <p className="text-xs font-semibold tracking-widest text-muted-foreground">
          TYPES
        </p>
        {SIDEBAR_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center justify-between gap-4 rounded-md hover:bg-sidebar-accent hover:text-sidebar-accent-foreground p-2"
          >
            <span className="flex items-center gap-4">
              <link.icon className={`h-5 w-5 ${link.color}`} />
              {link.title}
            </span>
            {link.count > 0 && (
              <span className="text-muted-foreground">{link.count}</span>
            )}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-1 border-t border-sidebar-border p-2">
        <Suspense fallback={<SidebarUserSkeleton />}>
          <SidebarUser />
        </Suspense>
        <ModeToggle />
      </div>
    </>
  );
}

async function SidebarUser() {
  const user = await getCurrentUser();

  return <UserMenu name={user.name} email={user.email} image={user.image} />;
}

function SidebarUserSkeleton() {
  return (
    <div className="flex flex-1 items-center gap-3 p-2">
      <Skeleton className="size-8 rounded-full" />
      <div className="flex flex-1 flex-col gap-1.5">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3 w-28" />
      </div>
    </div>
  );
}
