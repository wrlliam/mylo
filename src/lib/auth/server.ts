import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/lib/db";
import { account, session, user, verification } from "../db/schema";
import { sendForgottenPasswordEmail } from "../email";
import { bearer } from "better-auth/plugins";
import { env } from "@/env";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  plugins: [bearer()],
  emailAndPassword: {
    enabled: true,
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
