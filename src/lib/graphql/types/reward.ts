import { builder } from "../builder";
import type { RewardSelect, RewardRedemptionSelect } from "@/lib/db/schema";

export const RewardType = builder.objectRef<RewardSelect>("Reward").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    parentId: t.exposeString("parentId"),
    title: t.exposeString("title"),
    description: t.string({ resolve: (r) => r.description ?? "" }),
    pointCost: t.exposeInt("pointCost"),
    isActive: t.exposeBoolean("isActive"),
    icon: t.string({ resolve: (r) => r.icon ?? "" }),
    redemptionLimitType: t.string({ nullable: true, resolve: (r) => r.redemptionLimitType ?? null }),
    redemptionLimitCount: t.int({ nullable: true, resolve: (r) => r.redemptionLimitCount ?? null }),
    createdAt: t.string({ resolve: (r) => r.createdAt.toISOString() }),
  }),
});

export const RewardRedemptionType = builder.objectRef<RewardRedemptionSelect>("RewardRedemption").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    rewardId: t.exposeString("rewardId"),
    childId: t.exposeString("childId"),
    status: t.string({ resolve: (r) => r.status }),
    pointsSpent: t.exposeInt("pointsSpent"),
    redeemedAt: t.string({ resolve: (r) => r.redeemedAt.toISOString() }),
    reviewedAt: t.string({ resolve: (r) => r.reviewedAt?.toISOString() ?? "" }),
  }),
});
