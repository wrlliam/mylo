"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SwitchRow } from "@/components/ui/controls";
import { Modal } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { useGqlMutation } from "@/lib/graphql/client";
import type { Bonus, Child } from "@/lib/types";
import { ChildPicker } from "./ChildPicker";
import { EmojiField } from "./EmojiField";

const PICKS = ["💛", "🤝", "🙌", "🐢", "🧗", "💬", "🎉", "🧠", "😌"];

export const useAdjustPoints = () =>
  useGqlMutation<{ childIds: string[]; amount: number; reason: string }>(
    `mutation ($childIds: [String!]!, $amount: Int!, $reason: String!) { adjustPoints(childIds: $childIds, amount: $amount, reason: $reason) }`,
    ({ amount, childIds }) =>
      childIds.length > 1 ? `${amount} points each for ${childIds.length} children` : `${Math.abs(amount)} points ${amount > 0 ? "added" : "taken"}`
  );

const SAVE = `mutation ($id: String, $title: String!, $icon: String, $points: Int!) { saveBonus(id: $id, title: $title, icon: $icon, points: $points) }`;
type Save = { id?: string; title: string; icon?: string; points: number };

function WhatAndPoints({
  title,
  onTitle,
  points,
  onPoints,
}: {
  title: string;
  onTitle: (title: string) => void;
  points: string;
  onPoints: (points: string) => void;
}) {
  return (
    <div className="grid grid-cols-[1fr_96px] gap-4">
      <Field label="What for">
        <Input value={title} onChange={(e) => onTitle(e.target.value)} placeholder="Being kind" required maxLength={80} />
      </Field>
      <Field label="Points">
        <Input type="number" min={1} max={100000} step={1} required value={points} onChange={(e) => onPoints(e.target.value)} />
      </Field>
    </div>
  );
}

/** Puts something on the list, or edits it when `bonus` is given. Mount it fresh each time it opens. */
export function BonusDialog({ bonus, onClose }: { bonus?: Bonus; onClose: () => void }) {
  const [title, setTitle] = useState(bonus?.title ?? "");
  const [points, setPoints] = useState(String(bonus?.points ?? 5));
  const [icon, setIcon] = useState(bonus?.icon ?? "");
  const save = useGqlMutation<Save>(SAVE, bonus ? "Saved" : "Added to your list");

  return (
    <Modal open onOpenChange={(o) => !o && onClose()} title={bonus ? "Edit bonus" : "Add to your list"}>
      <form
        className="grid gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate({ id: bonus?.id, title: title.trim(), icon, points: Number(points) }, { onSuccess: onClose });
        }}
      >
        <WhatAndPoints title={title} onTitle={setTitle} points={points} onPoints={setPoints} />
        <EmojiField value={icon} onChange={setIcon} picks={PICKS} />
        <Button type="submit" disabled={!title.trim() || save.isPending}>
          {bonus ? "Save" : "Add to list"}
        </Button>
      </form>
    </Modal>
  );
}

/** Gives points now: something from the list, still free to change, or anything else. Mount it fresh each time it opens. */
export function GiveDialog({ bonus, childList, onClose }: { bonus?: Bonus; childList: Child[]; onClose: () => void }) {
  const [childIds, setChildIds] = useState(childList.length === 1 ? [childList[0].id] : []);
  const [title, setTitle] = useState(bonus?.title ?? "");
  const [points, setPoints] = useState(String(bonus?.points ?? 5));
  const [keep, setKeep] = useState(false);
  const give = useAdjustPoints();
  const save = useGqlMutation<Save>(SAVE);

  return (
    <Modal open onOpenChange={(o) => !o && onClose()} title="Give points">
      <form
        className="grid gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          const what = { title: title.trim(), points: Number(points) };
          give.mutate(
            { childIds, amount: what.points, reason: what.title },
            {
              onSuccess: () => {
                if (keep) save.mutate(what);
                onClose();
              },
            }
          );
        }}
      >
        <div className="grid gap-2">
          <span className="text-sm font-medium">Who gets them</span>
          <ChildPicker childList={childList} value={childIds} onChange={setChildIds} />
        </div>
        <WhatAndPoints title={title} onTitle={setTitle} points={points} onPoints={setPoints} />
        {!bonus && <SwitchRow label="Keep it on your list" hint="So you can give it again without typing" checked={keep} onCheckedChange={setKeep} />}
        <Button type="submit" disabled={!childIds.length || !title.trim() || give.isPending}>
          {childIds.length ? "Give" : "Pick who gets them"}
        </Button>
      </form>
    </Modal>
  );
}
