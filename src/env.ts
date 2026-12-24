import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    BETTER_AUTH_SECRET: z.string().min(1),
    BETTER_AUTH_URL: z.url(),
    DATABASE_URL: z.string().min(1),
    UPLOAD_DIR: z.string().default("./uploads"),
    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z.string().default("Mylo <mylo-noreply@jptr.cloud>"),
    MICROSOFT_CLIENT_ID: z.string().optional(),
    MICROSOFT_CLIENT_SECRET: z.string().optional(),
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    APPLE_CLIENT_ID: z.string().optional(),
    APPLE_CLIENT_SECRET: z.string().optional(),
    CONTACT_EMAIL: z.string().optional(),
    ALPHA_MODE: z.stringbool().default(false),
    DISCORD_WEBHOOK_URL: z.url().optional(),
  },
  experimental__runtimeEnv: {},
  // Compose passes unset optional variables as empty strings.
  emptyStringAsUndefined: true,
});
