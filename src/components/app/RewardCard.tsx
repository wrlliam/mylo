"use client";

import { Trash2, Star } from "lucide-react";

const LIMIT_LABELS: Record<string, string> = {
  per_child_week: "/child/wk",
  per_child_month: "/child/mo",
  all_week: "total/wk",
  all_month: "total/mo",
};

interface Reward {
  id: string;
  title: string;
  description: string | null;
  pointCost: number;
  icon: string | null;
  isActive: boolean;
  redemptionLimitType?: string | null;
  redemptionLimitCount?: number | null;
}

export default function RewardCard({
  reward,
  onDelete,
}: {
  reward: Reward;
  onDelete: () => void;
}) {
  return (
    <div
      className="rounded-xl border flex items-center gap-4 p-4"
      style={{
        background: "rgba(255,255,255,0.03)",
        borderColor: "rgba(255,255,255,0.07)",
      }}
    >
      {/* Icon badge */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-lg"
        style={{ background: "rgba(234,179,8,0.12)", border: "1px solid rgba(234,179,8,0.18)" }}
      >
        {reward.icon ? reward.icon : <Star className="w-4 h-4 text-amber-400/70" />}
      </div>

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
            <span
              className="text-[10px] px-1.5 py-0.5 rounded font-medium"
              style={{ background: "rgba(124,58,237,0.15)", color: "rgba(167,139,250,0.7)" }}
            >
              Max {reward.redemptionLimitCount} {LIMIT_LABELS[reward.redemptionLimitType] ?? reward.redemptionLimitType}
            </span>
          )}
        </div>
      </div>

      <button
        onClick={onDelete}
        className="shrink-0 p-1.5 rounded-lg text-white/20 hover:text-red-400/70 transition-colors"
        style={{ background: "rgba(255,255,255,0.04)" }}
        title="Delete reward"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
