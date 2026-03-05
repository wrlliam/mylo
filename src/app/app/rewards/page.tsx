"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import RewardCard from "@/components/app/RewardCard";
import { useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import { Plus, X, Gift } from "lucide-react";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const REWARDS_QUERY = `
  query {
    rewards {
      id title description pointCost isActive icon redemptionLimitType redemptionLimitCount
    }
  }
`;

function DarkInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full h-9 px-3 rounded-lg text-sm text-white placeholder:text-white/20 outline-none transition-all"
      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)" }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = "rgba(139,92,246,0.5)";
        e.currentTarget.style.boxShadow = "0 0 0 3px rgba(139,92,246,0.08)";
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";
        e.currentTarget.style.boxShadow = "none";
        props.onBlur?.(e);
      }}
    />
  );
}

function DarkSelect({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-9 px-3 pr-8 rounded-lg text-sm text-white outline-none appearance-none cursor-pointer"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.09)",
          WebkitAppearance: "none",
        }}
        onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(139,92,246,0.5)"; }}
        onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)"; }}
      >
        {children}
      </select>
      <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2 4l4 4 4-4" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-[11px] text-white/30 font-medium tracking-widest uppercase block mb-1.5">
      {children}
    </label>
  );
}

type Reward = {
  id: string;
  title: string;
  description: string;
  pointCost: number;
  isActive: boolean;
  icon: string;
  redemptionLimitType: string | null;
  redemptionLimitCount: number | null;
};

export default function RewardsPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pointCost, setPointCost] = useState(50);
  const [icon, setIcon] = useState("");
  const [limitType, setLimitType] = useState("");
  const [limitCount, setLimitCount] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["rewards"],
    queryFn: () => gqlFetch<{ rewards: Reward[] }>(REWARDS_QUERY),
  });

  const resetForm = () => {
    setTitle(""); setDescription(""); setPointCost(50); setIcon("");
    setLimitType(""); setLimitCount(1);
  };

  const createMutation = useMutation({
    mutationFn: () =>
      gqlFetch(
        `mutation CreateReward($input: CreateRewardInput!) { createReward(input: $input) { id } }`,
        {
          input: {
            title,
            description: description || undefined,
            pointCost,
            icon: icon || undefined,
            redemptionLimitType: limitType || undefined,
            redemptionLimitCount: limitType ? limitCount : undefined,
          },
        }
      ),
    onSuccess: () => {
      toast.success("Reward created");
      queryClient.invalidateQueries({ queryKey: ["rewards"] });
      setShowForm(false);
      resetForm();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      gqlFetch(`mutation DeleteReward($id: String!) { deleteReward(id: $id) }`, { id }),
    onSuccess: () => {
      toast.success("Reward removed");
      queryClient.invalidateQueries({ queryKey: ["rewards"] });
    },
  });

  const rewards = data?.rewards ?? [];

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Rewards</h1>
          <p className="text-sm text-white/35 mt-1">
            {isLoading ? "…" : `${rewards.length} reward${rewards.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <motion.button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-white"
          style={{ background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)" }}
          whileTap={{ scale: 0.97 }}
        >
          <Plus className="w-4 h-4" />
          Add Reward
        </motion.button>
      </motion.div>

      {/* Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            className="rounded-xl border p-5 space-y-4"
            style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.08)" }}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white/90">New Reward</h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-white/25 hover:text-white/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <FieldLabel>Title</FieldLabel>
              <DarkInput
                placeholder="E.g. Extra screen time"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <FieldLabel>Description (optional)</FieldLabel>
              <DarkInput
                placeholder="Any extra details…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <FieldLabel>Point Cost</FieldLabel>
                <DarkInput
                  type="number"
                  value={pointCost}
                  onChange={(e) => setPointCost(parseInt(e.target.value) || 1)}
                  min={1}
                />
              </div>
              <div className="w-28">
                <FieldLabel>Icon (emoji)</FieldLabel>
                <DarkInput
                  placeholder="🎮"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                />
              </div>
            </div>

            {/* Redemption limit */}
            <div
              className="rounded-lg p-4 space-y-3"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <p className="text-xs text-white/40 font-medium">Redemption Limit (optional)</p>
              <div className="flex gap-3">
                <div className="flex-1">
                  <FieldLabel>Limit Type</FieldLabel>
                  <DarkSelect value={limitType} onChange={setLimitType}>
                    <option value="">No limit</option>
                    <option value="per_child_week">Per child / week</option>
                    <option value="per_child_month">Per child / month</option>
                    <option value="all_week">All children / week</option>
                    <option value="all_month">All children / month</option>
                  </DarkSelect>
                </div>
                {limitType && (
                  <div className="w-28">
                    <FieldLabel>Max count</FieldLabel>
                    <DarkInput
                      type="number"
                      value={limitCount}
                      onChange={(e) => setLimitCount(parseInt(e.target.value) || 1)}
                      min={1}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 h-9 rounded-lg text-sm text-white/50 hover:text-white/80 transition-colors"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
              >
                Cancel
              </button>
              <motion.button
                onClick={() => createMutation.mutate()}
                disabled={!title || createMutation.isPending}
                className="flex-1 h-9 rounded-lg text-sm font-medium text-white disabled:opacity-35 disabled:cursor-not-allowed"
                style={{ background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)" }}
                whileTap={{ scale: 0.98 }}
              >
                {createMutation.isPending ? "Creating…" : "Create Reward"}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-xl animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
          ))}
        </div>
      ) : rewards.length === 0 && !showForm ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
          <Gift className="w-8 h-8 text-white/15 mx-auto mb-3" />
          <p className="text-white/25 text-sm">No rewards yet — add one to motivate your kids!</p>
        </motion.div>
      ) : (
        <motion.div
          className="space-y-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {rewards.map((reward, i) => (
            <motion.div
              key={reward.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease, delay: i * 0.05 }}
            >
              <RewardCard reward={reward} onDelete={() => deleteMutation.mutate(reward.id)} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
