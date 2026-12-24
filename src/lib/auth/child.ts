import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { childSession } from "@/lib/db/schema";

export const CHILD_SESSION_COOKIE = "mylo-child-session";
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// Only the hash is stored, so a copy of the database does not let anyone in.
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createChildSession(childId: string): Promise<string> {
  const token = crypto.randomUUID() + "-" + crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await db.insert(childSession).values({
    token: hash(token),
    childId,
    expiresAt,
  });

  return token;
}

export async function getChildFromSessionToken(token: string) {
  const sess = await db.query.childSession.findFirst({
    where: (s, { eq }) => eq(s.token, hash(token)),
    with: { child: true },
  });

  if (!sess || sess.expiresAt < new Date() || !sess.child.isActive) return null;
  return sess.child;
}

export const endChildSession = (token: string) => db.delete(childSession).where(eq(childSession.token, hash(token)));
