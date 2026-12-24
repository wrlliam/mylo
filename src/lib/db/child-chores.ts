import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { child, chore, choreCompletion, type ChildSelect, type ChoreAssignmentSelect, type ChoreSelect } from "@/lib/db/schema";
import { choreState, isOnDay, isPaused, offsetFor, turnStart, whoseTurn, type ChoreState } from "@/lib/chores";

type Client = Pick<typeof db, "query">;

const isFor = (ch: ChoreSelect & { assignments: ChoreAssignmentSelect[] }, c: ChildSelect) => {
  const age = c.age ?? 0;
  if (ch.assignmentType === "specific") return ch.assignments.some((a) => a.childId === c.id);
  if (ch.assignmentType === "age_range") return age >= (ch.minAge ?? 0) && age <= (ch.maxAge ?? Infinity);
  return true;
};

/** Children in the order they take turns. One who is on a break is skipped. */
const sharing = (children: ChildSelect[], now: Date) => children.filter((c) => !isPaused(c.pausedUntil, now));

/** Every chore of the family with the children it is for, and whose turn it is if they take turns. */
export async function familyChores(familyId: string, client: Client = db, now = new Date()) {
  const [chores, children] = await Promise.all([
    client.query.chore.findMany({
      where: and(eq(chore.parentId, familyId), eq(chore.isActive, true)),
      orderBy: chore.createdAt,
      with: { assignments: true },
    }),
    client.query.child.findMany({
      where: and(eq(child.parentId, familyId), eq(child.isActive, true)),
      orderBy: [asc(child.createdAt), asc(child.id)],
    }),
  ]);
  return chores.map((ch) => {
    const kids = children.filter((c) => isFor(ch, c));
    return { ...ch, kids, turn: whoseTurn(ch, sharing(kids, now), now) };
  });
}

/** Moves the turns of a chore along, so this child has it now. */
export async function giveTurn(familyId: string, choreId: string, childId: string) {
  const now = new Date();
  const ch = (await familyChores(familyId, db, now)).find((c) => c.id === choreId);
  const kids = sharing(ch?.kids ?? [], now);
  const index = kids.findIndex((c) => c.id === childId);
  if (!ch?.rotation || index < 0) return;
  await db.update(chore).set({ rotationOffset: offsetFor(ch, index, kids.length, now) }).where(eq(chore.id, choreId));
}

type FamilyChore = Awaited<ReturnType<typeof familyChores>>[number];

/** Is this chore on that child's list on that day? */
export const isDue = (ch: FamilyChore, childId: string, day: Date) => {
  if (ch.isHidden || !ch.kids.some((c) => c.id === childId) || !isOnDay(ch, day)) return false;
  const turn = whoseTurn(ch, sharing(ch.kids, day), day);
  return !turn || turn.id === childId;
};

/** What a child has to do today, with where they stand on each, and what is a brother's or sister's turn. */
export async function choresForChild(
  c: ChildSelect,
  client: Client = db,
  now = new Date()
): Promise<{ mine: (FamilyChore & { state: ChoreState })[]; theirs: FamilyChore[] }> {
  if (isPaused(c.pausedUntil, now)) return { mine: [], theirs: [] };
  const [chores, attempts] = await Promise.all([
    familyChores(c.parentId, client, now),
    client.query.choreCompletion.findMany({ where: eq(choreCompletion.childId, c.id) }),
  ]);
  const today = turnStart("daily", now)!;

  return {
    mine: chores
      .filter((ch) => isDue(ch, c.id, now))
      .map((ch) => {
        const mine = attempts.filter((a) => a.choreId === ch.id);
        // Nobody checks a trusted chore, so do not ask for a photo either.
        const requiresPhoto = ch.requiresPhoto && !ch.autoComplete;
        return { ...ch, requiresPhoto, state: choreState(ch.recurringType, mine, now), attempts: mine };
      })
      // A finished one-off stays up for the rest of the day, then leaves the list.
      .filter((ch) => ch.recurringType !== "none" || ch.state !== "done" || ch.attempts.some((a) => (a.reviewedAt ?? a.submittedAt) >= today)),
    theirs: chores.filter((ch) => ch.turn && ch.turn.id !== c.id && !ch.isHidden && isOnDay(ch, now) && ch.kids.some((k) => k.id === c.id)),
  };
}
