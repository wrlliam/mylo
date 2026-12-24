import { CHILD_SESSION_COOKIE, getChildFromSessionToken } from "@/lib/auth/child";
import { auth } from "@/lib/auth/server";
import { familyOf } from "@/lib/family";
import type { GraphQLContext } from "./builder";

function getCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.split(";").find((c) => c.trim().startsWith(name + "="));
  return match ? decodeURIComponent(match.trim().slice(name.length + 1)) : null;
}

/** A shared tablet can hold both a parent and a child session, so both are resolved. */
export async function createContext(req: Request): Promise<Omit<GraphQLContext, "_cookieStore">> {
  const cookieHeader = req.headers.get("cookie");
  const childToken = getCookieValue(cookieHeader, CHILD_SESSION_COOKIE);
  const [session, child] = await Promise.all([
    auth.api.getSession({ headers: req.headers }),
    childToken ? getChildFromSessionToken(childToken) : null,
  ]);
  const parent = session && !session.session.locked ? { user: session.user, familyId: await familyOf(session.user.id) } : null;
  return { session, parent, child: child && { child }, req };
}
