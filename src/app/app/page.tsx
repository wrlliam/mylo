"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import { authClient } from "@/lib/auth/client";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  Users, CheckSquare, Gift, ArrowRight, Star,
  CheckCircle, XCircle, Camera, Trophy, Zap,
  TrendingUp, ListChecks, ShoppingBag, Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useMemo } from "react";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const DASHBOARD_QUERY = `
  query {
    children { id name pointBalance iconSeed age }
    chores { id title pointValue }
    rewards { id title icon }
    pendingCompletions { id choreId childId photoUrl submittedAt }
    pendingRedemptions { id rewardId childId pointsSpent redeemedAt }
    recentActivity { id choreId childId pointsAwarded reviewedAt }
    weeklyStats { weeklyPoints weeklyChores weeklyRedemptions activeChildren }
  }
`;

function greeting(name: string) {
  const h = new Date().getHours();
  const period = h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
  return `Good ${period}, ${name.split(" ")[0]}`;
}

function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  color,
  delay,
}: {
  label: string;
  value: string | number | null;
  sub?: string;
  icon: React.ElementType;
  color: { bg: string; icon: string; border: string };
  delay: number;
}) {
  return (
    <motion.div
      className="rounded-xl border p-4 flex flex-col gap-3"
      style={{ background: color.bg, borderColor: color.border }}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease, delay }}
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center"
        style={{ background: "rgba(0,0,0,0.2)" }}
      >
        <Icon className="w-4 h-4" style={{ color: color.icon }} />
      </div>
      <div>
        <p className="text-2xl font-semibold text-white tabular-nums leading-none">
          {value === null ? (
            <span className="inline-block w-10 h-6 rounded animate-pulse bg-white/10" />
          ) : value}
        </p>
        <p className="text-xs text-white/40 mt-1">{label}</p>
        {sub && <p className="text-[10px] text-white/25 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

export default function AppDashboard() {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () =>
      gqlFetch<{
        children: Array<{ id: string; name: string; pointBalance: number; iconSeed: string; age: number }>;
        chores: Array<{ id: string; title: string; pointValue: number }>;
        rewards: Array<{ id: string; title: string; icon: string }>;
        pendingCompletions: Array<{ id: string; choreId: string; childId: string; photoUrl: string; submittedAt: string }>;
        pendingRedemptions: Array<{ id: string; rewardId: string; childId: string; pointsSpent: number; redeemedAt: string }>;
        recentActivity: Array<{ id: string; choreId: string; childId: string; pointsAwarded: number; reviewedAt: string }>;
        weeklyStats: { weeklyPoints: number; weeklyChores: number; weeklyRedemptions: number; activeChildren: number };
      }>(DASHBOARD_QUERY),
  });

  const reviewChoreMutation = useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) =>
      gqlFetch(
        `mutation ReviewCompletion($id: String!, $approved: Boolean!) {
          reviewChoreCompletion(id: $id, approved: $approved) { id status }
        }`,
        { id, approved }
      ),
    onSuccess: (_, vars) => {
      toast.success(vars.approved ? "Approved!" : "Rejected.");
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const reviewRedemptionMutation = useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) =>
      gqlFetch(
        `mutation ReviewRedemption($id: String!, $approved: Boolean!) {
          reviewRewardRedemption(id: $id, approved: $approved) { id status }
        }`,
        { id, approved }
      ),
    onSuccess: (_, vars) => {
      toast.success(vars.approved ? "Approved — points deducted." : "Rejected.");
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const children = data?.children ?? [];
  const pendingCompletions = data?.pendingCompletions ?? [];
  const pendingRedemptions = data?.pendingRedemptions ?? [];
  const recentActivity = data?.recentActivity ?? [];
  const stats = data?.weeklyStats;
  const totalPending = pendingCompletions.length + pendingRedemptions.length;

  const choreMap = useMemo(() => Object.fromEntries((data?.chores ?? []).map((c) => [c.id, c])), [data?.chores]);
  const rewardMap = useMemo(() => Object.fromEntries((data?.rewards ?? []).map((r) => [r.id, r])), [data?.rewards]);
  const childMap = useMemo(() => Object.fromEntries(children.map((c) => [c.id, c])), [children]);
  const sortedChildren = useMemo(() => [...children].sort((a, b) => b.pointBalance - a.pointBalance), [children]);

  return (
    <div className="space-y-10 max-w-5xl">

      {/* ── Greeting ─────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          {session?.user?.name ? greeting(session.user.name) : "Dashboard"}
        </h1>
        <p className="text-sm text-white/35 mt-1">
          {isLoading
            ? "Loading…"
            : totalPending > 0
            ? `${totalPending} item${totalPending !== 1 ? "s" : ""} waiting for review`
            : "All caught up — nothing pending"}
        </p>
      </motion.div>

      {/* ── Weekly snapshot ──────────────────────────────────────────────── */}
      <div>
        <motion.p
          className="text-[11px] font-medium text-white/30 tracking-widest uppercase mb-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          This week
        </motion.p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            label="Points awarded"
            value={isLoading ? null : (stats?.weeklyPoints ?? 0)}
            icon={Star}
            color={{ bg: "rgba(234,179,8,0.08)", icon: "rgba(250,204,21,0.8)", border: "rgba(234,179,8,0.14)" }}
            delay={0.08}
          />
          <StatCard
            label="Chores done"
            value={isLoading ? null : (stats?.weeklyChores ?? 0)}
            icon={ListChecks}
            color={{ bg: "rgba(124,58,237,0.08)", icon: "rgba(167,139,250,0.8)", border: "rgba(124,58,237,0.14)" }}
            delay={0.13}
          />
          <StatCard
            label="Redemptions"
            value={isLoading ? null : (stats?.weeklyRedemptions ?? 0)}
            icon={ShoppingBag}
            color={{ bg: "rgba(236,72,153,0.08)", icon: "rgba(244,114,182,0.8)", border: "rgba(236,72,153,0.14)" }}
            delay={0.18}
          />
          <StatCard
            label="Active kids"
            value={isLoading ? null : (stats?.activeChildren ?? 0)}
            sub={children.length > 0 ? `of ${children.length} total` : undefined}
            icon={TrendingUp}
            color={{ bg: "rgba(16,185,129,0.08)", icon: "rgba(52,211,153,0.8)", border: "rgba(16,185,129,0.14)" }}
            delay={0.23}
          />
        </div>
      </div>

      {/* ── Quick links ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: "Children",
            count: isLoading ? null : children.length,
            icon: Users,
            href: "/app/children",
            active: false,
            dot: false,
          },
          {
            label: "Reviews",
            count: isLoading ? null : pendingCompletions.length,
            icon: CheckSquare,
            href: "/app/completions",
            active: pendingCompletions.length > 0,
            dot: pendingCompletions.length > 0,
          },
          {
            label: "Redemptions",
            count: isLoading ? null : pendingRedemptions.length,
            icon: Gift,
            href: "/app/redemptions",
            active: pendingRedemptions.length > 0,
            dot: pendingRedemptions.length > 0,
          },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease, delay: 0.28 + i * 0.06 }}
          >
            <Link href={item.href}>
              <div
                className="group relative rounded-xl border p-4 transition-all hover:border-white/[0.13] cursor-pointer"
                style={{
                  background: item.active ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
                  borderColor: item.active ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.06)",
                }}
              >
                {item.dot && (
                  <span
                    className="absolute top-3 right-3 w-2 h-2 rounded-full"
                    style={{ background: i === 1 ? "rgba(250,204,21,0.8)" : "rgba(244,114,182,0.8)" }}
                  />
                )}
                <div className="flex items-center justify-between">
                  <item.icon className="w-4 h-4 text-white/30" />
                  <ArrowRight className="w-3.5 h-3.5 text-white/15 group-hover:text-white/40 transition-colors" />
                </div>
                <p className="text-2xl font-semibold text-white mt-3 tabular-nums leading-none">
                  {item.count === null
                    ? <span className="inline-block w-8 h-6 rounded animate-pulse bg-white/10" />
                    : item.count}
                </p>
                <p className="text-xs text-white/35 mt-1">{item.label}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* ── Action queue ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {!isLoading && totalPending > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease }}
          >
            <p className="text-[11px] font-medium text-white/30 tracking-widest uppercase mb-3">
              Needs attention
            </p>
            <div className="space-y-2">
              {pendingCompletions.map((pc, i) => {
                const ch = childMap[pc.childId];
                const chore = choreMap[pc.choreId];
                const busy = reviewChoreMutation.isPending && reviewChoreMutation.variables?.id === pc.id;
                return (
                  <motion.div
                    key={pc.id}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl"
                    style={{ background: "rgba(234,179,8,0.06)", border: "1px solid rgba(234,179,8,0.13)" }}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.22, delay: i * 0.04 }}
                    layout
                  >
                    {ch && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/api/avatar?seed=${ch.iconSeed}&size=36`} alt={ch.name} className="w-9 h-9 rounded-full shrink-0 ring-1 ring-amber-400/20" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white/85 font-medium truncate">
                        {ch?.name} <span className="text-white/40 font-normal">completed</span> {chore?.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className="text-[10px] text-amber-400/55">{timeAgo(pc.submittedAt)}</span>
                        {chore && (
                          <span className="text-[10px] text-amber-400/55 flex items-center gap-0.5">
                            <Star className="w-2.5 h-2.5 fill-current" />+{chore.pointValue}
                          </span>
                        )}
                        {pc.photoUrl && (
                          <span className="text-[10px] text-white/25 flex items-center gap-0.5">
                            <Camera className="w-2.5 h-2.5" />photo
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {pc.photoUrl && (
                        <a href={pc.photoUrl} target="_blank" rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-white/20 hover:text-white/55 transition-colors"
                          style={{ background: "rgba(255,255,255,0.05)" }}
                        ><Camera className="w-3.5 h-3.5" /></a>
                      )}
                      <motion.button onClick={() => reviewChoreMutation.mutate({ id: pc.id, approved: false })} disabled={busy}
                        className="p-1.5 rounded-lg text-white/20 hover:text-red-400/70 disabled:opacity-40 transition-colors"
                        style={{ background: "rgba(255,255,255,0.05)" }} whileTap={{ scale: 0.92 }}>
                        <XCircle className="w-4 h-4" />
                      </motion.button>
                      <motion.button onClick={() => reviewChoreMutation.mutate({ id: pc.id, approved: true })} disabled={busy}
                        className="p-1.5 rounded-lg text-emerald-400/80 hover:text-emerald-300 disabled:opacity-40 transition-colors"
                        style={{ background: "rgba(16,185,129,0.10)" }} whileTap={{ scale: 0.92 }}>
                        <CheckCircle className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}

              {pendingRedemptions.map((pr, i) => {
                const ch = childMap[pr.childId];
                const rwd = rewardMap[pr.rewardId];
                const busy = reviewRedemptionMutation.isPending && reviewRedemptionMutation.variables?.id === pr.id;
                return (
                  <motion.div
                    key={pr.id}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl"
                    style={{ background: "rgba(236,72,153,0.06)", border: "1px solid rgba(236,72,153,0.13)" }}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.22, delay: (pendingCompletions.length + i) * 0.04 }}
                    layout
                  >
                    {ch && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/api/avatar?seed=${ch.iconSeed}&size=36`} alt={ch.name} className="w-9 h-9 rounded-full shrink-0 ring-1 ring-pink-400/20" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white/85 font-medium truncate">
                        {ch?.name} <span className="text-white/40 font-normal">wants</span> {rwd?.icon ? `${rwd.icon} ` : ""}{rwd?.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-pink-400/55">{timeAgo(pr.redeemedAt)}</span>
                        <span className="text-[10px] text-amber-400/50 flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-current" />{pr.pointsSpent} pts
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <motion.button onClick={() => reviewRedemptionMutation.mutate({ id: pr.id, approved: false })} disabled={busy}
                        className="p-1.5 rounded-lg text-white/20 hover:text-red-400/70 disabled:opacity-40 transition-colors"
                        style={{ background: "rgba(255,255,255,0.05)" }} whileTap={{ scale: 0.92 }}>
                        <XCircle className="w-4 h-4" />
                      </motion.button>
                      <motion.button onClick={() => reviewRedemptionMutation.mutate({ id: pr.id, approved: true })} disabled={busy}
                        className="p-1.5 rounded-lg text-emerald-400/80 hover:text-emerald-300 disabled:opacity-40 transition-colors"
                        style={{ background: "rgba(16,185,129,0.10)" }} whileTap={{ scale: 0.92 }}>
                        <CheckCircle className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* All caught up */}
      {!isLoading && totalPending === 0 && children.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl"
          style={{ background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.10)" }}
        >
          <Sparkles className="w-4 h-4 text-emerald-400/50 shrink-0" />
          <p className="text-sm text-emerald-400/60">All caught up — nothing waiting for review.</p>
        </motion.div>
      )}

      {/* ── Two-col: activity feed + leaderboard ─────────────────────────── */}
      {!isLoading && children.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Recent activity */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease, delay: 0.38 }}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-medium text-white/30 tracking-widest uppercase flex items-center gap-1.5">
                <Zap className="w-3 h-3" />Recent activity
              </p>
              <Link href="/app/completions" className="text-[10px] text-white/20 hover:text-white/50 transition-colors flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div
              className="rounded-xl border overflow-hidden"
              style={{ borderColor: "rgba(255,255,255,0.07)" }}
            >
              {recentActivity.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-xs text-white/25">No completed chores yet</p>
                </div>
              ) : (
                recentActivity.map((act, i) => {
                  const ch = childMap[act.childId];
                  const chore = choreMap[act.choreId];
                  return (
                    <div
                      key={act.id}
                      className="flex items-center gap-3 px-4 py-3"
                      style={{
                        borderBottom: i < recentActivity.length - 1 ? "1px solid rgba(255,255,255,0.045)" : "none",
                        background: "rgba(255,255,255,0.02)",
                      }}
                    >
                      {ch && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={`/api/avatar?seed=${ch.iconSeed}&size=32`} alt={ch.name} className="w-8 h-8 rounded-full shrink-0 ring-1 ring-white/10" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-white/75 truncate">
                          <span className="font-medium">{ch?.name}</span>
                          <span className="text-white/35"> · {chore?.title}</span>
                        </p>
                        <p className="text-[10px] text-white/25 mt-0.5">{act.reviewedAt ? timeAgo(act.reviewedAt) : ""}</p>
                      </div>
                      {act.pointsAwarded > 0 && (
                        <span className="text-xs font-semibold text-emerald-400/70 tabular-nums shrink-0">
                          +{act.pointsAwarded}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </motion.section>

          {/* Leaderboard */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease, delay: 0.44 }}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-medium text-white/30 tracking-widest uppercase flex items-center gap-1.5">
                <Trophy className="w-3 h-3" />Leaderboard
              </p>
              <Link href="/app/children" className="text-[10px] text-white/20 hover:text-white/50 transition-colors flex items-center gap-1">
                Manage <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="rounded-xl border overflow-hidden" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
              {sortedChildren.map((child, i) => {
                const maxPts = sortedChildren[0]?.pointBalance || 1;
                const pct = Math.round((child.pointBalance / maxPts) * 100);
                const medals = ["🥇", "🥈", "🥉"];

                return (
                  <Link href={`/app/children/${child.id}`} key={child.id}>
                    <div
                      className="group px-4 py-3 transition-colors hover:bg-white/[0.025] cursor-pointer"
                      style={{
                        borderBottom: i < sortedChildren.length - 1 ? "1px solid rgba(255,255,255,0.045)" : "none",
                        background: i === 0 ? "rgba(234,179,8,0.03)" : "rgba(255,255,255,0.015)",
                      }}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-base w-6 shrink-0 text-center">{medals[i] ?? `${i + 1}`}</span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/api/avatar?seed=${child.iconSeed}&size=32`} alt={child.name} className="w-8 h-8 rounded-full shrink-0 ring-1 ring-white/10" />
                        <span className="flex-1 text-sm font-medium text-white/85 truncate">{child.name}</span>
                        <span className="text-sm font-semibold text-amber-400/80 tabular-nums shrink-0 flex items-center gap-1">
                          <Star className="w-3 h-3 fill-current" />{child.pointBalance}
                        </span>
                      </div>
                      {/* Points bar */}
                      <div className="ml-9 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                        <motion.div
                          className="h-full rounded-full"
                          style={{
                            background: i === 0
                              ? "linear-gradient(90deg, rgba(234,179,8,0.7), rgba(250,204,21,0.5))"
                              : "rgba(255,255,255,0.15)",
                          }}
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, ease, delay: 0.5 + i * 0.1 }}
                        />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.section>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && children.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="rounded-xl border border-white/[0.06] p-12 text-center"
          style={{ background: "rgba(255,255,255,0.02)" }}
        >
          <Users className="w-8 h-8 text-white/15 mx-auto mb-3" />
          <p className="text-white/30 text-sm">Add your first child to get started.</p>
          <Link href="/app/children" className="inline-flex items-center gap-1.5 mt-4 text-sm text-violet-400/70 hover:text-violet-300 transition-colors">
            Add a child <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>
      )}
    </div>
  );
}
