import { and, eq, inArray, sql } from "drizzle-orm";
import { GraphQLError } from "graphql";
import { db } from "@/lib/db";
import { bonus, child, pointTransaction } from "@/lib/db/schema";
import { BONUSES } from "@/lib/starters";
import { builder } from "../../builder";

const MAX_POINTS = 100_000;

function checked(text: string, points: number) {
  const title = text.trim();
  if (!title || title.length > 80) throw new GraphQLError("Say what it is for, in 80 letters or fewer");
  if (points < 1 || points > MAX_POINTS) throw new GraphQLError(`Points go from 1 to ${MAX_POINTS}`);
  return title;
}

builder.mutationFields((t) => ({
  /** Gives points to one or more children, or takes them when the amount is below zero. */
  adjustPoints: t.boolean({
    args: {
      childIds: t.arg.stringList({ required: true }),
      amount: t.arg.int({ required: true }),
      reason: t.arg.string({ required: true }),
    },
    resolve: async (_root, { amount, ...args }, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const reason = checked(args.reason, Math.abs(amount));
      const childIds = [...new Set(args.childIds)];
      const kids = await db.query.child.findMany({
        where: and(inArray(child.id, childIds), eq(child.parentId, ctx.parent.familyId), eq(child.isActive, true)),
      });
      if (!kids.length || kids.length !== childIds.length) throw new GraphQLError("Child not found");
      await db.transaction(async (tx) => {
        await tx.insert(pointTransaction).values(childIds.map((childId) => ({ childId, amount, reason, referenceType: "manual" as const })));
        await tx.update(child).set({ pointBalance: sql`${child.pointBalance} + ${amount}` }).where(inArray(child.id, childIds));
      });
      return true;
    },
  }),

  /** Puts something on the family's bonus list, or changes it when there is an id. */
  saveBonus: t.boolean({
    args: {
      id: t.arg.string(),
      title: t.arg.string({ required: true }),
      icon: t.arg.string(),
      points: t.arg.int({ required: true }),
    },
    resolve: async (_root, { id, icon, points, ...args }, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const parentId = ctx.parent.familyId;
      const values = { title: checked(args.title, points), icon: icon || null, points };
      if (!id) {
        await db.insert(bonus).values({ parentId, ...values });
        return true;
      }
      const updated = await db.update(bonus).set(values).where(and(eq(bonus.id, id), eq(bonus.parentId, parentId))).returning({ id: bonus.id });
      if (!updated.length) throw new GraphQLError("This is no longer on your list");
      return true;
    },
  }),

  deleteBonus: t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, { id }, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      await db.delete(bonus).where(and(eq(bonus.id, id), eq(bonus.parentId, ctx.parent.familyId)));
      return true;
    },
  }),

  /** The ready-made list, for a family that has nothing on it yet. */
  addStarterBonuses: t.boolean({
    resolve: async (_root, _args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const parentId = ctx.parent.familyId;
      if (await db.$count(bonus, eq(bonus.parentId, parentId))) return true;
      await db.insert(bonus).values(BONUSES.map((b) => ({ parentId, ...b })));
      return true;
    },
  }),
}));
