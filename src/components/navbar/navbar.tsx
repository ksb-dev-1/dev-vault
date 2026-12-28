import Link from "next/link";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/navigation-paths";

export function Navbar() {
  return (
    <header className="h-(--navbar-height) border-b w-full">
      <nav className="h-full mx-auto flex items-center justify-between px-4">
        <Link href={ROUTES.HOME} className="font-semibold text-lg">
          DevVault
        </Link>
        <div className="flex items-center gap-3">
          <ModeToggle />
          <Button
            variant={"secondary"}
            nativeButton={false}
            render={<Link href={ROUTES.SIGN_IN} />}
          >
            Sign in
          </Button>
          <Button nativeButton={false} render={<Link href={ROUTES.SIGN_UP} />}>
            Sign up
          </Button>
        </div>
      </nav>
    </header>
  );
}
