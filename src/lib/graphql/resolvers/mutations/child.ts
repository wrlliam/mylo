import { GraphQLError } from "graphql";
import { builder } from "../../builder";
import { db } from "@/lib/db";
import {
  child,
  choreCompletion,
  reward,
  rewardRedemption,
  pointTransaction,
} from "@/lib/db/schema";
import { and, count, eq, gte, ne, sql, sum } from "drizzle-orm";
import { choresForChild } from "@/lib/db/child-chores";
import { FACE_SEEDS, FACE_STYLES } from "@/lib/faces";
import { isFamilyPhotoUrl } from "@/lib/photos";
import { lookSchema, resolveScreen } from "@/lib/screen-schema";
import { ChildType } from "../../types/child";
import { ChoreCompletionType } from "../../types/chore";
import { RewardRedemptionType } from "../../types/reward";

builder.mutationFields((t) => ({
  /** The child's own page. `look` is a JSON string. */
  updateMyLook: t.field({
    type: ChildType,
    args: { look: t.arg.string(), iconSeed: t.arg.string(), iconStyle: t.arg.string() },
    resolve: async (_root, args, ctx) => {
      if (!ctx.child) throw new GraphQLError("Not authenticated as child");
      const c = ctx.child.child;
      if (!resolveScreen(c.screen, c.age).kidLook) throw new GraphQLError("A grown-up has to turn this on first");

      const updates: Partial<typeof child.$inferInsert> = {};
      if (args.look) {
        const look = lookSchema.safeParse(JSON.parse(args.look));
        if (!look.success) throw new GraphQLError(look.error.issues[0].message);
        updates.look = look.data;
      }
      if (args.iconSeed && args.iconStyle) {
        if (!FACE_SEEDS.includes(args.iconSeed) || !FACE_STYLES.some((s) => s.value === args.iconStyle)) {
          throw new GraphQLError("Pick one of the faces");
        }
        updates.iconSeed = args.iconSeed;
        updates.iconStyle = args.iconStyle;
      }
      if (Object.keys(updates).length === 0) return c;
      const [updated] = await db.update(child).set(updates).where(eq(child.id, c.id)).returning();
      return updated;
    },
  }),

  submitChoreCompletion: t.field({
    type: ChoreCompletionType,
    args: {
      choreId: t.arg.string({ required: true }),
      photoUrl: t.arg.string(),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.child) throw new GraphQLError("Not authenticated as child");
      const c = ctx.child.child;

      if (args.photoUrl && !isFamilyPhotoUrl(c.parentId, args.photoUrl)) throw new GraphQLError("Invalid photo");

      return db.transaction(async (tx) => {
        // Locking the child makes a double tap wait its turn, then fail the state check.
        await tx.select({ id: child.id }).from(child).where(eq(child.id, c.id)).for("update");
        const choreRecord = (await choresForChild(c, tx)).find((ch) => ch.id === args.choreId);
        if (!choreRecord) throw new GraphQLError("Chore not found");
        if (choreRecord.state === "waiting" || choreRecord.state === "done") {
          throw new GraphQLError("You already did this one");
        }
        if (choreRecord.requiresPhoto && !args.photoUrl) throw new GraphQLError("This one needs a photo");

        const auto = choreRecord.autoComplete;
        const [completion] = await tx
          .insert(choreCompletion)
          .values({
            choreId: args.choreId,
            childId: c.id,
            status: auto ? "approved" : "submitted",
            photoUrl: args.photoUrl ?? null,
            pointsAwarded: auto ? choreRecord.pointValue : null,
            reviewedAt: auto ? new Date() : null,
          })
          .returning();

        if (auto) {
          await tx.insert(pointTransaction).values({
            childId: c.id,
            amount: choreRecord.pointValue,
            reason: choreRecord.title,
            referenceId: completion.id,
            referenceType: "chore",
          });
          await tx
            .update(child)
            .set({ pointBalance: sql`${child.pointBalance} + ${choreRecord.pointValue}` })
            .where(eq(child.id, c.id));
        }
        return completion;
      });
    },
  }),

  requestRewardRedemption: t.field({
    type: RewardRedemptionType,
    args: { rewardId: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.child) throw new GraphQLError("Not authenticated as child");
      const c = ctx.child.child;

      const rewardRecord = await db.query.reward.findFirst({
        where: and(
          eq(reward.id, args.rewardId),
          eq(reward.parentId, c.parentId),
          eq(reward.isActive, true)
        ),
      });
      if (!rewardRecord) throw new GraphQLError("Reward not found");

      // Points promised to other requests a parent has not answered yet are not spendable.
      const [{ held }] = await db
        .select({ held: sum(rewardRedemption.pointsSpent) })
        .from(rewardRedemption)
        .where(and(eq(rewardRedemption.childId, c.id), eq(rewardRedemption.status, "pending")));
      if (c.pointBalance - Number(held ?? 0) < rewardRecord.pointCost) {
        throw new GraphQLError("Not enough points yet");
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
              ne(rewardRedemption.status, "rejected"),
              ...(isPerChild ? [eq(rewardRedemption.childId, c.id)] : []),
              gte(rewardRedemption.redeemedAt, cutoff)
            )
          );

        const used = existing[0]?.cnt ?? 0;
        if (used >= limitCount) {
          const period = isWeekly ? "week" : "month";
          const scope = isPerChild ? "per child" : "total";
          throw new GraphQLError(`Redemption limit reached: max ${limitCount} ${scope} per ${period}`);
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
