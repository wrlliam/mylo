import { eq, sql } from "drizzle-orm";
import { GraphQLError } from "graphql";
import { db } from "@/lib/db";
import { child, pointTransaction, teamGoal } from "@/lib/db/schema";
import { heldPoints, openTeamGoal } from "@/lib/db/team";
import { builder } from "../../builder";

builder.mutationFields((t) => ({
  /** Starts a team goal, or changes the one the family has. */
  saveTeamGoal: t.boolean({
    args: { title: t.arg.string({ required: true }), icon: t.arg.string(), target: t.arg.int({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const { familyId } = ctx.parent;
      const title = args.title.trim();
      if (!title) throw new GraphQLError("Give the goal a name");
      if (args.target < 1) throw new GraphQLError("A goal needs at least 1 point");
      const values = { title, icon: args.icon ?? null, target: args.target };

      await db.transaction(async (tx) => {
        const goal = await openTeamGoal(familyId, tx, true);
        if (!goal) return tx.insert(teamGoal).values({ parentId: familyId, ...values });
        if (args.target < goal.saved) throw new GraphQLError(`They already saved ${goal.saved}, so it cannot be less`);
        await tx.update(teamGoal).set(values).where(eq(teamGoal.id, goal.id));
      });
      return true;
    },
  }),

  /** Takes the goal off the kids' screens. If they had not reached it, everyone gets their points back. */
  endTeamGoal: t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const { familyId } = ctx.parent;
      await db.transaction(async (tx) => {
        const goal = await openTeamGoal(familyId, tx, true);
        if (goal?.id !== args.id) throw new GraphQLError("This goal has already ended");
        await tx.update(teamGoal).set({ endedAt: new Date() }).where(eq(teamGoal.id, goal.id));
        if (goal.saved >= goal.target) return;
        for (const { childId, points } of goal.shares) {
          await tx.insert(pointTransaction).values({
            childId,
            amount: points,
            reason: `Back from ${goal.title}`,
            referenceId: goal.id,
            referenceType: "team",
          });
          await tx.update(child).set({ pointBalance: sql`${child.pointBalance} + ${points}` }).where(eq(child.id, childId));
        }
      });
      return true;
    },
  }),

  addToTeamGoal: t.boolean({
    args: { id: t.arg.string({ required: true }), points: t.arg.int({ required: true }) },
    resolve: async (_root, { id, points }, ctx) => {
      if (!ctx.child) throw new GraphQLError("Not authenticated as child");
      const c = ctx.child.child;
      if (points < 1) throw new GraphQLError("Pick how many to add");
      await db.transaction(async (tx) => {
        const goal = await openTeamGoal(c.parentId, tx, true); // always locked before a child, so two transactions cannot wait for each other
        if (goal?.id !== id) throw new GraphQLError("This goal has already ended");
        if (points > goal.target - goal.saved) throw new GraphQLError("That is more than the goal still needs");
        const [me] = await tx.select({ balance: child.pointBalance }).from(child).where(eq(child.id, c.id)).for("update");
        if (points > me.balance - (await heldPoints(c.id, tx))) throw new GraphQLError("Not enough points yet");

        await tx.insert(pointTransaction).values({
          childId: c.id,
          amount: -points,
          reason: goal.title,
          referenceId: goal.id,
          referenceType: "team",
        });
        await tx.update(child).set({ pointBalance: sql`${child.pointBalance} - ${points}` }).where(eq(child.id, c.id));
      });
      return true;
    },
  }),
}));
