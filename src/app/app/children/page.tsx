"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import ChildCard from "@/components/app/ChildCard";
import ChildForm from "@/components/app/ChildForm";
import { toast } from "sonner";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Users } from "lucide-react";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const CHILDREN_QUERY = `
  query {
    children {
      id name age iconSeed iconStyle pointBalance pinEnabled isActive
    }
  }
`;

type Child = {
  id: string;
  name: string;
  age: number;
  iconSeed: string;
  iconStyle: string;
  pointBalance: number;
  pinEnabled: boolean;
  isActive: boolean;
};

export default function ChildrenPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingChild, setEditingChild] = useState<Child | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["children"],
    queryFn: () => gqlFetch<{ children: Child[] }>(CHILDREN_QUERY),
  });

  const createMutation = useMutation({
    mutationFn: (input: { name: string; age?: number; iconSeed?: string; pinEnabled?: boolean; pin?: string }) =>
      gqlFetch(
        `mutation CreateChild($input: CreateChildInput!) { createChild(input: $input) { id name } }`,
        { input }
      ),
    onSuccess: () => {
      toast.success("Child added!");
      queryClient.invalidateQueries({ queryKey: ["children"] });
      setShowForm(false);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: { name?: string; age?: number; iconSeed?: string; pinEnabled?: boolean; pin?: string } }) =>
      gqlFetch(
        `mutation UpdateChild($id: String!, $input: UpdateChildInput!) { updateChild(id: $id, input: $input) { id name } }`,
        { id, input }
      ),
    onSuccess: () => {
      toast.success("Child updated!");
      queryClient.invalidateQueries({ queryKey: ["children"] });
      setEditingChild(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      gqlFetch(`mutation DeleteChild($id: String!) { deleteChild(id: $id) }`, { id }),
    onSuccess: () => {
      toast.success("Child removed");
      queryClient.invalidateQueries({ queryKey: ["children"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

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
          <h1 className="text-2xl font-semibold tracking-tight text-white">Children</h1>
          <p className="text-sm text-white/35 mt-1">
            {isLoading ? "…" : `${children.length} child${children.length !== 1 ? "ren" : ""}`}
          </p>
        </div>
        <motion.button
          onClick={() => { setShowForm(!showForm); setEditingChild(null); }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-white"
          style={{ background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)" }}
          whileTap={{ scale: 0.97 }}
        >
          <Plus className="w-4 h-4" />
          Add Child
        </motion.button>
      </motion.div>

      {/* Create form */}
      <AnimatePresence>
        {showForm && !editingChild && (
          <ChildForm
            onSubmit={(values) => createMutation.mutate(values)}
            onCancel={() => setShowForm(false)}
            loading={createMutation.isPending}
          />
        )}
      </AnimatePresence>

      {/* Edit form */}
      <AnimatePresence>
        {editingChild && (
          <ChildForm
            editMode
            initial={{
              name: editingChild.name,
              age: editingChild.age,
              iconSeed: editingChild.iconSeed,
              pinEnabled: editingChild.pinEnabled,
            }}
            onSubmit={(values) => updateMutation.mutate({ id: editingChild.id, input: values })}
            onCancel={() => setEditingChild(null)}
            loading={updateMutation.isPending}
          />
        )}
      </AnimatePresence>

      {/* Children list */}
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[82px] rounded-xl animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
          ))}
        </div>
      ) : children.length === 0 && !showForm ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-14">
          <Users className="w-8 h-8 text-white/15 mx-auto mb-3" />
          <p className="text-white/25 text-sm">No children yet — add your first one above.</p>
        </motion.div>
      ) : (
        <motion.div
          className="space-y-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {children.map((child, i) => (
            <motion.div
              key={child.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease, delay: i * 0.05 }}
            >
              <ChildCard
                child={child}
                onEdit={() => {
                  setShowForm(false);
                  setEditingChild(editingChild?.id === child.id ? null : child);
                }}
                onDelete={() => deleteMutation.mutate(child.id)}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
