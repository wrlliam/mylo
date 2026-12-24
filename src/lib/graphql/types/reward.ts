import { builder } from "../builder";
import type { RewardSelect, RewardRedemptionSelect } from "@/lib/db/schema";

export const RewardType = builder.objectRef<RewardSelect & { pending?: boolean }>("Reward").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    parentId: t.exposeString("parentId"),
    title: t.exposeString("title"),
    description: t.string({ resolve: (r) => r.description ?? "" }),
    pointCost: t.exposeInt("pointCost"),
    // True while the child asking is waiting for an answer on it (availableRewards).
    pending: t.boolean({ resolve: (r) => r.pending ?? false }),
    isActive: t.exposeBoolean("isActive"),
    icon: t.string({ resolve: (r) => r.icon ?? "" }),
    redemptionLimitType: t.string({ nullable: true, resolve: (r) => r.redemptionLimitType ?? null }),
    redemptionLimitCount: t.int({ nullable: true, resolve: (r) => r.redemptionLimitCount ?? null }),
    createdAt: t.string({ resolve: (r) => r.createdAt.toISOString() }),
  }),
});

export const RewardRedemptionType = builder.objectRef<RewardRedemptionSelect & { reward?: RewardSelect }>("RewardRedemption").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    rewardId: t.exposeString("rewardId"),
    childId: t.exposeString("childId"),
    status: t.string({ resolve: (r) => r.status }),
    rewardTitle: t.string({ resolve: (r) => r.reward?.title ?? "" }),
    pointsSpent: t.exposeInt("pointsSpent"),
    redeemedAt: t.string({ resolve: (r) => r.redeemedAt.toISOString() }),
    reviewedAt: t.string({ resolve: (r) => r.reviewedAt?.toISOString() ?? "" }),
  }),
});
