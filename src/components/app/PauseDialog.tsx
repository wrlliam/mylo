"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { isoDay, isPaused } from "@/lib/chores";
import { useGqlMutation } from "@/lib/graphql/client";
import type { Child } from "@/lib/types";
import { ChildPicker } from "./ChildPicker";

const inDays = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return isoDay(d);
};

/** "4 January", or nothing when the child is not on a break. */
export const pausedUntil = (child: Child) =>
  isPaused(child.pausedUntil) &&
  new Date(`${child.pausedUntil}T00:00`).toLocaleDateString(undefined, { day: "numeric", month: "long" });

const PAUSE = `mutation ($childIds: [String!]!, $until: String) { pauseChores(childIds: $childIds, until: $until) }`;

export const useEndPause = () => useGqlMutation<{ childIds: string[] }>(PAUSE, "Chores are back on");

/** Holiday mode. Mount it fresh each time it opens. */
export function PauseDialog({ childList, onClose }: { childList: Child[]; onClose: () => void }) {
  const [childIds, setChildIds] = useState(childList.map((c) => c.id));
  const [until, setUntil] = useState(inDays(7));
  const save = useGqlMutation<{ childIds: string[]; until: string }>(PAUSE, "Chores paused");
  return (
    <Modal open onOpenChange={(o) => !o && onClose()} title="Pause chores" description="For a holiday or a sick day. Points and rewards stay as they are">
      <form
        className="grid gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate({ childIds, until }, { onSuccess: onClose });
        }}
      >
        <div className="grid gap-2">
          <span className="text-sm font-medium">Who</span>
          <ChildPicker childList={childList} value={childIds} onChange={setChildIds} />
        </div>
        <Field label="Chores come back on" hint="Until then, the others have their turns">
          <Input type="date" required min={inDays(1)} value={until} onChange={(e) => setUntil(e.target.value)} />
        </Field>
        <Button type="submit" disabled={childIds.length === 0 || save.isPending}>
          Pause chores
        </Button>
      </form>
    </Modal>
  );
}
