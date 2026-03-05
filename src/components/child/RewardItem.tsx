"use client";

import { motion } from "motion/react";
import { Star, Lock } from "lucide-react";

interface Reward {
  id: string;
  title: string;
  description: string;
  pointCost: number;
  icon: string;
  redemptionLimitType?: string | null;
  redemptionLimitCount?: number | null;
}

interface RewardItemProps {
  reward: Reward;
  currentBalance: number;
  onRedeem: (rewardId: string) => void;
  pending?: boolean;
}

const LIMIT_LABELS: Record<string, string> = {
  per_child_week: "/ child / week",
  per_child_month: "/ child / month",
  all_week: "total / week",
  all_month: "total / month",
};

export default function RewardItem({ reward, currentBalance, onRedeem, pending }: RewardItemProps) {
  const canAfford = currentBalance >= reward.pointCost;

  return (
    <motion.div
      className="flex items-center gap-4 p-4 rounded-xl"
      style={{
        background: canAfford ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
        border: `1px solid ${canAfford ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.05)"}`,
        opacity: canAfford ? 1 : 0.6,
      }}
      whileHover={canAfford ? { scale: 1.01 } : {}}
      transition={{ duration: 0.15 }}
    >
      {/* Icon */}
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-xl"
        style={{ background: "rgba(234,179,8,0.12)", border: "1px solid rgba(234,179,8,0.18)" }}
      >
        {reward.icon ? reward.icon : <Star className="w-5 h-5 text-amber-400/70" />}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white/90">{reward.title}</p>
        {reward.description && (
          <p className="text-xs text-white/35 mt-0.5">{reward.description}</p>
        )}
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <span className="inline-flex items-center gap-1 text-xs text-amber-400/70">
            <Star className="w-3 h-3 fill-current" />
            {reward.pointCost} pts
          </span>
          {reward.redemptionLimitType && reward.redemptionLimitCount && (
            <span className="text-xs text-white/25">
              Max {reward.redemptionLimitCount} {LIMIT_LABELS[reward.redemptionLimitType] ?? reward.redemptionLimitType}
            </span>
          )}
        </div>
      </div>

      {/* Action */}
      <motion.button
        onClick={() => canAfford && !pending && onRedeem(reward.id)}
        disabled={!canAfford || pending}
        className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        style={{
          background: canAfford ? "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)" : "rgba(255,255,255,0.06)",
          color: canAfford ? "white" : "rgba(255,255,255,0.4)",
        }}
        whileTap={canAfford ? { scale: 0.96 } : {}}
      >
        {!canAfford && <Lock className="w-3 h-3" />}
        {pending ? "…" : canAfford ? "Redeem" : "Not enough"}
      </motion.button>
    </motion.div>
  );
}
