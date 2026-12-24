"use client";

import { useState } from "react";
import { Star } from "@/components/star";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { Modal } from "@/components/ui/dialog";
import { useGql, useGqlMutation } from "@/lib/graphql/client";
import { STAGES, stageForAge } from "@/lib/screen";
import { STARTERS } from "@/lib/starters";
import { CHILD_FIELDS, type Child } from "@/lib/types";
import { ChildPicker } from "./ChildPicker";

type Item = { id: string; title: string; icon: string; points: number; note: string };
type Show = "chores" | "rewards";

const OFTEN = { daily: "Daily", weekly: "Weekly" };
const HEADINGS = { chores: "Chores", rewards: "Rewards" };

/** What the family has already starts unticked, so nothing gets on the list twice by accident. */
const newOnes = (items: Item[], have: Set<string>) => items.filter((i) => !have.has(i.title.toLowerCase())).map((i) => i.id);

function itemsFor(stage: string): Record<Show, Item[]> {
  const { chores, rewards } = STARTERS[stage];
  return {
    chores: chores.map((c) => ({
      ...c,
      note: [OFTEN[c.often ?? "daily"], c.timerMinutes && `${c.timerMinutes} min timer`].filter(Boolean).join(", "),
    })),
    rewards: rewards.map((r) => ({ ...r, points: r.cost, note: "" })),
  };
}

/** Ready-made chores and rewards by age. Mount it fresh each time it opens. */
export function StarterDialog({ show, onClose }: { show: Show[]; onClose: () => void }) {
  const { data } = useGql<{ children: Child[]; chores: { title: string }[]; rewards: { title: string }[] }>(
    `query { children { ${CHILD_FIELDS} } chores { title } rewards { title } }`
  );
  return (
    <Modal open onOpenChange={(o) => !o && onClose()} title="Ready-made lists" description="Untick what does not fit. You can change everything afterwards">
      {data ? (
        <Lists
          show={show}
          childList={data.children}
          have={new Set([...data.chores, ...data.rewards].map((x) => x.title.toLowerCase()))}
          onClose={onClose}
        />
      ) : (
        <div aria-busy className="h-80" />
      )}
    </Modal>
  );
}

function Lists({ show, childList, have, onClose }: { show: Show[]; childList: Child[]; have: Set<string>; onClose: () => void }) {
  const start = stageForAge(childList[0]?.age).id;
  const kidsIn = (stage: string) => childList.filter((c) => stageForAge(c.age).id === stage).map((c) => c.id);
  const ticksIn = (stage: string) => show.flatMap((kind) => newOnes(itemsFor(stage)[kind], have));

  const [stage, setStage] = useState(start);
  const [ticked, setTicked] = useState(() => ticksIn(start));
  const [childIds, setChildIds] = useState(() => kidsIn(start));
  const add = useGqlMutation<{ ids: string[]; childIds: string[] }>(
    `mutation ($ids: [String!]!, $childIds: [String!]!) { addStarters(ids: $ids, childIds: $childIds) }`,
    ({ ids }) => (ids.length === 1 ? "1 added" : `${ids.length} added`)
  );
  const items = itemsFor(stage);
  const nobody = childList.length > 0 && childIds.length === 0 && show.includes("chores") && items.chores.some((c) => ticked.includes(c.id));

  return (
    <form
      className="grid gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        add.mutate({ ids: ticked, childIds }, { onSuccess: onClose });
      }}
    >
      <Segmented
        label="Age"
        value={stage}
        onValueChange={(next) => {
          setStage(next);
          setTicked(ticksIn(next));
          setChildIds(kidsIn(next));
        }}
        options={STAGES.map((s) => ({ value: s.id, label: s.ages[0].toUpperCase() + s.ages.slice(1) }))}
      />
      {show.includes("chores") && childList.length > 0 && (
        <div className="grid gap-2">
          <span className="text-sm font-medium">Who gets the chores</span>
          <ChildPicker childList={childList} value={childIds} onChange={setChildIds} />
        </div>
      )}
      {show.map((kind) => (
        <fieldset key={kind}>
          <legend className="mb-2 text-sm font-medium">{HEADINGS[kind]}</legend>
          <ul className="divide-y rounded-lg border">
            {items[kind].map((item) => (
              <li key={item.id}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 text-sm transition-colors hover:bg-raised">
                  <input
                    type="checkbox"
                    checked={ticked.includes(item.id)}
                    onChange={(e) => setTicked(e.target.checked ? [...ticked, item.id] : ticked.filter((id) => id !== item.id))}
                    className="size-4 shrink-0 accent-primary"
                  />
                  <span aria-hidden className="text-lg leading-none">{item.icon}</span>
                  <span className="min-w-0 flex-1">
                    {item.title}
                    <span className="block text-[13px] text-muted">
                      {have.has(item.title.toLowerCase()) ? "You have this one" : item.note}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 font-mono tabular-nums">
                    {item.points}
                    <Star className="size-3.5" />
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      ))}
      <Button type="submit" disabled={ticked.length === 0 || nobody || add.isPending}>
        {nobody ? "Pick who gets the chores" : `Add ${ticked.length}`}
      </Button>
    </form>
  );
}
