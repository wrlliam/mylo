import { builder } from "../builder";
import { db } from "@/lib/db";
import {
  child,
  chore,
  choreAssignment,
  choreCompletion,
  reward,
  rewardRedemption,
  pointTransaction,
  parentAccount,
} from "@/lib/db/schema";
import { and, eq, gte, inArray, desc } from "drizzle-orm";
import { ChildType } from "../types/child";
import { ChoreType, ChoreCompletionType } from "../types/chore";
import { RewardType, RewardRedemptionType } from "../types/reward";
import { PointTransactionType } from "../types/points";

builder.queryType({
  fields: (t) => ({
    // ─── Parent queries ────────────────────────────────────────────────────────

    children: t.field({
      type: [ChildType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new Error("Not authenticated");
        return db.query.child.findMany({
          where: and(eq(child.parentId, ctx.parent.user.id), eq(child.isActive, true)),
        });
      },
    }),

    child: t.field({
      type: ChildType,
      nullable: true,
      args: { id: t.arg.string({ required: true }) },
      resolve: async (_root, args, ctx) => {
        if (!ctx.parent) throw new Error("Not authenticated");
        const result = await db.query.child.findFirst({
          where: and(eq(child.id, args.id), eq(child.parentId, ctx.parent.user.id)),
        });
        return result ?? null;
      },
    }),

    chores: t.field({
      type: [ChoreType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new Error("Not authenticated");
        return db.query.chore.findMany({
          where: and(eq(chore.parentId, ctx.parent.user.id), eq(chore.isActive, true)),
        });
      },
    }),

    rewards: t.field({
      type: [RewardType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new Error("Not authenticated");
        return db.query.reward.findMany({
          where: and(eq(reward.parentId, ctx.parent.user.id), eq(reward.isActive, true)),
        });
      },
    }),

    pendingCompletions: t.field({
      type: [ChoreCompletionType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new Error("Not authenticated");
        // Get all children for this parent
        const parentChildren = await db.query.child.findMany({
          where: eq(child.parentId, ctx.parent.user.id),
        });
        if (parentChildren.length === 0) return [];
        const childIds = parentChildren.map((c) => c.id);
        const completions = await db.query.choreCompletion.findMany({
          where: eq(choreCompletion.status, "submitted"),
        });
        return completions.filter((c) => childIds.includes(c.childId));
      },
    }),

    pendingRedemptions: t.field({
      type: [RewardRedemptionType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new Error("Not authenticated");
        const parentChildren = await db.query.child.findMany({
          where: eq(child.parentId, ctx.parent.user.id),
        });
        if (parentChildren.length === 0) return [];
        const childIds = parentChildren.map((c) => c.id);
        const redemptions = await db.query.rewardRedemption.findMany({
          where: eq(rewardRedemption.status, "pending"),
        });
        return redemptions.filter((r) => childIds.includes(r.childId));
      },
    }),

    recentActivity: t.field({
      type: [ChoreCompletionType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new Error("Not authenticated");
        const parentChildren = await db.query.child.findMany({
          where: eq(child.parentId, ctx.parent.user.id),
        });
        if (parentChildren.length === 0) return [];
        const childIds = parentChildren.map((c) => c.id);
        const completions = await db.query.choreCompletion.findMany({
          where: and(
            inArray(choreCompletion.childId, childIds),
            eq(choreCompletion.status, "approved")
          ),
          orderBy: [desc(choreCompletion.reviewedAt)],
          limit: 8,
        });
        return completions;
      },
    }),

    weeklyStats: t.field({
      type: builder.objectRef<{
        weeklyPoints: number;
        weeklyChores: number;
        weeklyRedemptions: number;
        activeChildren: number;
      }>("WeeklyStats").implement({
        fields: (t) => ({
          weeklyPoints: t.int({ resolve: (s) => s.weeklyPoints }),
          weeklyChores: t.int({ resolve: (s) => s.weeklyChores }),
          weeklyRedemptions: t.int({ resolve: (s) => s.weeklyRedemptions }),
          activeChildren: t.int({ resolve: (s) => s.activeChildren }),
        }),
      }),
      resolve: async (_root, _args, ctx) => {

        if (!ctx.parent) throw new Error("Not authenticated");
        const parentChildren = await db.query.child.findMany({
          where: eq(child.parentId, ctx.parent.user.id),
        });
        const childIds = parentChildren.map((c) => c.id);
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

        if (childIds.length === 0) {
          return { weeklyPoints: 0, weeklyChores: 0, weeklyRedemptions: 0, activeChildren: 0 };
        }

        const [approvedThisWeek, redemptionsThisWeek] = await Promise.all([
          db.query.choreCompletion.findMany({
            where: and(
              inArray(choreCompletion.childId, childIds),
              eq(choreCompletion.status, "approved"),
              gte(choreCompletion.submittedAt, weekAgo)
            ),
          }),
          db.query.rewardRedemption.findMany({
            where: and(
              inArray(rewardRedemption.childId, childIds),
              gte(rewardRedemption.redeemedAt, weekAgo)
            ),
          }),
        ]);

        const weeklyPoints = approvedThisWeek.reduce((sum, c) => sum + (c.pointsAwarded ?? 0), 0);
        const weeklyChores = approvedThisWeek.length;
        const weeklyRedemptions = redemptionsThisWeek.length;
        const activeChildren = new Set(approvedThisWeek.map((c) => c.childId)).size;

        return { weeklyPoints, weeklyChores, weeklyRedemptions, activeChildren };
      },
    }),

    parentPinStatus: t.boolean({
      resolve: async (_root, _args, ctx) => {
        if (!ctx.parent) throw new Error("Not authenticated");
        const account = await db.query.parentAccount.findFirst({
          where: eq(parentAccount.id, ctx.parent.user.id),
        });
        return account?.pinEnabled ?? false;
      },
    }),

    // ─── Public queries ────────────────────────────────────────────────────────

    familyChildren: t.field({
      type: [ChildType],
      args: { parentId: t.arg.string({ required: true }) },
      resolve: async (_root, args) => {
        return db.query.child.findMany({
          where: and(eq(child.parentId, args.parentId), eq(child.isActive, true)),
        });
      },
    }),

    // ─── Child queries ─────────────────────────────────────────────────────────

    myProfile: t.field({
      type: ChildType,
      nullable: true,
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new Error("Not authenticated as child");
        return ctx.child.child;
      },
    }),

    availableChores: t.field({
      type: [ChoreType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new Error("Not authenticated as child");
        const c = ctx.child.child;
        const parentChores = await db.query.chore.findMany({
          where: and(
            eq(chore.parentId, c.parentId),
            eq(chore.isActive, true),
            eq(chore.isHidden, false)
          ),
        });

        const available: typeof parentChores = [];
        for (const ch of parentChores) {
          if (ch.assignmentType === "all") {
            available.push(ch);
          } else if (ch.assignmentType === "age_range") {
            const age = c.age ?? 0;
            if (
              (ch.minAge === null || age >= ch.minAge) &&
              (ch.maxAge === null || age <= ch.maxAge)
            ) {
              available.push(ch);
            }
          } else if (ch.assignmentType === "specific") {
            const assignment = await db.query.choreAssignment.findFirst({
              where: and(
                eq(choreAssignment.choreId, ch.id),
                eq(choreAssignment.childId, c.id)
              ),
            });
            if (assignment) available.push(ch);
          }
        }
        return available;
      },
    }),

    availableRewards: t.field({
      type: [RewardType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new Error("Not authenticated as child");
        return db.query.reward.findMany({
          where: and(
            eq(reward.parentId, ctx.child.child.parentId),
            eq(reward.isActive, true)
          ),
        });
      },
    }),

    myCompletions: t.field({
      type: [ChoreCompletionType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new Error("Not authenticated as child");
        return db.query.choreCompletion.findMany({
          where: eq(choreCompletion.childId, ctx.child.child.id),
        });
      },
    }),

    myPointHistory: t.field({
      type: [PointTransactionType],
      resolve: async (_root, _args, ctx) => {
        if (!ctx.child) throw new Error("Not authenticated as child");
        return db.query.pointTransaction.findMany({
          where: eq(pointTransaction.childId, ctx.child.child.id),
        });
      },
    }),
  }),
});
