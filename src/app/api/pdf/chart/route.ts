import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { child, chore, session, user } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { renderToBuffer } from "@react-pdf/renderer";
import ChoreChartDocument from "@/components/pdf/ChoreChartDocument";
import { generateAvatarDataUri } from "@/lib/dicebear";
import React from "react";

export const runtime = "nodejs";

function getWeekLabel(weekOffset = 0): string {
  const now = new Date();
  const start = new Date(now);
  start.setDate(start.getDate() - start.getDay() + weekOffset * 7);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return `${start.toLocaleDateString()} – ${end.toLocaleDateString()}`;
}

async function getParentFromCookie(cookieHeader: string | null): Promise<string | null> {
  if (!cookieHeader) return null;
  const match = cookieHeader.split(";").find((c) => c.trim().startsWith("better-auth.session_token="));
  if (!match) return null;
  const token = decodeURIComponent(match.trim().slice("better-auth.session_token=".length));

  const sess = await db.query.session.findFirst({
    where: eq(session.token, token),
  });
  if (!sess || sess.expiresAt < new Date()) return null;
  return sess.userId;
}

export async function GET(request: NextRequest) {
  const parentUserId = await getParentFromCookie(request.headers.get("cookie"));
  if (!parentUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const childId = request.nextUrl.searchParams.get("childId");
  const weekOffset = parseInt(request.nextUrl.searchParams.get("weekOffset") ?? "0", 10);
  const weekLabel = getWeekLabel(weekOffset);

  // Get chores for this parent
  const parentChores = await db.query.chore.findMany({
    where: and(eq(chore.parentId, parentUserId), eq(chore.isActive, true)),
  });

  if (childId) {
    // Single child chart
    const childRecord = await db.query.child.findFirst({
      where: and(eq(child.id, childId), eq(child.parentId, parentUserId)),
    });
    if (!childRecord) {
      return NextResponse.json({ error: "Child not found" }, { status: 404 });
    }

    const avatarDataUri = generateAvatarDataUri(childRecord.iconSeed, 56);
    const buffer = await renderToBuffer(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      React.createElement(ChoreChartDocument, {
        childName: childRecord.name,
        avatarDataUri,
        weekLabel,
        chores: parentChores,
      }) as any
    );

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${childRecord.name}-chore-chart.pdf"`,
      },
    });
  } else {
    // All children (just use first child's data or generic)
    const buffer = await renderToBuffer(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      React.createElement(ChoreChartDocument, {
        childName: "Family",
        weekLabel,
        chores: parentChores,
      }) as any
    );

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="family-chore-chart.pdf"`,
      },
    });
  }
}
