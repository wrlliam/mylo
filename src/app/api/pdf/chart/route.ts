import { renderToBuffer } from "@react-pdf/renderer";
import { and, eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { ChoreChartDocument } from "@/components/pdf/ChoreChartDocument";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { choresForChild } from "@/lib/db/child-chores";
import { child } from "@/lib/db/schema";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session || session.session.locked) return NextResponse.json({ ok: false, message: "Not signed in" }, { status: 401 });

  const kid = await db.query.child.findFirst({
    where: and(
      eq(child.id, request.nextUrl.searchParams.get("childId") ?? ""),
      eq(child.parentId, session.user.id),
      eq(child.isActive, true)
    ),
  });
  if (!kid) return NextResponse.json({ ok: false, message: "Child not found" }, { status: 404 });

  const pdf = await renderToBuffer(ChoreChartDocument({ name: kid.name, chores: await choresForChild(kid) }));
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      // Headers are ASCII only, names are not.
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(`${kid.name} chore chart.pdf`)}`,
    },
  });
}
