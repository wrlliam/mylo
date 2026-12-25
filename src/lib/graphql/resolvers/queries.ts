import { GraphQLError } from "graphql";
import { builder } from "../builder";
import { env } from "@/env";
import { db } from "@/lib/db";
import {
  bonus,
  child,
  choreCompletion,
  reward,
  rewardRedemption,
  pointTransaction,
  parentAccount,
} from "@/lib/db/schema";
import { and, desc, eq, gte, inArray, lt } from "drizzle-orm";
import { choresForChild, familyChores } from "@/lib/db/child-chores";
import { childStats } from "@/lib/db/stats";
import { openTeamGoal } from "@/lib/db/team";
import { grownUps } from "@/lib/family";
import { BonusType } from "../types/bonus";
import { ChildType, FaceType } from "../types/child";
import { ChoreType, ChoreCompletionType } from "../types/chore";
import { ParentType } from "../types/parent";
import { RewardType, RewardRedemptionType } from "../types/reward";
import { PointTransactionType } from "../types/points";
import { StatsType, TeamGoalType } from "../types/team";

const HISTORY_LIMIT = 100;

const activeChildIds = (parentId: string) =>
  db
    .select({ id: child.id })
    .from(child)
    .where(and(eq(child.parentId, parentId), eq(child.isActive, true)));

builder.queryType({
  fields: (t) => ({
    // ─── Parent queries ────────────────────────────────────────────────────────

    children: t.field({
      type: [ChildType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        return db.query.child.findMany({
          where: and(eq(child.parentId, ctx.parent.familyId), eq(child.isActive, true)),
          orderBy: child.createdAt,
        });
      },
    }),

    child: t.field({
      type: ChildType,
      nullable: true,
      args: { id: t.arg.string({ required: true }) },
      resolve: async (_root, args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        const result = await db.query.child.findFirst({
          where: and(eq(child.id, args.id), eq(child.parentId, ctx.parent.familyId)),
        });
        return result ?? null;
      },
    }),

    chores: t.field({
      type: [ChoreType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        return familyChores(ctx.parent.familyId);
      },
    }),

    rewards: t.field({
      type: [RewardType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        return db.query.reward.findMany({
          where: and(eq(reward.parentId, ctx.parent.familyId), eq(reward.isActive, true)),
          orderBy: reward.pointCost,
        });
      },
    }),

    bonuses: t.field({
      type: [BonusType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        return db.query.bonus.findMany({ where: eq(bonus.parentId, ctx.parent.familyId), orderBy: [bonus.points, bonus.title] });
      },
    }),

    pendingCompletions: t.field({
      type: [ChoreCompletionType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        return db.query.choreCompletion.findMany({
          where: and(
            inArray(choreCompletion.childId, activeChildIds(ctx.parent.familyId)),
            eq(choreCompletion.status, "submitted")
          ),
          with: { chore: true },
          orderBy: choreCompletion.submittedAt,
        });
      },
    }),

    pendingRedemptions: t.field({
      type: [RewardRedemptionType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        return db.query.rewardRedemption.findMany({
          where: and(
            inArray(rewardRedemption.childId, activeChildIds(ctx.parent.familyId)),
            eq(rewardRedemption.status, "pending")
          ),
          with: { reward: true },
          orderBy: rewardRedemption.redeemedAt,
        });
      },
    }),

    /** Everything the family handed in between two ISO dates, whatever its status. */
    familyCompletions: t.field({
      type: [ChoreCompletionType],
      args: { from: t.arg.string({ required: true }), to: t.arg.string({ required: true }) },
      resolve: async (_root, args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        const [from, to] = [new Date(args.from), new Date(args.to)];
        if (isNaN(+from) || isNaN(+to)) throw new GraphQLError("Invalid date range");
        return db.query.choreCompletion.findMany({
          where: and(
            inArray(choreCompletion.childId, activeChildIds(ctx.parent.familyId)),
            gte(choreCompletion.submittedAt, from),
            lt(choreCompletion.submittedAt, to)
          ),
          with: { chore: true },
          orderBy: desc(choreCompletion.submittedAt),
        });
      },
    }),

    /** What one child sees on their chore list right now. */
    choresFor: t.field({
      type: [ChoreType],
      args: { childId: t.arg.string({ required: true }) },
      resolve: async (_root, args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        const c = await db.query.child.findFirst({
          where: and(eq(child.id, args.childId), eq(child.parentId, ctx.parent.familyId)),
        });
        if (!c) throw new GraphQLError("Child not found");
        return (await choresForChild(c)).mine;
      },
    }),

    pointHistory: t.field({
      type: [PointTransactionType],
      args: { childId: t.arg.string({ required: true }) },
      resolve: async (_root, args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        return db.query.pointTransaction.findMany({
          where: and(
            eq(pointTransaction.childId, args.childId),
            inArray(pointTransaction.childId, activeChildIds(ctx.parent.familyId))
          ),
          orderBy: desc(pointTransaction.createdAt),
          limit: HISTORY_LIMIT,
        });
      },
    }),

    statsFor: t.field({
      type: StatsType,
      args: { childId: t.arg.string({ required: true }) },
      resolve: async (_root, args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        const c = await db.query.child.findFirst({
          where: and(eq(child.id, args.childId), eq(child.parentId, ctx.parent.familyId)),
        });
        if (!c) throw new GraphQLError("Child not found");
        return childStats(c.id);
      },
    }),

    teamGoal: t.field({
      type: TeamGoalType,
      nullable: true,
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        return openTeamGoal(ctx.parent.familyId);
      },
    }),

    /** For the family link. The grown-up with this id started the family. */
    familyId: t.string({
      resolve: (_root, _args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        return ctx.parent.familyId;
      },
    }),

    grownUps: t.field({
      type: [ParentType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        return grownUps(ctx.parent.familyId);
      },
    }),

    parentPinStatus: t.boolean({
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new GraphQLError("Not authenticated");
        const account = await db.query.parentAccount.findFirst({
          where: eq(parentAccount.id, ctx.parent.user.id),
        });
        return account?.pinEnabled ?? false;
      },
    }),

    /** Shows the box for ideas. It has nowhere to send them without a webhook. */
    alphaMode: t.boolean({
      resolve: () => env.ALPHA_MODE && !!env.DISCORD_WEBHOOK_URL,
    }),

    // ─── Public queries ────────────────────────────────────────────────────────

    familyChildren: t.field({
      type: [FaceType],
      args: { parentId: t.arg.string({ required: true }) },
      resolve: async (_root, args) => {
        return db.query.child.findMany({
          where: and(eq(child.parentId, args.parentId), eq(child.isActive, true)),
          orderBy: child.createdAt,
        });
      },
    }),

    // ─── Child queries ─────────────────────────────────────────────────────────

    myProfile: t.field({
      type: ChildType,
      nullable: true,
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new GraphQLError("Not authenticated as child");
        return ctx.child.child;
      },
    }),

    availableChores: t.field({
      type: [ChoreType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new GraphQLError("Not authenticated as child");
        return (await choresForChild(ctx.child.child)).mine;
      },
    }),

    /** Chores this child shares, that a brother or sister has today. */
    otherTurns: t.field({
      type: [ChoreType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new GraphQLError("Not authenticated as child");
        return (await choresForChild(ctx.child.child)).theirs;
      },
    }),

    myStats: t.field({
      type: StatsType,
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new GraphQLError("Not authenticated as child");
        return childStats(ctx.child.child.id);
      },
    }),

    myTeamGoal: t.field({
      type: TeamGoalType,
      nullable: true,
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new GraphQLError("Not authenticated as child");
        return openTeamGoal(ctx.child.child.parentId);
      },
    }),

    availableRewards: t.field({
      type: [RewardType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new GraphQLError("Not authenticated as child");
        const [rewards, pending] = await Promise.all([
          db.query.reward.findMany({
            where: and(eq(reward.parentId, ctx.child.child.parentId), eq(reward.isActive, true)),
            orderBy: reward.pointCost,
          }),
          db.query.rewardRedemption.findMany({
            where: and(eq(rewardRedemption.childId, ctx.child.child.id), eq(rewardRedemption.status, "pending")),
          }),
        ]);
        return rewards.map((r) => ({ ...r, pending: pending.some((p) => p.rewardId === r.id) }));
      },
    }),

    myCompletions: t.field({
      type: [ChoreCompletionType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new GraphQLError("Not authenticated as child");
        return db.query.choreCompletion.findMany({
          where: eq(choreCompletion.childId, ctx.child.child.id),
        });
      },
    }),

    myPointHistory: t.field({
      type: [PointTransactionType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new GraphQLError("Not authenticated as child");
        return db.query.pointTransaction.findMany({
          where: eq(pointTransaction.childId, ctx.child.child.id),
          orderBy: desc(pointTransaction.createdAt),
          limit: HISTORY_LIMIT,
        });
      },
    }),
  }),
});
