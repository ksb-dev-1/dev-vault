import { redirect } from "next/navigation";

import { getServerSession } from "@/lib/get-server-session";
import { ROUTES } from "@/lib/navigation-paths";

// The first line of every server action and every read of user data (rule 4).
// Logged out → sent to the sign-in page, and nothing after this line runs.
// Logged in → returns the user, so `user.id` is the id we trust.
export async function requireUser() {
  const session = await getServerSession();

  if (!session) {
    redirect(ROUTES.SIGN_IN);
  }

  return session.user;
}
