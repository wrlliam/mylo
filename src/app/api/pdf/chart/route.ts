import { renderToBuffer } from "@react-pdf/renderer";
import { and, eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { ChoreChartDocument } from "@/components/pdf/ChoreChartDocument";
import { DAYS, weekStart } from "@/lib/chores";
import { db } from "@/lib/db";
import { choresForChild, familyChores, isDue } from "@/lib/db/child-chores";
import { child } from "@/lib/db/schema";
import { createContext } from "@/lib/graphql/context";

export async function GET(request: NextRequest) {
  const { parent } = await createContext(request);
  if (!parent) return NextResponse.json({ ok: false, message: "Not signed in" }, { status: 401 });

  const kid = await db.query.child.findFirst({
    where: and(
      eq(child.id, request.nextUrl.searchParams.get("childId") ?? ""),
      eq(child.parentId, parent.familyId),
      eq(child.isActive, true)
    ),
  });
  if (!kid) return NextResponse.json({ ok: false, message: "Child not found" }, { status: 404 });

  const monday = weekStart();
  const week = DAYS.map((_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i));
  const { mine: today } = await choresForChild({ ...kid, pausedUntil: null }); // no longer has the one-offs that are done
  const chores = (await familyChores(kid.parentId))
    .map((ch) => ({ ...ch, on: week.map((day) => isDue(ch, kid.id, day)) }))
    .filter((ch) => ch.on.includes(true) && (ch.recurringType !== "none" || today.some((t) => t.id === ch.id)));
  // With turns, the chart is only right for this week.
  const date = chores.some((ch) => ch.rotation) ? monday.toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : undefined;

  const pdf = await renderToBuffer(ChoreChartDocument({ name: kid.name, chores, date }));
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Cache-Control": "private, no-store",
      // Headers are ASCII only, names are not.
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(`${kid.name} chore chart.pdf`)}`,
    },
  });
}
