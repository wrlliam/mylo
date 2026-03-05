"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import { toast } from "sonner";
import { motion } from "motion/react";
import { Star, CheckCircle, XCircle, Gift } from "lucide-react";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const REDEMPTIONS_QUERY = `
  query {
    pendingRedemptions {
      id
      rewardId
      childId
      status
      pointsSpent
      redeemedAt
    }
    children {
      id
      name
      iconSeed
    }
    rewards {
      id
      title
      icon
    }
  }
`;

export default function RedemptionsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["pendingRedemptions"],
    queryFn: () =>
      gqlFetch<{
        pendingRedemptions: Array<{
          id: string;
          rewardId: string;
          childId: string;
          status: string;
          pointsSpent: number;
          redeemedAt: string;
        }>;
        children: Array<{ id: string; name: string; iconSeed: string }>;
        rewards: Array<{ id: string; title: string; icon: string }>;
      }>(REDEMPTIONS_QUERY),
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) =>
      gqlFetch(
        `mutation ReviewRedemption($id: String!, $approved: Boolean!) {
          reviewRewardRedemption(id: $id, approved: $approved) { id status }
        }`,
        { id, approved }
      ),
    onSuccess: (_, vars) => {
      toast.success(vars.approved ? "Approved — points deducted." : "Rejected.");
      queryClient.invalidateQueries({ queryKey: ["pendingRedemptions"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const redemptions = data?.pendingRedemptions ?? [];
  const childMap = Object.fromEntries((data?.children ?? []).map((c) => [c.id, c]));
  const rewardMap = Object.fromEntries((data?.rewards ?? []).map((r) => [r.id, r]));

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-white">Redemptions</h1>
        <p className="text-sm text-white/35 mt-1">
          {isLoading ? "…" : `${redemptions.length} pending approval`}
        </p>
      </motion.div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-20 rounded-xl animate-pulse"
              style={{ background: "rgba(255,255,255,0.04)" }}
            />
          ))}
        </div>
      ) : redemptions.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-14">
          <Gift className="w-8 h-8 text-white/15 mx-auto mb-3" />
          <p className="text-white/25 text-sm">No pending redemptions</p>
        </motion.div>
      ) : (
        <motion.div
          className="space-y-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {redemptions.map((r, i) => {
            const childData = childMap[r.childId];
            const rewardData = rewardMap[r.rewardId];
            const isPending = reviewMutation.isPending && reviewMutation.variables?.id === r.id;

            return (
              <motion.div
                key={r.id}
                className="flex items-center gap-4 p-4 rounded-xl"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease, delay: i * 0.05 }}
              >
                {/* Child avatar */}
                {childData && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/api/avatar?seed=${childData.iconSeed}&size=44`}
                    alt={childData.name}
                    className="w-11 h-11 rounded-full shrink-0 ring-1 ring-white/10"
                  />
                )}

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white/90">
                    {rewardData?.icon ? `${rewardData.icon} ` : ""}{rewardData?.title ?? "Unknown reward"}
                  </p>
                  <p className="text-xs text-white/40 mt-0.5">
                    {childData?.name ?? "Unknown"}
                    <span className="mx-1.5 text-white/20">·</span>
                    <span className="inline-flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-current text-amber-400/60" />
                      <span className="text-amber-400/60">{r.pointsSpent} pts</span>
                    </span>
                    <span className="mx-1.5 text-white/20">·</span>
                    {new Date(r.redeemedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <motion.button
                    onClick={() => reviewMutation.mutate({ id: r.id, approved: false })}
                    disabled={isPending}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white/50 hover:text-red-400 disabled:opacity-40 transition-colors"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                    whileTap={{ scale: 0.96 }}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </motion.button>
                  <motion.button
                    onClick={() => reviewMutation.mutate({ id: r.id, approved: true })}
                    disabled={isPending}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white disabled:opacity-40"
                    style={{ background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)" }}
                    whileTap={{ scale: 0.96 }}
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Approve
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
