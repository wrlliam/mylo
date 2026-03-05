import { builder } from "../builder";
import type { ChoreSelect, ChoreCompletionSelect } from "@/lib/db/schema";

export const ChoreType = builder.objectRef<ChoreSelect>("Chore").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    parentId: t.exposeString("parentId"),
    title: t.exposeString("title"),
    description: t.string({ resolve: (c) => c.description ?? "" }),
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
    createdAt: t.string({ resolve: (c) => c.createdAt.toISOString() }),
  }),
});

export const ChoreCompletionType = builder.objectRef<ChoreCompletionSelect>("ChoreCompletion").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    choreId: t.exposeString("choreId"),
    childId: t.exposeString("childId"),
    status: t.string({ resolve: (c) => c.status }),
    photoUrl: t.string({ resolve: (c) => c.photoUrl ?? "" }),
    pointsAwarded: t.int({ resolve: (c) => c.pointsAwarded ?? 0 }),
    submittedAt: t.string({ resolve: (c) => c.submittedAt.toISOString() }),
    reviewedAt: t.string({ resolve: (c) => c.reviewedAt?.toISOString() ?? "" }),
  }),
});
