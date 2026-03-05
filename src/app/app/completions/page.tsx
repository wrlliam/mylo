"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import CompletionCard from "@/components/app/CompletionCard";
import { toast } from "sonner";
import { motion } from "motion/react";
import { ClipboardList } from "lucide-react";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const COMPLETIONS_QUERY = `
  query {
    pendingCompletions {
      id choreId childId status photoUrl submittedAt
    }
    children { id name iconSeed }
    chores { id title pointValue }
  }
`;

export default function CompletionsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["pendingCompletions"],
    queryFn: () => gqlFetch<{
      pendingCompletions: Array<{ id: string; choreId: string; childId: string; status: string; photoUrl: string; submittedAt: string }>;
      children: Array<{ id: string; name: string; iconSeed: string }>;
      chores: Array<{ id: string; title: string; pointValue: number }>;
    }>(COMPLETIONS_QUERY),
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) => gqlFetch(`
      mutation Review($id: String!, $approved: Boolean!) {
        reviewChoreCompletion(id: $id, approved: $approved) { id status }
      }
    `, { id, approved }),
    onSuccess: (_, vars) => {
      toast.success(vars.approved ? "Approved! Points awarded." : "Rejected.");
      queryClient.invalidateQueries({ queryKey: ["pendingCompletions"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const completions = data?.pendingCompletions ?? [];
  const childMap = Object.fromEntries((data?.children ?? []).map((c) => [c.id, c]));
  const choreMap = Object.fromEntries((data?.chores ?? []).map((c) => [c.id, c]));

  return (
    <div className="space-y-6 max-w-2xl">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-white">Completion Review</h1>
        <p className="text-sm text-white/35 mt-1">
          {isLoading ? "…" : `${completions.length} pending review${completions.length !== 1 ? "s" : ""}`}
        </p>
      </motion.div>

      {isLoading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 rounded-xl animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
          ))}
        </div>
      ) : completions.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <ClipboardList className="w-8 h-8 text-white/15 mx-auto mb-3" />
          <p className="text-white/25 text-sm">No pending completions — all caught up!</p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {completions.map((completion, i) => (
            <motion.div
              key={completion.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease, delay: i * 0.06 }}
            >
              <CompletionCard
                completion={completion}
                child={childMap[completion.childId]}
                chore={choreMap[completion.choreId]}
                onApprove={() => reviewMutation.mutate({ id: completion.id, approved: true })}
                onReject={() => reviewMutation.mutate({ id: completion.id, approved: false })}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
