import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";
import { CHILD_SESSION_COOKIE, getChildFromSessionToken } from "@/lib/auth/child";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/child")) {
    const token = request.cookies.get(CHILD_SESSION_COOKIE)?.value;
    if (token && (await getChildFromSessionToken(token))) return NextResponse.next();

    const response = NextResponse.redirect(new URL("/family", request.url));
    response.cookies.delete(CHILD_SESSION_COOKIE);
    return response;
  }

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return NextResponse.redirect(new URL("/login", request.url));
  if (session.session.locked) return NextResponse.redirect(new URL("/family", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/child/:path*"],
};
