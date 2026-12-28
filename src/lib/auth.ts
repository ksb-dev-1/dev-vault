import { after } from "next/server";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";

import {
  sendResetPasswordEmail,
  sendVerificationEmail,
} from "@/emails/lib/send";
import { requireEnv } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { passwordSchema } from "@/validation/auth-validation";

// The endpoints that set a password, and the body field that holds it.
const PASSWORD_FIELD_BY_PATH: Record<string, "password" | "newPassword"> = {
  "/sign-up/email": "password",
  "/reset-password": "newPassword",
  "/change-password": "newPassword",
};

// BETTER_AUTH_SECRET and BETTER_AUTH_URL are read from the environment
// automatically, so they don't appear here.
export const auth = betterAuth({
  appName: "DevVault",

  database: prismaAdapter(prisma, {
    // Neon is Postgres. The models (User, Session, Account, Verification)
    // come from prisma/schema.prisma, so no schema is passed here.
    provider: "postgresql",
  }),

  emailAndPassword: {
    enabled: true,
    // No session until the user clicks the link in the verification email.
    requireEmailVerification: true,
    // After a password reset, sign out every other device.
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendResetPasswordEmail({ to: user.email, name: user.name, url });
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    // Off, because Better Auth would build that link from the sign-in form's
    // callbackURL (/dashboard), where an expired-link error is lost. The
    // sign-in form sends the email itself instead, with a /verify-email link.
    sendOnSignIn: false,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmail({ to: user.email, name: user.name, url });
    },
  },

  socialProviders: {
    google: {
      clientId: requireEnv("GOOGLE_CLIENT_ID"),
      clientSecret: requireEnv("GOOGLE_CLIENT_SECRET"),
    },
    github: {
      clientId: requireEnv("GITHUB_CLIENT_ID"),
      clientSecret: requireEnv("GITHUB_CLIENT_SECRET"),
    },
  },

  session: {
    // Session reads (GET, and auth.api.getSession on the server) never write.
    // Server Components can't set cookies, so extending the session there would
    // update the database but not the cookie. Instead, when the daily extension
    // is due, the browser's useSession() does it with a POST to
    // /api/auth/get-session, which updates the database and the cookie together.
    deferSessionRefresh: true,
  },

  hooks: {
    // Runs on the server before every auth endpoint. It applies the same zod
    // password rule the forms use, so the rule can't be skipped by calling
    // the API directly. It runs before the endpoint, so a rejected password
    // creates nothing and doesn't use up a reset link.
    before: createAuthMiddleware(async (ctx) => {
      const field = PASSWORD_FIELD_BY_PATH[ctx.path];
      if (!field) return;

      const password: unknown = ctx.body?.[field];
      // Missing or not a string: leave it to the endpoint's own validation.
      if (typeof password !== "string") return;

      const result = passwordSchema.safeParse(password);
      if (!result.success) {
        throw new APIError("BAD_REQUEST", {
          message: result.error.issues[0].message,
        });
      }
    }),
  },

  advanced: {
    // Better Auth hands email sends to this handler. Next's after() runs them
    // once the response is sent, so the response time is the same whether or
    // not an email went out, and attackers can't time requests to learn
    // which addresses have accounts.
    backgroundTasks: { handler: after },
  },

  // Lets Server Actions that call auth.api.* set the session cookie.
  // Must stay the last plugin.
  plugins: [nextCookies()],

  // If your application runs on a port other than 3000, add the appropriate URL to trustedOrigins.
  // trustedOrigins: ["http://localhost:3001"],
});
