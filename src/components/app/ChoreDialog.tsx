"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Segmented, Select, SwitchRow } from "@/components/ui/controls";
import { Modal } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { DAYS, PARTS } from "@/lib/chores";
import { useGqlMutation } from "@/lib/graphql/client";
import type { Child, Chore } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ChildPicker } from "./ChildPicker";
import { EmojiField } from "./EmojiField";

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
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
  const [days, setDays] = useState(chore?.days.length ? chore.days : EVERY_DAY);
  const [partOfDay, setPartOfDay] = useState<string>(chore?.partOfDay ?? "any");
  const [turns, setTurns] = useState(!!chore?.rotation);
  const [swap, setSwap] = useState<"day" | "week">(chore?.rotation === "week" ? "week" : "day");
  const [turnChildId, setTurnChildId] = useState(chore?.turnChildId ?? "");
  const [timed, setTimed] = useState(!!chore?.timerMinutes);
  const [minutes, setMinutes] = useState(String(chore?.timerMinutes || 2));
  const save = useGqlMutation<{ id?: string; input: Record<string, unknown> }>(
    chore
      ? `mutation ($id: String!, $input: UpdateChoreInput!) { updateChore(id: $id, input: $input) { id } }`
      : `mutation ($input: CreateChoreInput!) { createChore(input: $input) { id } }`,
    chore ? "Saved" : "Chore added"
  );
  const nobody = assignmentType === "specific" && assigned.length === 0;
  const kids = childList.filter((c) =>
    assignmentType === "specific"
      ? assigned.includes(c.id)
      : assignmentType === "all" || (c.age >= Number(minAge) && c.age <= Number(maxAge))
  );
  const canTakeTurns = recurringType !== "none" && kids.length > 1;
  // A daily chore can move on every day or every week, the others once each time they come back.
  const rotation = !turns || !canTakeTurns ? "" : recurringType === "daily" ? swap : recurringType === "weekly" ? "week" : "month";
  const first = kids.some((c) => c.id === turnChildId) ? turnChildId : (kids[0]?.id ?? "");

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
            days: recurringType === "daily" ? days : [],
            partOfDay: partOfDay === "any" ? "" : partOfDay,
            rotation,
            turnChildId: rotation ? first : undefined,
            timerMinutes: timed ? Number(minutes) : 0,
            assignmentType,
            assignedChildIds: assignmentType === "specific" ? assigned : [],
            minAge: assignmentType === "age_range" ? Number(minAge) : undefined,
            maxAge: assignmentType === "age_range" ? Number(maxAge) : undefined,
            requiresPhoto: requiresPhoto && !autoComplete,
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
          {recurringType === "daily" && (
            <div role="group" aria-label="On these days" className="grid grid-cols-7 gap-1.5">
              {DAYS.map((day, i) => {
                const on = days.includes(i);
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setDays(on ? days.filter((d) => d !== i) : [...days, i])}
                    className={cn(
                      "h-9 rounded-lg border text-[13px] transition-colors hover:bg-raised",
                      on ? "border-primary bg-raised font-medium" : "text-muted"
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid gap-2">
          <span className="text-sm font-medium">Time of day</span>
          <Segmented
            label="Time of day"
            value={partOfDay}
            onValueChange={setPartOfDay}
            options={[{ value: "any", label: "Any" }, ...PARTS.map((p) => ({ value: p.id as string, label: p.label }))]}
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
            <ChildPicker childList={childList} value={assigned} onChange={setAssigned} />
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
          {canTakeTurns && (
            <SwitchRow label="Take turns" hint="One child has it at a time" checked={turns} onCheckedChange={setTurns} />
          )}
          {rotation && (
            <div className={cn("grid gap-4", recurringType === "daily" && "grid-cols-2")}>
              {recurringType === "daily" && (
                <div className="grid content-start gap-2 text-sm">
                  <span className="font-medium">Next child</span>
                  <Select
                    label="Next child"
                    value={swap}
                    onValueChange={setSwap}
                    options={[
                      { value: "day", label: "Every day" },
                      { value: "week", label: "Every week" },
                    ]}
                  />
                </div>
              )}
              <div className="grid content-start gap-2 text-sm">
                <span className="font-medium">Whose turn is it now</span>
                <Select
                  label="Whose turn is it now"
                  value={first}
                  onValueChange={setTurnChildId}
                  options={kids.map((c) => ({ value: c.id, label: c.name }))}
                />
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-4">
          <SwitchRow label="Timer" hint="A countdown on their screen, like 2 minutes for teeth" checked={timed} onCheckedChange={setTimed} />
          {timed && (
            <Field label="Minutes" className="w-24">
              <Input type="number" min={1} max={180} required value={minutes} onChange={(e) => setMinutes(e.target.value)} />
            </Field>
          )}
          <SwitchRow
            label="Ask for a photo"
            hint={autoComplete ? "Not for chores you trust them with, nobody would look at it" : "They can still finish without one. It is deleted once you have checked it"}
            disabled={autoComplete}
            checked={requiresPhoto && !autoComplete}
            onCheckedChange={setRequiresPhoto}
          />
          <SwitchRow
            label="Trust them"
            hint="Points land right away, without you checking"
            checked={autoComplete}
            onCheckedChange={setAutoComplete}
          />
        </div>

        <Button type="submit" disabled={!title.trim() || nobody || (recurringType === "daily" && days.length === 0) || save.isPending}>
          {chore ? "Save" : "Add chore"}
        </Button>
      </form>
    </Modal>
  );
}
