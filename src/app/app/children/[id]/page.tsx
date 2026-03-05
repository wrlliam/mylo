"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import Loader from "@/components/loader";
import { use } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const CHILD_DETAIL_QUERY = `
  query ChildDetail($id: String!) {
    child(id: $id) {
      id
      name
      age
      iconSeed
      pointBalance
      pinEnabled
    }
  }
`;

export default function ChildDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["child", id],
    queryFn: () => gqlFetch<{
      child: { id: string; name: string; age: number; iconSeed: string; pointBalance: number; pinEnabled: boolean } | null;
    }>(CHILD_DETAIL_QUERY, { id }),
  });

  const adjustMutation = useMutation({
    mutationFn: ({ amount, reason }: { amount: number; reason: string }) =>
      gqlFetch(`
        mutation Adjust($childId: String!, $amount: Int!, $reason: String!) {
          adjustPoints(childId: $childId, amount: $amount, reason: $reason)
        }
      `, { childId: id, amount, reason }),
    onSuccess: () => {
      toast.success("Points adjusted!");
      queryClient.invalidateQueries({ queryKey: ["child", id] });
    },
  });

  if (isLoading) return <Loader />;

  const child = data?.child;
  if (!child) return <p className="text-muted-foreground">Child not found.</p>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <img
          src={`/api/avatar?seed=${child.iconSeed}&size=80`}
          alt={child.name}
          className="w-20 h-20 rounded-full"
        />
        <div>
          <h1 className="text-2xl font-bold">{child.name}</h1>
          {child.age > 0 && <p className="text-muted-foreground">Age {child.age}</p>}
          <p className="text-primary font-semibold">⭐ {child.pointBalance} points</p>
        </div>
      </div>

      <div className="border rounded-lg p-4 space-y-3">
        <h2 className="font-semibold">Manual Point Adjustment</h2>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const reason = prompt("Reason for +10 points?");
              if (reason) adjustMutation.mutate({ amount: 10, reason });
            }}
          >
            +10
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const reason = prompt("Reason for +50 points?");
              if (reason) adjustMutation.mutate({ amount: 50, reason });
            }}
          >
            +50
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const amount = parseInt(prompt("Amount (negative to deduct):") ?? "0");
              const reason = prompt("Reason?");
              if (reason && !isNaN(amount)) adjustMutation.mutate({ amount, reason });
            }}
          >
            Custom
          </Button>
        </div>
      </div>
    </div>
  );
}
