"use client";

import Link from "next/link";
import { HoverCard } from "radix-ui";
import { useState } from "react";
import { KidAvatar } from "@/components/kid-avatar";
import { Star } from "@/components/star";
import type { Child, Completion } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS = { approved: "Approved", submitted: "Waiting for you", pending: "Waiting for you", rejected: "Sent back" };

function Cell({ child, day, items }: { child: Child; day: Date; items: Completion[] }) {
  const [open, setOpen] = useState(false);
  const stars = items.filter((c) => c.status !== "rejected");
  if (items.length === 0) {
    return <span className="mx-auto block size-1 rounded-full bg-border" aria-label="Nothing" role="img" />;
  }
  const date = day.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  return (
    <HoverCard.Root open={open} onOpenChange={setOpen} openDelay={80} closeDelay={80}>
      <HoverCard.Trigger asChild>
        <button
          type="button"
          // Touch never hovers, so a tap opens it too.
          onClick={() => setOpen(true)}
          aria-label={`${child.name}, ${date}: ${stars.length} done`}
          className="mx-auto flex min-h-11 w-full max-w-24 flex-wrap items-center justify-center gap-0.5 rounded-lg p-1 transition-colors hover:bg-raised"
        >
          {stars.slice(0, 5).map((c) => (
            <Star key={c.id} outline={c.status !== "approved"} className="size-[18px]" />
          ))}
          {stars.length > 5 && <span className="font-mono text-[12px] text-muted">+{stars.length - 5}</span>}
          {stars.length === 0 && <span className="text-[12px] text-muted">Sent back</span>}
        </button>
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content
          sideOffset={4}
          collisionPadding={12}
          className="z-50 w-64 rounded-xl border bg-surface p-4 text-sm shadow-lg shadow-black/5 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-1"
        >
          <p className="font-medium">{child.name}</p>
          <p className="text-[13px] text-muted">{date}</p>
          <ul className="mt-3 grid gap-2">
            {items.map((c) => (
              <li key={c.id} className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate">{c.choreTitle}</span>
                <span className="shrink-0 text-[13px] text-muted">
                  {c.status === "approved" ? <span className="font-mono text-[12px]">+{c.pointsAwarded}</span> : STATUS[c.status]}
                </span>
              </li>
            ))}
          </ul>
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
}

/** The chart on the fridge: a row per child, a column per day, a star per chore. */
export function WeekChart({ childList, completions, monday }: { childList: Child[]; completions: Completion[]; monday: Date }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(d.getDate() + i);
    return d;
  });
  const today = new Date().toDateString();

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] table-fixed border-collapse text-sm">
        <thead>
          <tr className="border-b">
            <th scope="col" className="w-32 px-4 py-3 text-left sm:w-44 font-normal text-muted sm:px-6">
              Child
            </th>
            {days.map((d) => (
              <th
                key={+d}
                scope="col"
                aria-current={d.toDateString() === today ? "date" : undefined}
                className={cn("border-l py-3 font-normal text-muted", d.toDateString() === today && "text-foreground")}
              >
                {d.toLocaleDateString(undefined, { weekday: "short" })}{" "}
                <span className={cn("font-mono text-[12px]", d.toDateString() === today && "rounded bg-primary px-1 py-0.5 text-white")}>
                  {d.getDate()}
                </span>
              </th>
            ))}
            <th scope="col" className="w-20 border-l py-3 pr-4 text-right font-normal text-muted sm:pr-6">
              Points
            </th>
          </tr>
        </thead>
        <tbody className="divide-y border-b">
          {childList.map((child) => {
            const mine = completions.filter((c) => c.childId === child.id);
            return (
              <tr key={child.id}>
                <th scope="row" className="px-4 py-3 text-left font-medium sm:px-6">
                  <Link href={`/app/children/${child.id}`} className="flex items-center gap-3 rounded-lg hover:text-accent">
                    <KidAvatar child={child} />
                    <span className="truncate">{child.name}</span>
                  </Link>
                </th>
                {days.map((d) => (
                  <td key={+d} className={cn("border-l p-1 text-center", d.toDateString() === today && "bg-raised/50")}>
                    <Cell
                      child={child}
                      day={d}
                      items={mine.filter((c) => new Date(c.submittedAt).toDateString() === d.toDateString())}
                    />
                  </td>
                ))}
                <td className="border-l pr-4 text-right font-mono tabular-nums sm:pr-6">
                  {mine.reduce((sum, c) => sum + c.pointsAwarded, 0)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
