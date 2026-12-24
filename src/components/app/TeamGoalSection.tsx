"use client";

import { CheckIcon, Pencil1Icon, PlusIcon, TrashIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import { Star } from "@/components/star";
import { Button } from "@/components/ui/button";
import { Confirm, Modal } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { MenuItem, RowMenu } from "@/components/ui/menu";
import { useGqlMutation } from "@/lib/graphql/client";
import type { TeamGoal } from "@/lib/types";
import { cn } from "@/lib/utils";
import { EmojiField } from "./EmojiField";
import { Section, row } from "./page";

const PICKS = ["🍿", "🏖️", "🎢", "🍕", "🎳", "🦁", "⛺", "🚂", "🎡"];

/** The one thing the children save for together. */
export function TeamGoalSection({ goal }: { goal: TeamGoal | null }) {
  const [editing, setEditing] = useState(false);
  const [ending, setEnding] = useState(false);
  const reached = !!goal && goal.saved >= goal.target;
  const end = useGqlMutation<{ id: string }>(
    `mutation ($id: String!) { endTeamGoal(id: $id) }`,
    reached ? "Done. Time for a new one" : "Removed, points given back"
  );
  return (
    <Section title="Team goal" aside="All children add points to it" className="border-b">
      {goal ? (
        <div className={cn(row, "bg-surface")}>
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-lg border text-xl">
            {goal.icon || <Star className="text-muted" outline />}
          </span>
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate font-medium">{goal.title}</p>
            <div
              role="progressbar"
              aria-label={`Saved for ${goal.title}`}
              aria-valuenow={goal.saved}
              aria-valuemax={goal.target}
              className="mt-2 h-1.5 max-w-md overflow-hidden rounded-full bg-raised"
            >
              <div className="h-full origin-left bg-star" style={{ transform: `scaleX(${Math.min(1, goal.saved / goal.target)})` }} />
            </div>
          </div>
          <span className="flex items-center gap-1.5 font-mono text-sm tabular-nums">
            {goal.saved}/{goal.target}
            <Star className="size-3.5" />
          </span>
          {reached && (
            <Button size="sm" disabled={end.isPending} onClick={() => end.mutate({ id: goal.id })}>
              <CheckIcon />
              We did it
            </Button>
          )}
          <RowMenu label={`More for ${goal.title}`}>
            <MenuItem onSelect={() => setEditing(true)}>
              <Pencil1Icon />
              Edit
            </MenuItem>
            {!reached && (
              <MenuItem danger onSelect={() => setEnding(true)}>
                <TrashIcon />
                Remove
              </MenuItem>
            )}
          </RowMenu>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <p className="text-sm text-secondary">Something to save for together, like a trip to the cinema</p>
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            <PlusIcon />
            Set a team goal
          </Button>
        </div>
      )}
      {editing && <TeamGoalDialog goal={goal} onClose={() => setEditing(false)} />}
      <Confirm
        open={ending}
        onOpenChange={setEnding}
        title={`Remove ${goal?.title}?`}
        description="It leaves every child's screen. Each child gets back the points they put in."
        action="Remove"
        onConfirm={() => end.mutate({ id: goal!.id })}
      />
    </Section>
  );
}

function TeamGoalDialog({ goal, onClose }: { goal: TeamGoal | null; onClose: () => void }) {
  const [title, setTitle] = useState(goal?.title ?? "");
  const [icon, setIcon] = useState(goal?.icon ?? PICKS[0]);
  const [target, setTarget] = useState(String(goal?.target ?? 300));
  const save = useGqlMutation<{ title: string; icon: string; target: number }>(
    `mutation ($title: String!, $icon: String, $target: Int!) { saveTeamGoal(title: $title, icon: $icon, target: $target) }`,
    goal ? "Saved" : "It is on every child's screen now"
  );
  return (
    <Modal
      open
      onOpenChange={(o) => !o && onClose()}
      title={goal ? "Edit team goal" : "Set a team goal"}
      description="Children choose how many of their own points to add"
    >
      <form
        className="grid gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate({ title: title.trim(), icon, target: Number(target) }, { onSuccess: onClose });
        }}
      >
        <div className="grid grid-cols-[1fr_96px] gap-4">
          <Field label="Goal">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Trip to the cinema" required maxLength={60} autoFocus />
          </Field>
          <Field label="Points">
            <Input type="number" min={Math.max(1, goal?.saved ?? 0)} max={1000000} required value={target} onChange={(e) => setTarget(e.target.value)} />
          </Field>
        </div>
        <EmojiField value={icon} onChange={setIcon} picks={PICKS} />
        <Button type="submit" disabled={!title.trim() || save.isPending}>
          {goal ? "Save" : "Set goal"}
        </Button>
      </form>
    </Modal>
  );
}
