import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { childSession } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { CHILD_SESSION_COOKIE } from "@/lib/auth/child";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(CHILD_SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const sess = await db.query.childSession.findFirst({
    where: eq(childSession.token, token),
  });

  if (!sess || sess.expiresAt < new Date()) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  return NextResponse.json({ ok: true });
}
