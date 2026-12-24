import { env } from "@/env";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schemas from "./schema";

export const db = drizzle({
  // Notices are chatter like "already exists, skipping" on every start. Errors still throw.
  connection: { url: env.DATABASE_URL, onnotice: () => {} },
  schema: { ...schemas },
});
