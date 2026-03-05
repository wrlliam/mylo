import { db } from "@/lib/db";
import { childSession } from "@/lib/db/schema";
import bcrypt from "bcryptjs";

export const CHILD_SESSION_COOKIE = "mylo-child-session";
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const SALT_ROUNDS = 10;

export async function createChildSession(childId: string): Promise<string> {
  const token = crypto.randomUUID() + "-" + crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await db.insert(childSession).values({
    token,
    childId,
    expiresAt,
  });

  return token;
}

export async function getChildFromSessionToken(token: string) {
  const sess = await db.query.childSession.findFirst({
    where: (s, { eq }) => eq(s.token, token),
    with: { child: true },
  });

  if (!sess || sess.expiresAt < new Date()) return null;
  return sess.child;
}

export async function hashPin(pin: string): Promise<string> {
  return bcrypt.hash(pin, SALT_ROUNDS);
}

export async function verifyPin(pin: string, hash: string): Promise<boolean> {
  return bcrypt.compare(pin, hash);
}
