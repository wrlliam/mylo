"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import ChoreItem from "@/components/child/ChoreItem";
import { motion } from "motion/react";
import { CheckSquare } from "lucide-react";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const AVAILABLE_CHORES_QUERY = `
  query {
    availableChores {
      id
      title
      description
      pointValue
      requiresPhoto
      autoComplete
    }
  }
`;

export default function ChildHomePage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["availableChores"],
    queryFn: () =>
      gqlFetch<{
        availableChores: Array<{
          id: string;
          title: string;
          description: string | null;
          pointValue: number;
          requiresPhoto: boolean;
          autoComplete: boolean;
        }>;
      }>(AVAILABLE_CHORES_QUERY),
  });

  const submitMutation = useMutation({
    mutationFn: ({ choreId, photoUrl }: { choreId: string; photoUrl?: string }) =>
      gqlFetch(
        `mutation SubmitChore($choreId: String!, $photoUrl: String) {
          submitChoreCompletion(choreId: $choreId, photoUrl: $photoUrl) { id status pointsAwarded }
        }`,
        { choreId, photoUrl }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
  });

  const chores = data?.availableChores ?? [];

  return (
    <div className="space-y-6 pt-2">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease }}
      >
        <h1 className="text-xl font-semibold tracking-tight text-white">My Chores</h1>
        <p className="text-sm text-white/30 mt-0.5">Complete chores to earn points</p>
      </motion.div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-16 rounded-xl animate-pulse"
              style={{ background: "rgba(255,255,255,0.04)" }}
            />
          ))}
        </div>
      ) : chores.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16 gap-3"
        >
          <CheckSquare className="w-10 h-10 text-white/10" />
          <p className="text-white/30 text-sm">No chores assigned yet!</p>
        </motion.div>
      ) : (
        <motion.div
          className="space-y-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          {chores.map((chore, i) => (
            <motion.div
              key={chore.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease, delay: i * 0.06 }}
            >
              <ChoreItem
                chore={chore}
                onSubmit={(choreId, photoUrl) => submitMutation.mutate({ choreId, photoUrl })}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
