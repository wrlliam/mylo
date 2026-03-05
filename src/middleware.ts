import { betterFetch } from "@better-fetch/fetch";
import type { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { CHILD_SESSION_COOKIE } from "@/lib/auth/child";

type Session = typeof auth.$Infer.Session;

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // ─── Child routes ───────────────────────────────────────────────────────────
  if (pathname.startsWith("/child")) {
    const childToken = request.cookies.get(CHILD_SESSION_COOKIE)?.value;
    if (!childToken) {
      return NextResponse.redirect(new URL("/family", request.url));
    }

    // Validate child session by calling our GraphQL API
    // We do a lightweight DB check via internal fetch to keep it simple
    const validateUrl = new URL("/api/auth/validate-child-session", request.nextUrl.origin);
    const res = await fetch(validateUrl.toString(), {
      headers: {
        cookie: `${CHILD_SESSION_COOKIE}=${childToken}`,
      },
    }).catch(() => null);

    if (!res || !res.ok) {
      const response = NextResponse.redirect(new URL("/family", request.url));
      response.cookies.delete(CHILD_SESSION_COOKIE);
      return response;
    }

    return NextResponse.next();
  }

  // ─── Parent app routes ──────────────────────────────────────────────────────
  if (pathname.startsWith("/app")) {
    const { data: session } = await betterFetch<Session>(
      "/api/auth/get-session",
      {
        baseURL: request.nextUrl.origin,
        headers: {
          cookie: request.headers.get("cookie") || "",
        },
      }
    );

    if (!session) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/child/:path*"],
};
