"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/controls";
import { Modal } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { useGqlMutation } from "@/lib/graphql/client";
import type { Reward } from "@/lib/types";
import { EmojiField } from "./EmojiField";

const PICKS = ["🍦", "🎮", "🎬", "🍕", "🛝", "🎨", "📖", "🚲", "💷"];

export const LIMITS: Record<string, string> = {
  per_child_week: "per child a week",
  per_child_month: "per child a month",
  all_week: "in total a week",
  all_month: "in total a month",
};

/** Adds a reward, or edits one when `reward` is given. Mount it fresh each time it opens. */
export function RewardDialog({ reward, onClose }: { reward?: Reward; onClose: () => void }) {
  const [title, setTitle] = useState(reward?.title ?? "");
  const [description, setDescription] = useState(reward?.description ?? "");
  const [icon, setIcon] = useState(reward?.icon ?? "");
  const [cost, setCost] = useState(String(reward?.pointCost ?? 50));
  const [limitType, setLimitType] = useState(reward?.redemptionLimitType ?? "none");
  const [limitCount, setLimitCount] = useState(String(reward?.redemptionLimitCount ?? 1));
  const save = useGqlMutation<{ id?: string; input: Record<string, unknown> }>(
    reward
      ? `mutation ($id: String!, $input: UpdateRewardInput!) { updateReward(id: $id, input: $input) { id } }`
      : `mutation ($input: CreateRewardInput!) { createReward(input: $input) { id } }`,
    reward ? "Saved" : "Reward added"
  );
  const limited = limitType !== "none";

  return (
    <Modal open onOpenChange={(o) => !o && onClose()} title={reward ? "Edit reward" : "Add a reward"}>
      <form
        className="grid gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          const input = {
            title: title.trim(),
            description: description.trim(),
            icon,
            pointCost: Number(cost),
            // "" clears the limit when editing
            redemptionLimitType: limited ? limitType : reward ? "" : undefined,
            redemptionLimitCount: limited ? Number(limitCount) : undefined,
          };
          save.mutate({ id: reward?.id, input }, { onSuccess: onClose });
        }}
      >
        <div className="grid grid-cols-[1fr_96px] gap-4">
          <Field label="Reward">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Pick the film" required maxLength={60} autoFocus />
          </Field>
          <Field label="Costs">
            <Input type="number" min={1} max={100000} required value={cost} onChange={(e) => setCost(e.target.value)} />
          </Field>
          <Field label="Details" className="col-span-2">
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Friday night, home by nine" maxLength={140} />
          </Field>
        </div>

        <EmojiField value={icon} onChange={setIcon} picks={PICKS} />

        <div className="grid grid-cols-[1fr_96px] items-end gap-4">
          <div className="grid gap-2 text-sm">
            <span className="font-medium">Limit</span>
            <Select
              label="Limit"
              value={limitType}
              onValueChange={setLimitType}
              options={[
                { value: "none", label: "As often as they can afford" },
                ...Object.entries(LIMITS).map(([value, label]) => ({ value, label: `Only so many ${label}` })),
              ]}
            />
          </div>
          {limited && (
            <Field label="Times">
              <Input type="number" min={1} max={100} required value={limitCount} onChange={(e) => setLimitCount(e.target.value)} />
            </Field>
          )}
        </div>

        <Button type="submit" disabled={!title.trim() || save.isPending}>
          {reward ? "Save" : "Add reward"}
        </Button>
      </form>
    </Modal>
  );
}
