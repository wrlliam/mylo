"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import ChoreCard from "@/components/app/ChoreCard";
import ChoreForm from "@/components/app/ChoreForm";
import { toast } from "sonner";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus } from "lucide-react";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const CHORES_QUERY = `
  query {
    chores {
      id title description pointValue requiresPhoto autoComplete
      assignmentType isHidden recurringType
    }
    children { id name }
  }
`;

export default function ChoresPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["chores"],
    queryFn: () =>
      gqlFetch<{
        chores: Array<{
          id: string; title: string; description: string | null;
          pointValue: number; requiresPhoto: boolean; autoComplete: boolean;
          assignmentType: string; isHidden: boolean; recurringType: string;
        }>;
        children: Array<{ id: string; name: string }>;
      }>(CHORES_QUERY),
  });

  const createMutation = useMutation({
    mutationFn: (input: Record<string, unknown>) =>
      gqlFetch(`mutation CreateChore($input: CreateChoreInput!) { createChore(input: $input) { id } }`, { input }),
    onSuccess: () => {
      toast.success("Chore created");
      queryClient.invalidateQueries({ queryKey: ["chores"] });
      setShowForm(false);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const toggleHiddenMutation = useMutation({
    mutationFn: ({ id, hidden }: { id: string; hidden: boolean }) =>
      gqlFetch(`mutation ToggleHidden($id: String!, $hidden: Boolean!) { toggleChoreHidden(id: $id, hidden: $hidden) { id isHidden } }`, { id, hidden }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["chores"] }),
  });

  const clearAllMutation = useMutation({
    mutationFn: () => gqlFetch(`mutation { clearAllChores }`),
    onSuccess: () => {
      toast.success("All chores cleared");
      queryClient.invalidateQueries({ queryKey: ["chores"] });
    },
  });

  const chores = data?.chores ?? [];
  const children = data?.children ?? [];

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
          <h1 className="text-2xl font-semibold tracking-tight text-white">Chores</h1>
          <p className="text-sm text-white/35 mt-1">
            {isLoading ? "…" : `${chores.length} chore${chores.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {chores.length > 0 && (
            <button
              onClick={() => clearAllMutation.mutate()}
              disabled={clearAllMutation.isPending}
              className="px-3 py-1.5 rounded-lg text-xs text-white/40 hover:text-white/70 transition-colors disabled:opacity-40"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              Clear All
            </button>
          )}
          <motion.button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-white"
            style={{ background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)" }}
            whileTap={{ scale: 0.97 }}
          >
            <Plus className="w-4 h-4" />
            Add Chore
          </motion.button>
        </div>
      </motion.div>

      {/* Form */}
      <AnimatePresence>
        {showForm && (
          <ChoreForm
            children={children}
            onSubmit={(values) => createMutation.mutate(values)}
            onCancel={() => setShowForm(false)}
            loading={createMutation.isPending}
          />
        )}
      </AnimatePresence>

      {/* Chore list */}
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-xl animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
          ))}
        </div>
      ) : chores.length === 0 && !showForm ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <p className="text-white/25 text-sm">No chores yet — add your first one above.</p>
        </motion.div>
      ) : (
        <motion.div
          className="space-y-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {chores.map((chore, i) => (
            <motion.div
              key={chore.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease, delay: i * 0.05 }}
            >
              <ChoreCard
                chore={chore}
                onToggleHidden={(hidden) => toggleHiddenMutation.mutate({ id: chore.id, hidden })}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
