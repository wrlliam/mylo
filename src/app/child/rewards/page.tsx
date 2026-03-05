"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import RewardItem from "@/components/child/RewardItem";
import { toast } from "sonner";
import { motion } from "motion/react";
import { Gift } from "lucide-react";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const REWARDS_QUERY = `
  query {
    availableRewards {
      id
      title
      description
      pointCost
      icon
      redemptionLimitType
      redemptionLimitCount
    }
    myProfile {
      pointBalance
    }
  }
`;

export default function ChildRewardsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["availableRewards"],
    queryFn: () =>
      gqlFetch<{
        availableRewards: Array<{
          id: string;
          title: string;
          description: string;
          pointCost: number;
          icon: string;
          redemptionLimitType: string | null;
          redemptionLimitCount: number | null;
        }>;
        myProfile: { pointBalance: number } | null;
      }>(REWARDS_QUERY),
  });

  const redeemMutation = useMutation({
    mutationFn: (rewardId: string) =>
      gqlFetch(
        `mutation Redeem($rewardId: String!) {
          requestRewardRedemption(rewardId: $rewardId) { id status }
        }`,
        { rewardId }
      ),
    onSuccess: () => {
      toast.success("Redemption requested!");
      queryClient.invalidateQueries({ queryKey: ["availableRewards"] });
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const rewards = data?.availableRewards ?? [];
  const balance = data?.myProfile?.pointBalance ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Rewards</h1>
          <p className="text-sm text-white/35 mt-1">
            {isLoading ? "…" : `${rewards.length} available`}
          </p>
        </div>
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold"
          style={{ background: "rgba(234,179,8,0.15)", color: "rgba(250,204,21,0.9)" }}
        >
          ⭐ {balance} pts
        </span>
      </motion.div>

      {isLoading ? (
        <div className="space-y-2.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-[72px] rounded-xl animate-pulse"
              style={{ background: "rgba(255,255,255,0.04)" }}
            />
          ))}
        </div>
      ) : rewards.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-14"
        >
          <Gift className="w-8 h-8 text-white/15 mx-auto mb-3" />
          <p className="text-white/30 text-sm">No rewards yet — ask your parent to add some!</p>
        </motion.div>
      ) : (
        <motion.div
          className="space-y-2.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {rewards.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease, delay: i * 0.05 }}
            >
              <RewardItem
                reward={r}
                currentBalance={balance}
                onRedeem={(id) => redeemMutation.mutate(id)}
                pending={redeemMutation.isPending}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
