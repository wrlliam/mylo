"use client";

import { EyeNoneIcon, EyeOpenIcon, MagicWandIcon, Pencil1Icon, PlusIcon, TrashIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import { ChoreDialog } from "@/components/app/ChoreDialog";
import { Empty, PageHeader, Rows, RowsLoading, row } from "@/components/app/page";
import { StarterDialog } from "@/components/app/StarterDialog";
import { Star } from "@/components/star";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/dialog";
import { MenuItem, RowMenu } from "@/components/ui/menu";
import { DAYS, PARTS } from "@/lib/chores";
import { useGql, useGqlMutation } from "@/lib/graphql/client";
import { CHILD_FIELDS, CHORE_FIELDS, type Child, type Chore } from "@/lib/types";
import { cn } from "@/lib/utils";

const OFTEN = { none: "Once", daily: "Daily", weekly: "Weekly", monthly: "Monthly" };

function often({ recurringType, days }: Chore) {
  if (recurringType !== "daily" || days.length === 0) return OFTEN[recurringType];
  if (String(days) === "0,1,2,3,4") return "Weekdays";
  if (String(days) === "5,6") return "Weekends";
  return days.length > 3 ? `${days.length} days a week` : days.map((d) => DAYS[d]).join(", ");
}

function who(chore: Chore, children: Child[]) {
  if (chore.assignmentType === "age_range") return `Ages ${chore.minAge || 1} to ${chore.maxAge || 18}`;
  if (chore.assignmentType === "all") return "Everyone";
  const names = children.filter((c) => chore.assignedChildIds.includes(c.id)).map((c) => c.name);
  return names.length ? new Intl.ListFormat("en").format(names) : "Nobody yet";
}

export default function ChoresPage() {
  const { data } = useGql<{ chores: Chore[]; children: Child[] }>(
    `query { chores { ${CHORE_FIELDS} } children { ${CHILD_FIELDS} } }`
  );
  const [editing, setEditing] = useState<Chore | "new" | null>(null);
  const [removing, setRemoving] = useState<Chore | "all" | null>(null);
  const [starting, setStarting] = useState(false);
  const hide = useGqlMutation<{ id: string; hidden: boolean }>(
    `mutation ($id: String!, $hidden: Boolean!) { toggleChoreHidden(id: $id, hidden: $hidden) { id } }`,
    ({ hidden }) => (hidden ? "Hidden from the kids" : "Back on the list")
  );
  const remove = useGqlMutation<{ id: string }>(
    `mutation ($id: String!) { updateChore(id: $id, input: { isActive: false }) { id } }`,
    "Chore removed"
  );
  const clear = useGqlMutation(`mutation { clearAllChores }`, "All chores removed");

  return (
    <>
      <PageHeader title="Chores">
        {!!data?.chores.length && (
          <Button variant="ghost" size="sm" onClick={() => setRemoving("all")}>
            Remove all
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={() => setStarting(true)}>
          <MagicWandIcon className="max-sm:hidden" />
          Ready-made
        </Button>
        <Button size="sm" onClick={() => setEditing("new")}>
          <PlusIcon />
          Add chore
        </Button>
      </PageHeader>

      {!data ? (
        <RowsLoading />
      ) : data.chores.length === 0 ? (
        <Empty title="No chores yet. Start with something small, like making the bed">
          <Button onClick={() => setStarting(true)}>Pick from a ready-made list</Button>
        </Empty>
      ) : (
        <Rows>
          {data.chores.map((chore) => (
            <li key={chore.id} className={cn(row, "bg-surface")}>
              <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-lg border text-xl", chore.isHidden && "opacity-40")}>
                {chore.icon || <Star className="text-muted" outline />}
              </span>
              <div className="min-w-0 flex-1 text-sm">
                <p className={cn("truncate font-medium", chore.isHidden && "text-muted")}>{chore.title}</p>
                <p className="truncate text-[13px] text-muted">
                  {[
                    who(chore, data.children),
                    chore.turn && `${chore.turn} has it now`,
                    PARTS.find((p) => p.id === chore.partOfDay)?.label.toLowerCase(),
                    chore.timerMinutes > 0 && `${chore.timerMinutes} min timer`,
                    chore.requiresPhoto && !chore.autoComplete && "photo",
                    chore.autoComplete && "no check needed",
                    chore.isHidden && "hidden",
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
              <span className="w-28 text-[13px] text-secondary max-sm:hidden">{often(chore)}</span>
              <span className="flex w-14 items-center justify-end gap-1.5 font-mono text-sm tabular-nums">
                {chore.pointValue}
                <Star className="size-3.5" />
              </span>
              <RowMenu label={`More for ${chore.title}`}>
                <MenuItem onSelect={() => setEditing(chore)}>
                  <Pencil1Icon />
                  Edit
                </MenuItem>
                <MenuItem onSelect={() => hide.mutate({ id: chore.id, hidden: !chore.isHidden })}>
                  {chore.isHidden ? <EyeOpenIcon /> : <EyeNoneIcon />}
                  {chore.isHidden ? "Show" : "Hide for now"}
                </MenuItem>
                <MenuItem danger onSelect={() => setRemoving(chore)}>
                  <TrashIcon />
                  Remove
                </MenuItem>
              </RowMenu>
            </li>
          ))}
        </Rows>
      )}

      {editing && data && (
        <ChoreDialog
          chore={editing === "new" ? undefined : editing}
          childList={data.children}
          onClose={() => setEditing(null)}
        />
      )}
      {starting && <StarterDialog show={["chores"]} onClose={() => setStarting(false)} />}
      <Confirm
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={removing === "all" ? "Remove every chore?" : `Remove ${removing?.title}?`}
        description="It leaves every child's list. Points already earned stay."
        action="Remove"
        onConfirm={() => (removing === "all" ? clear.mutate() : remove.mutate({ id: removing!.id }))}
      />
    </>
  );
}
