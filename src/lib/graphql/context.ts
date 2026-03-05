import { db } from "@/lib/db";
import { child, childSession, session, user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { GraphQLContext } from "./builder";

const CHILD_SESSION_COOKIE = "mylo-child-session";
const BETTER_AUTH_COOKIE = "better-auth.session_token";

function getCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.split(";").find((c) => c.trim().startsWith(name + "="));
  return match ? decodeURIComponent(match.trim().slice(name.length + 1)) : null;
}

export async function createContext(req: Request): Promise<Omit<GraphQLContext, "_cookieStore">> {
  const cookieHeader = req.headers.get("cookie");

  // 1. Check Better-Auth parent session first.
  // Cookie format: "<token>.<hmac-signature>" — only the token (before the dot) is stored in the DB.
  const rawToken =
    getCookieValue(cookieHeader, `__Secure-${BETTER_AUTH_COOKIE}`) ??
    getCookieValue(cookieHeader, BETTER_AUTH_COOKIE);
  const sessionToken = rawToken?.split(".")[0] ?? null;
  if (sessionToken) {
    const [dbSession] = await db.select().from(session).where(eq(session.token, sessionToken)).limit(1);
    if (dbSession && dbSession.expiresAt > new Date()) {
      const [dbUser] = await db.select().from(user).where(eq(user.id, dbSession.userId)).limit(1);
      if (dbUser) {
        return { parent: { user: dbUser }, child: null, req };
      }
    }
  }

  // 2. Check child session (our own HTTP-only cookie).
  const childToken = getCookieValue(cookieHeader, CHILD_SESSION_COOKIE);
  if (childToken) {
    const [sess] = await db.select().from(childSession).where(eq(childSession.token, childToken)).limit(1);
    if (sess && sess.expiresAt > new Date()) {
      const [childRecord] = await db.select().from(child).where(eq(child.id, sess.childId)).limit(1);
      if (childRecord) {
        return { parent: null, child: { child: childRecord }, req };
      }
    }
  }

  return { parent: null, child: null, req };
}
