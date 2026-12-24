"use client";

import { MagicWandIcon, Pencil1Icon, PlusIcon, TrashIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import { Empty, PageHeader, Rows, RowsLoading, row, Section } from "@/components/app/page";
import { LIMITS, RewardDialog } from "@/components/app/RewardDialog";
import { StarterDialog } from "@/components/app/StarterDialog";
import { TeamGoalSection } from "@/components/app/TeamGoalSection";
import { Star } from "@/components/star";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/dialog";
import { MenuItem, RowMenu } from "@/components/ui/menu";
import { useGql, useGqlMutation } from "@/lib/graphql/client";
import { REWARD_FIELDS, TEAM_FIELDS, type Reward, type TeamGoal } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function RewardsPage() {
  const { data } = useGql<{ rewards: Reward[]; teamGoal: TeamGoal | null }>(
    `query { rewards { ${REWARD_FIELDS} } teamGoal { ${TEAM_FIELDS} } }`
  );
  const [editing, setEditing] = useState<Reward | "new" | null>(null);
  const [removing, setRemoving] = useState<Reward | null>(null);
  const [starting, setStarting] = useState(false);
  const remove = useGqlMutation<{ id: string }>(`mutation ($id: String!) { deleteReward(id: $id) }`, "Reward removed");

  return (
    <>
      <PageHeader title="Rewards">
        <Button variant="outline" size="sm" onClick={() => setStarting(true)}>
          <MagicWandIcon className="max-sm:hidden" />
          Ready-made
        </Button>
        <Button size="sm" onClick={() => setEditing("new")}>
          <PlusIcon />
          Add reward
        </Button>
      </PageHeader>

      {data && <TeamGoalSection goal={data.teamGoal} />}
      {!data ? (
        <RowsLoading />
      ) : data.rewards.length === 0 ? (
        <Empty title="No rewards yet. Ask the kids what they would save up for">
          <Button onClick={() => setStarting(true)}>Pick from a ready-made list</Button>
        </Empty>
      ) : (
        <Section title="For one child" aside="Each child saves up on their own">
          <Rows>
            {data.rewards.map((reward) => (
              <li key={reward.id} className={cn(row, "bg-surface")}>
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-lg border text-xl">
                  {reward.icon || <Star className="text-muted" outline />}
                </span>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-medium">{reward.title}</p>
                  <p className="truncate text-[13px] text-muted">
                    {[
                      reward.description,
                      reward.redemptionLimitType && `${reward.redemptionLimitCount} ${LIMITS[reward.redemptionLimitType]}`,
                    ]
                      .filter(Boolean)
                      .join(", ") || "No limit"}
                  </p>
                </div>
                <span className="flex items-center gap-1.5 font-mono text-sm tabular-nums">
                  {reward.pointCost}
                  <Star className="size-3.5" />
                </span>
                <RowMenu label={`More for ${reward.title}`}>
                  <MenuItem onSelect={() => setEditing(reward)}>
                    <Pencil1Icon />
                    Edit
                  </MenuItem>
                  <MenuItem danger onSelect={() => setRemoving(reward)}>
                    <TrashIcon />
                    Remove
                  </MenuItem>
                </RowMenu>
              </li>
            ))}
          </Rows>
        </Section>
      )}

      {editing && <RewardDialog reward={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      {starting && <StarterDialog show={["rewards"]} onClose={() => setStarting(false)} />}
      <Confirm
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.title}?`}
        description="Kids can no longer ask for it. Requests you have not answered yet stay under To check."
        action="Remove"
        onConfirm={() => remove.mutate({ id: removing!.id })}
      />
    </>
  );
}
