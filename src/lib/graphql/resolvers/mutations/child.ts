import { builder } from "../../builder";
import { db } from "@/lib/db";
import {
  child,
  chore,
  choreAssignment,
  choreCompletion,
  reward,
  rewardRedemption,
  pointTransaction,
} from "@/lib/db/schema";
import { and, eq, gte, count } from "drizzle-orm";
import { ChoreCompletionType } from "../../types/chore";
import { RewardRedemptionType } from "../../types/reward";

builder.mutationFields((t) => ({
  submitChoreCompletion: t.field({
    type: ChoreCompletionType,
    args: {
      choreId: t.arg.string({ required: true }),
      photoUrl: t.arg.string(),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.child) throw new Error("Not authenticated as child");
      const c = ctx.child.child;

      const choreRecord = await db.query.chore.findFirst({
        where: and(eq(chore.id, args.choreId), eq(chore.isActive, true)),
      });
      if (!choreRecord) throw new Error("Chore not found");

      if (choreRecord.autoComplete) {
        // Auto-approve: insert approved completion + award points in one transaction
        let completion: typeof choreCompletion.$inferSelect;
        await db.transaction(async (tx) => {
          const [inserted] = await tx
            .insert(choreCompletion)
            .values({
              choreId: args.choreId,
              childId: c.id,
              status: "approved",
              photoUrl: args.photoUrl ?? null,
              pointsAwarded: choreRecord.pointValue,
              reviewedAt: new Date(),
            })
            .returning();
          completion = inserted;

          await tx.insert(pointTransaction).values({
            childId: c.id,
            amount: choreRecord.pointValue,
            reason: `Completed: ${choreRecord.title}`,
            referenceId: inserted.id,
            referenceType: "chore",
          });

          await tx
            .update(child)
            .set({ pointBalance: c.pointBalance + choreRecord.pointValue })
            .where(eq(child.id, c.id));
        });
        return completion!;
      } else {
        // Submit for review
        const [inserted] = await db
          .insert(choreCompletion)
          .values({
            choreId: args.choreId,
            childId: c.id,
            status: "submitted",
            photoUrl: args.photoUrl ?? null,
          })
          .returning();
        return inserted;
      }
    },
  }),

  requestRewardRedemption: t.field({
    type: RewardRedemptionType,
    args: { rewardId: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.child) throw new Error("Not authenticated as child");
      const c = ctx.child.child;

      const rewardRecord = await db.query.reward.findFirst({
        where: and(eq(reward.id, args.rewardId), eq(reward.isActive, true)),
      });
      if (!rewardRecord) throw new Error("Reward not found");

      // Refresh child balance
      const freshChild = await db.query.child.findFirst({
        where: eq(child.id, c.id),
      });
      if (!freshChild || freshChild.pointBalance < rewardRecord.pointCost) {
        throw new Error("Insufficient points");
      }

      // Enforce redemption limits
      if (rewardRecord.redemptionLimitType && rewardRecord.redemptionLimitCount) {
        const limitType = rewardRecord.redemptionLimitType;
        const limitCount = rewardRecord.redemptionLimitCount;
        const isWeekly = limitType.endsWith("week");
        const cutoff = new Date(Date.now() - (isWeekly ? 7 : 30) * 24 * 60 * 60 * 1000);
        const isPerChild = limitType.startsWith("per_child");

        const existing = await db
          .select({ cnt: count() })
          .from(rewardRedemption)
          .where(
            and(
              eq(rewardRedemption.rewardId, args.rewardId),
              ...(isPerChild ? [eq(rewardRedemption.childId, c.id)] : []),
              gte(rewardRedemption.redeemedAt, cutoff)
            )
          );

        const used = existing[0]?.cnt ?? 0;
        if (used >= limitCount) {
          const period = isWeekly ? "week" : "month";
          const scope = isPerChild ? "per child" : "total";
          throw new Error(`Redemption limit reached: max ${limitCount} ${scope} per ${period}`);
        }
      }

      const [inserted] = await db
        .insert(rewardRedemption)
        .values({
          rewardId: args.rewardId,
          childId: c.id,
          status: "pending",
          pointsSpent: rewardRecord.pointCost,
        })
        .returning();

      return inserted;
    },
  }),
}));
