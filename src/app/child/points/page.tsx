"use client";

import { useQuery } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import { motion } from "motion/react";
import { Star, TrendingUp, TrendingDown, Zap } from "lucide-react";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const POINT_HISTORY_QUERY = `
  query {
    myPointHistory {
      id
      amount
      reason
      referenceType
      createdAt
    }
    myProfile {
      pointBalance
    }
  }
`;

function SkeletonRow() {
  return (
    <div
      className="flex items-center justify-between p-4 rounded-xl animate-pulse"
      style={{ background: "rgba(255,255,255,0.04)" }}
    >
      <div className="space-y-2">
        <div className="h-3 w-36 rounded" style={{ background: "rgba(255,255,255,0.08)" }} />
        <div className="h-2.5 w-20 rounded" style={{ background: "rgba(255,255,255,0.05)" }} />
      </div>
      <div className="h-5 w-12 rounded" style={{ background: "rgba(255,255,255,0.08)" }} />
    </div>
  );
}

const REF_TYPE_LABELS: Record<string, string> = {
  chore: "Chore",
  reward: "Reward",
  manual: "Manual",
};

export default function ChildPointsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["myPointHistory"],
    queryFn: () =>
      gqlFetch<{
        myPointHistory: Array<{
          id: string;
          amount: number;
          reason: string;
          referenceType: string;
          createdAt: string;
        }>;
        myProfile: { pointBalance: number } | null;
      }>(POINT_HISTORY_QUERY),
  });

  const history = data?.myPointHistory ?? [];
  const balance = data?.myProfile?.pointBalance ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-white">Points</h1>
        <p className="text-sm text-white/35 mt-1">{history.length} transaction{history.length !== 1 ? "s" : ""}</p>
      </motion.div>

      {/* Balance card */}
      <motion.div
        className="rounded-2xl p-5 flex items-center gap-4"
        style={{
          background: "linear-gradient(135deg, rgba(124,58,237,0.18) 0%, rgba(219,39,119,0.12) 100%)",
          border: "1px solid rgba(139,92,246,0.2)",
        }}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease, delay: 0.05 }}
      >
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: "rgba(234,179,8,0.18)", border: "1px solid rgba(234,179,8,0.25)" }}
        >
          <Star className="w-5 h-5 fill-current text-amber-400" />
        </div>
        <div>
          <p className="text-xs text-white/40 font-medium tracking-widest uppercase">Balance</p>
          <p className="text-3xl font-bold text-white tabular-nums">{balance}</p>
        </div>
      </motion.div>

      {/* Transactions */}
      {isLoading ? (
        <div className="space-y-2.5">
          {[0, 1, 2, 3].map((i) => <SkeletonRow key={i} />)}
        </div>
      ) : history.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-14"
        >
          <Zap className="w-8 h-8 text-white/15 mx-auto mb-3" />
          <p className="text-white/30 text-sm">No transactions yet — complete a chore!</p>
        </motion.div>
      ) : (
        <motion.div
          className="space-y-2.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {history.map((tx, i) => (
            <motion.div
              key={tx.id}
              className="flex items-center justify-between p-4 rounded-xl"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease, delay: i * 0.04 }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    background: tx.amount >= 0 ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.12)",
                  }}
                >
                  {tx.amount >= 0
                    ? <TrendingUp className="w-4 h-4 text-emerald-400" />
                    : <TrendingDown className="w-4 h-4 text-red-400" />
                  }
                </div>
                <div>
                  <p className="text-sm font-medium text-white/85">
                    {tx.reason || REF_TYPE_LABELS[tx.referenceType] || tx.referenceType}
                  </p>
                  <p className="text-xs text-white/30 mt-0.5">
                    {new Date(tx.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
              <span
                className="text-base font-bold tabular-nums"
                style={{ color: tx.amount >= 0 ? "rgba(52,211,153,0.9)" : "rgba(248,113,113,0.9)" }}
              >
                {tx.amount >= 0 ? "+" : ""}{tx.amount}
              </span>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
