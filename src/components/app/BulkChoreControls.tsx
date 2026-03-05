"use client";

import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import { toast } from "sonner";

interface Child {
  id: string;
  name: string;
}

interface BulkChoreControlsProps {
  onClearAll: () => void;
  children: Child[];
}

export default function BulkChoreControls({ onClearAll, children }: BulkChoreControlsProps) {
  const queryClient = useQueryClient();

  const clearChildMutation = useMutation({
    mutationFn: (childId: string) => gqlFetch(`
      mutation ClearChildChores($childId: String!) {
        clearChildChores(childId: $childId)
      }
    `, { childId }),
    onSuccess: () => {
      toast.success("Chore assignments cleared for child");
      queryClient.invalidateQueries({ queryKey: ["chores"] });
    },
  });

  if (children.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 p-3 bg-muted/40 rounded-lg">
      <Button size="sm" variant="outline" onClick={onClearAll}>
        Clear all chores
      </Button>
      <select
        className="border rounded px-2 py-1 text-sm bg-background"
        onChange={(e) => {
          if (e.target.value) {
            clearChildMutation.mutate(e.target.value);
            e.target.value = "";
          }
        }}
      >
        <option value="">Clear chores for child...</option>
        {children.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
    </div>
  );
}
