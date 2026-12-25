"use client";

import { Pencil1Icon, PlusIcon, TrashIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { useState } from "react";
import { BonusDialog, GiveDialog } from "@/components/app/BonusDialog";
import { Empty, PageHeader, Rows, RowsLoading, row, Section } from "@/components/app/page";
import { Star } from "@/components/star";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/dialog";
import { MenuItem, RowMenu } from "@/components/ui/menu";
import { useGql, useGqlMutation } from "@/lib/graphql/client";
import { BONUS_FIELDS, CHILD_FIELDS, type Bonus, type Child } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function BonusPage() {
  const { data } = useGql<{ children: Child[]; bonuses: Bonus[] }>(`query { children { ${CHILD_FIELDS} } bonuses { ${BONUS_FIELDS} } }`);
  const [giving, setGiving] = useState<Bonus | "other" | null>(null);
  const [editing, setEditing] = useState<Bonus | "new" | null>(null);
  const [removing, setRemoving] = useState<Bonus | null>(null);
  const start = useGqlMutation(`mutation { addStarterBonuses }`, "Added to your list");
  const remove = useGqlMutation<{ id: string }>(`mutation ($id: String!) { deleteBonus(id: $id) }`, "Taken off your list");
  const noKids = data?.children.length === 0;

  return (
    <>
      <PageHeader title="Bonus">
        <Button variant="outline" size="sm" onClick={() => setEditing("new")}>
          <PlusIcon />
          Add to list
        </Button>
        <Button size="sm" disabled={!data || noKids} onClick={() => setGiving("other")}>
          Give points
        </Button>
      </PageHeader>

      {noKids && (
        <p className="border-b bg-surface px-4 py-3 text-sm text-secondary sm:px-6">
          <Link href="/app/children" className="font-medium text-foreground underline underline-offset-4">
            Add your children
          </Link>{" "}
          first, then you can give them points
        </p>
      )}
      {!data ? (
        <RowsLoading />
      ) : data.bonuses.length === 0 ? (
        <Empty title="Give extra points for things that are not chores, like being kind. Keep the ones you use often on a list">
          <Button disabled={start.isPending} onClick={() => start.mutate()}>
            Start with a ready-made list
          </Button>
        </Empty>
      ) : (
        <Section title="Your list" aside="Points on top of chores">
          <Rows>
            {data.bonuses.map((bonus) => (
              <li key={bonus.id} className={cn(row, "bg-surface")}>
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-lg border text-xl">
                  {bonus.icon || <Star className="text-muted" outline />}
                </span>
                <p className="min-w-0 flex-1 text-sm font-medium">{bonus.title}</p>
                <span className="flex items-center gap-1.5 font-mono text-sm tabular-nums">
                  {bonus.points}
                  <Star className="size-3.5" />
                </span>
                <Button size="sm" disabled={noKids} aria-label={`Give points for ${bonus.title}`} onClick={() => setGiving(bonus)}>
                  Give
                </Button>
                <RowMenu label={`More for ${bonus.title}`}>
                  <MenuItem onSelect={() => setEditing(bonus)}>
                    <Pencil1Icon />
                    Edit
                  </MenuItem>
                  <MenuItem danger onSelect={() => setRemoving(bonus)}>
                    <TrashIcon />
                    Remove
                  </MenuItem>
                </RowMenu>
              </li>
            ))}
          </Rows>
        </Section>
      )}

      {giving && data && <GiveDialog bonus={giving === "other" ? undefined : giving} childList={data.children} onClose={() => setGiving(null)} />}
      {editing && <BonusDialog bonus={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      <Confirm
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.title}?`}
        description="It only comes off your list. Points you already gave stay with the kids."
        action="Remove"
        onConfirm={() => remove.mutate({ id: removing!.id })}
      />
    </>
  );
}
