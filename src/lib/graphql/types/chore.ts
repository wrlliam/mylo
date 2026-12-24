import { builder } from "../builder";
import type { ChoreAssignmentSelect, ChoreCompletionSelect, ChoreSelect } from "@/lib/db/schema";
import type { ChoreState } from "@/lib/chores";

type ChoreShape = ChoreSelect & { state?: ChoreState; assignments?: ChoreAssignmentSelect[]; turn?: { id: string; name: string } | null };

export const ChoreType = builder.objectRef<ChoreShape>("Chore").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    parentId: t.exposeString("parentId"),
    title: t.exposeString("title"),
    description: t.string({ resolve: (c) => c.description ?? "" }),
    icon: t.string({ resolve: (c) => c.icon ?? "" }),
    // Only filled in for the child asking (availableChores).
    state: t.string({ nullable: true, resolve: (c) => c.state ?? null }),
    // Only filled in for the parent (chores).
    assignedChildIds: t.stringList({ resolve: (c) => (c.assignments ?? []).map((a) => a.childId) }),
    pointValue: t.exposeInt("pointValue"),
    requiresPhoto: t.exposeBoolean("requiresPhoto"),
    autoComplete: t.exposeBoolean("autoComplete"),
    assignmentType: t.string({ resolve: (c) => c.assignmentType }),
    minAge: t.int({ resolve: (c) => c.minAge ?? 0 }),
    maxAge: t.int({ resolve: (c) => c.maxAge ?? 0 }),
    isActive: t.exposeBoolean("isActive"),
    isHidden: t.exposeBoolean("isHidden"),
    recurringType: t.string({ resolve: (c) => c.recurringType }),
    recurringDayOfWeek: t.int({ resolve: (c) => c.recurringDayOfWeek ?? 0 }),
    recurringDayOfMonth: t.int({ resolve: (c) => c.recurringDayOfMonth ?? 0 }),
    days: t.intList({ resolve: (c) => c.days ?? [] }),
    rotation: t.string({ nullable: true, resolve: (c) => c.rotation }),
    // Only filled in for lists of chores, not for a chore that was just saved.
    turn: t.string({ nullable: true, resolve: (c) => c.turn?.name ?? null }),
    turnChildId: t.string({ nullable: true, resolve: (c) => c.turn?.id ?? null }),
    partOfDay: t.string({ nullable: true, resolve: (c) => c.partOfDay }),
    timerMinutes: t.int({ resolve: (c) => c.timerMinutes ?? 0 }),
    createdAt: t.string({ resolve: (c) => c.createdAt.toISOString() }),
  }),
});

export const ChoreCompletionType = builder.objectRef<ChoreCompletionSelect & { chore?: ChoreSelect }>("ChoreCompletion").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    choreId: t.exposeString("choreId"),
    childId: t.exposeString("childId"),
    status: t.string({ resolve: (c) => c.status }),
    choreTitle: t.string({ resolve: (c) => c.chore?.title ?? "" }),
    chorePoints: t.int({ resolve: (c) => c.chore?.pointValue ?? 0 }),
    photoUrl: t.string({ resolve: (c) => c.photoUrl ?? "" }),
    pointsAwarded: t.int({ resolve: (c) => c.pointsAwarded ?? 0 }),
    submittedAt: t.string({ resolve: (c) => c.submittedAt.toISOString() }),
    reviewedAt: t.string({ resolve: (c) => c.reviewedAt?.toISOString() ?? "" }),
  }),
});
