"use client";

import {
  FileTextIcon, LockClosedIcon, MixerHorizontalIcon, PauseIcon, Pencil1Icon, PlayIcon, PlusIcon, TrashIcon,
} from "@radix-ui/react-icons";
import Link from "next/link";
import { useState } from "react";
import { ChildDialog } from "@/components/app/ChildDialog";
import { Empty, PageHeader, Rows, RowsLoading, row } from "@/components/app/page";
import { PauseDialog, pausedUntil, useEndPause } from "@/components/app/PauseDialog";
import { KidAvatar } from "@/components/kid-avatar";
import { Star } from "@/components/star";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/dialog";
import { MenuItem, RowMenu } from "@/components/ui/menu";
import { useGql, useGqlMutation } from "@/lib/graphql/client";
import { stageForAge } from "@/lib/screen";
import { CHILD_FIELDS, type Child } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function ChildrenPage() {
  const { data } = useGql<{ children: Child[] }>(`query { children { ${CHILD_FIELDS} } }`);
  const [editing, setEditing] = useState<Child | "new" | null>(null);
  const [removing, setRemoving] = useState<Child | null>(null);
  const [pausing, setPausing] = useState<Child[] | null>(null);
  const endPause = useEndPause();
  const remove = useGqlMutation<{ id: string }>(`mutation ($id: String!) { deleteChild(id: $id) }`, "Child removed");

  return (
    <>
      <PageHeader title="Children">
        {!!data?.children.length && (
          <Button variant="outline" size="sm" onClick={() => setPausing(data.children)}>
            <PauseIcon />
            Pause chores
          </Button>
        )}
        <Button size="sm" onClick={() => setEditing("new")}>
          <PlusIcon />
          Add child
        </Button>
      </PageHeader>

      {!data ? (
        <RowsLoading />
      ) : data.children.length === 0 ? (
        <Empty title="Add your first child. Their age sets up a screen that suits them, and you can change all of it" />
      ) : (
        <Rows>
          {data.children.map((child) => (
            <li key={child.id} className={cn(row, "bg-surface")}>
              <KidAvatar child={child} className="size-10" />
              <div className="min-w-0 flex-1">
                <Link href={`/app/children/${child.id}`} className="flex items-center gap-1.5 font-medium hover:text-accent">
                  {child.name}
                  {child.pinEnabled && <LockClosedIcon aria-label="Has a PIN" className="size-3 text-muted" />}
                </Link>
                <p className="truncate text-[13px] text-muted">
                  {child.age > 0 ? `Age ${child.age}, ` : ""}
                  {child.customScreen ? "your own screen" : `${stageForAge(child.age).name} screen`}
                  {pausedUntil(child) && `, no chores until ${pausedUntil(child)}`}
                </p>
              </div>
              <span className="flex items-center gap-1.5 font-mono text-sm tabular-nums">
                {child.pointBalance}
                <Star className="size-3.5" />
              </span>
              <Button variant="outline" size="sm" asChild className="max-sm:hidden">
                <Link href={`/app/children/${child.id}/screen`}>
                  <MixerHorizontalIcon />
                  Change screen
                </Link>
              </Button>
              <RowMenu label={`More for ${child.name}`}>
                <MenuItem onSelect={() => setEditing(child)}>
                  <Pencil1Icon />
                  Edit
                </MenuItem>
                <MenuItem asChild>
                  <Link href={`/app/children/${child.id}/screen`}>
                    <MixerHorizontalIcon />
                    Change screen
                  </Link>
                </MenuItem>
                <MenuItem asChild>
                  <a href={`/api/pdf/chart?childId=${child.id}`} target="_blank" rel="noreferrer">
                    <FileTextIcon />
                    Print chore chart
                  </a>
                </MenuItem>
                {pausedUntil(child) ? (
                  <MenuItem onSelect={() => endPause.mutate({ childIds: [child.id] })}>
                    <PlayIcon />
                    End the break
                  </MenuItem>
                ) : (
                  <MenuItem onSelect={() => setPausing([child])}>
                    <PauseIcon />
                    Pause chores
                  </MenuItem>
                )}
                <MenuItem danger onSelect={() => setRemoving(child)}>
                  <TrashIcon />
                  Remove
                </MenuItem>
              </RowMenu>
            </li>
          ))}
        </Rows>
      )}

      {editing && (
        <ChildDialog child={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />
      )}
      {pausing && <PauseDialog childList={pausing} onClose={() => setPausing(null)} />}
      <Confirm
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.name}?`}
        description="They disappear from the chart and can no longer open their screen."
        action="Remove"
        onConfirm={() => remove.mutate({ id: removing!.id })}
      />
    </>
  );
}
