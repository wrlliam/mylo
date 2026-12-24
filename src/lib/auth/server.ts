import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/lib/db";
import { account, session, user, verification } from "../db/schema";
import { sendForgottenPasswordEmail } from "../email";
import { env } from "@/env";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  // Nothing here uses these, and a child on a locked tablet could: they list or end the parent's other sign-ins, or change the account.
  disabledPaths: [
    "/list-sessions", "/revoke-session", "/revoke-sessions", "/revoke-other-sessions", "/update-session",
    "/update-user", "/change-password", "/verify-password", "/change-email", "/delete-user", "/delete-user/callback",
    "/list-accounts", "/link-social", "/unlink-account", "/get-access-token", "/refresh-token", "/account-info",
  ],
  session: {
    // `input: false` keeps the browser from unlocking itself, only verifyParentPin does.
    additionalFields: { locked: { type: "boolean", required: false, defaultValue: false, input: false } },
  },
  databaseHooks: {
    user: {
      create: {
        // Every new account comes through here, so its creation date is also the date they agreed.
        before: async (_user, ctx) => {
          if (ctx?.body?.agreedToTerms !== true) {
            throw new APIError("BAD_REQUEST", { message: "Agree to the terms of service first" });
          }
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      sendForgottenPasswordEmail(user.email, user.name, url);
    },
  },
  socialProviders: {
    ...(env.MICROSOFT_CLIENT_ID
      ? {
          microsoft: {
            clientId: env.MICROSOFT_CLIENT_ID,
            clientSecret: env.MICROSOFT_CLIENT_SECRET!,
            tenantId: "common",
          },
        }
      : {}),
    ...(env.GOOGLE_CLIENT_ID
      ? {
          google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET!,
          },
        }
      : {}),
    ...(env.APPLE_CLIENT_ID
      ? {
          apple: {
            clientId: env.APPLE_CLIENT_ID,
            clientSecret: env.APPLE_CLIENT_SECRET!,
          },
        }
      : {}),
  },
});
