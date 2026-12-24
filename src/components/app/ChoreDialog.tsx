"use client";

import { useState } from "react";
import { KidAvatar } from "@/components/kid-avatar";
import { Button } from "@/components/ui/button";
import { Segmented, SwitchRow } from "@/components/ui/controls";
import { Modal } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { useGqlMutation } from "@/lib/graphql/client";
import type { Child, Chore } from "@/lib/types";
import { cn } from "@/lib/utils";
import { EmojiField } from "./EmojiField";

const PICKS = ["🛏️", "🧸", "🍽️", "🪥", "🐶", "🧺", "🗑️", "🌱", "📚"];

/** Adds a chore, or edits one when `chore` is given. Mount it fresh each time it opens. */
export function ChoreDialog({ chore, childList, onClose }: { chore?: Chore; childList: Child[]; onClose: () => void }) {
  const [title, setTitle] = useState(chore?.title ?? "");
  const [description, setDescription] = useState(chore?.description ?? "");
  const [icon, setIcon] = useState(chore?.icon ?? "");
  const [points, setPoints] = useState(String(chore?.pointValue ?? 10));
  const [recurringType, setRecurringType] = useState<Chore["recurringType"]>(chore?.recurringType ?? "daily");
  const [assignmentType, setAssignmentType] = useState<Chore["assignmentType"]>(chore?.assignmentType ?? "all");
  const [assigned, setAssigned] = useState<string[]>(chore?.assignedChildIds ?? []);
  const [minAge, setMinAge] = useState(String(chore?.minAge || 1));
  const [maxAge, setMaxAge] = useState(String(chore?.maxAge || 18));
  const [requiresPhoto, setRequiresPhoto] = useState(chore?.requiresPhoto ?? false);
  const [autoComplete, setAutoComplete] = useState(chore?.autoComplete ?? false);
  const save = useGqlMutation<{ id?: string; input: Record<string, unknown> }>(
    chore
      ? `mutation ($id: String!, $input: UpdateChoreInput!) { updateChore(id: $id, input: $input) { id } }`
      : `mutation ($input: CreateChoreInput!) { createChore(input: $input) { id } }`,
    chore ? "Saved" : "Chore added"
  );
  const nobody = assignmentType === "specific" && assigned.length === 0;

  return (
    <Modal open onOpenChange={(o) => !o && onClose()} title={chore ? "Edit chore" : "Add a chore"}>
      <form
        className="grid gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          const input = {
            title: title.trim(),
            description: description.trim(),
            icon,
            pointValue: Number(points),
            recurringType,
            assignmentType,
            assignedChildIds: assignmentType === "specific" ? assigned : [],
            minAge: assignmentType === "age_range" ? Number(minAge) : undefined,
            maxAge: assignmentType === "age_range" ? Number(maxAge) : undefined,
            requiresPhoto,
            autoComplete,
          };
          save.mutate({ id: chore?.id, input }, { onSuccess: onClose });
        }}
      >
        <div className="grid grid-cols-[1fr_96px] gap-4">
          <Field label="Chore">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Feed the dog" required maxLength={60} autoFocus />
          </Field>
          <Field label="Points">
            <Input type="number" min={1} max={10000} required value={points} onChange={(e) => setPoints(e.target.value)} />
          </Field>
          <Field label="What counts as done" className="col-span-2">
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="One scoop, fresh water" maxLength={140} />
          </Field>
        </div>

        <EmojiField value={icon} onChange={setIcon} picks={PICKS} />

        <div className="grid gap-2">
          <span className="text-sm font-medium">How often</span>
          <Segmented
            label="How often"
            value={recurringType}
            onValueChange={setRecurringType}
            options={[
              { value: "none", label: "Once" },
              { value: "daily", label: "Daily" },
              { value: "weekly", label: "Weekly" },
              { value: "monthly", label: "Monthly" },
            ]}
          />
        </div>

        <div className="grid gap-3">
          <span className="text-sm font-medium">Who</span>
          <Segmented
            label="Who"
            value={assignmentType}
            onValueChange={setAssignmentType}
            options={[
              { value: "all", label: "Everyone" },
              { value: "specific", label: "Pick children" },
              { value: "age_range", label: "By age" },
            ]}
          />
          {assignmentType === "specific" && (
            <div className="flex flex-wrap gap-2">
              {childList.map((c) => {
                const on = assigned.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setAssigned(on ? assigned.filter((id) => id !== c.id) : [...assigned, c.id])}
                    className={cn(
                      "flex h-9 items-center gap-2 rounded-lg border pr-3 pl-1.5 text-sm transition-colors hover:bg-raised",
                      on && "border-primary bg-raised"
                    )}
                  >
                    <KidAvatar child={c} className="size-6 rounded-md" />
                    {c.name}
                  </button>
                );
              })}
            </div>
          )}
          {assignmentType === "age_range" && (
            <div className="grid grid-cols-2 gap-4">
              <Field label="From age">
                <Input type="number" min={1} max={Number(maxAge) || 18} required value={minAge} onChange={(e) => setMinAge(e.target.value)} />
              </Field>
              <Field label="To age">
                <Input type="number" min={Number(minAge) || 1} max={18} required value={maxAge} onChange={(e) => setMaxAge(e.target.value)} />
              </Field>
            </div>
          )}
        </div>

        <div className="grid gap-4">
          <SwitchRow
            label="Ask for a photo"
            hint="They can still finish without one"
            checked={requiresPhoto}
            onCheckedChange={setRequiresPhoto}
          />
          <SwitchRow
            label="Trust them"
            hint="Points land right away, without you checking"
            checked={autoComplete}
            onCheckedChange={setAutoComplete}
          />
        </div>

        <Button type="submit" disabled={!title.trim() || nobody || save.isPending}>
          {chore ? "Save" : "Add chore"}
        </Button>
      </form>
    </Modal>
  );
}
