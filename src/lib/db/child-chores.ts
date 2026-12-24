import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { chore, choreAssignment, choreCompletion, type ChildSelect, type ChoreSelect } from "@/lib/db/schema";
import { choreState, turnStart, type ChoreState } from "@/lib/chores";

type Client = Pick<typeof db, "query">;

/** Every visible chore that applies to this child, with where they stand on it right now. */
export async function choresForChild(
  c: ChildSelect,
  client: Client = db
): Promise<(ChoreSelect & { state: ChoreState })[]> {
  const [chores, assignments, attempts] = await Promise.all([
    client.query.chore.findMany({
      where: and(eq(chore.parentId, c.parentId), eq(chore.isActive, true), eq(chore.isHidden, false)),
      orderBy: chore.createdAt,
    }),
    client.query.choreAssignment.findMany({ where: eq(choreAssignment.childId, c.id) }),
    client.query.choreCompletion.findMany({ where: eq(choreCompletion.childId, c.id) }),
  ]);
  const assigned = new Set(assignments.map((a) => a.choreId));
  const age = c.age ?? 0;
  const today = turnStart("daily")!;

  return chores
    .filter((ch) => {
      if (ch.assignmentType === "specific") return assigned.has(ch.id);
      if (ch.assignmentType === "age_range") return age >= (ch.minAge ?? 0) && age <= (ch.maxAge ?? Infinity);
      return true;
    })
    .map((ch) => {
      const mine = attempts.filter((a) => a.choreId === ch.id);
      return { ...ch, state: choreState(ch.recurringType, mine), mine };
    })
    // A finished one-off stays up for the rest of the day, then leaves the list.
    .filter((ch) => ch.recurringType !== "none" || ch.state !== "done" || ch.mine.some((a) => (a.reviewedAt ?? a.submittedAt) >= today));
}
