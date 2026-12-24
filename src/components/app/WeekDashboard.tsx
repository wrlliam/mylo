"use client";

import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { useMemo, useState } from "react";
import { IdeaBox } from "@/components/app/IdeaBox";
import { Empty, PageHeader, RowsLoading, Section } from "@/components/app/page";
import { Reviews } from "@/components/app/Reviews";
import { StarterDialog } from "@/components/app/StarterDialog";
import { WeekChart } from "@/components/app/WeekChart";
import { Button } from "@/components/ui/button";
import { weekStart } from "@/lib/chores";
import { useGql } from "@/lib/graphql/client";
import { CHILD_FIELDS, COMPLETION_FIELDS, REDEMPTION_FIELDS, type Child, type Completion, type Redemption } from "@/lib/types";

const WEEK_QUERY = `query ($from: String!, $to: String!) {
  children { ${CHILD_FIELDS} }
  chores { id }
  familyCompletions(from: $from, to: $to) { ${COMPLETION_FIELDS} }
  pendingCompletions { ${COMPLETION_FIELDS} }
  pendingRedemptions { ${REDEMPTION_FIELDS} }
}`;

type WeekData = {
  children: Child[];
  chores: { id: string }[];
  familyCompletions: Completion[];
  pendingCompletions: Completion[];
  pendingRedemptions: Redemption[];
};

function mondayPlus(weeks: number) {
  const d = weekStart();
  d.setDate(d.getDate() + weeks * 7);
  return d;
}

function formatWeek(monday: Date) {
  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "long", year: "numeric" }).formatRange(monday, sunday);
}

function Stat({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="grid gap-2 bg-surface px-4 py-5 sm:px-6">
      <dt className="text-[13px] text-secondary">{label}</dt>
      <dd className="text-[30px] leading-none font-medium tracking-tight tabular-nums">{value}</dd>
      <dd className="text-[13px] text-muted">{note}</dd>
    </div>
  );
}

const versus = (now: number, before: number) =>
  now === before ? "Same as the week before" : `${Math.abs(now - before)} ${now > before ? "more" : "fewer"} than the week before`;

export function WeekDashboard() {
  const [offset, setOffset] = useState(0);
  const [starting, setStarting] = useState(false);
  const monday = useMemo(() => mondayPlus(offset), [offset]);
  const { data } = useGql<WeekData>(WEEK_QUERY, {
    from: mondayPlus(offset - 1).toISOString(), // one week extra, to compare with
    to: mondayPlus(offset + 1).toISOString(),
  });

  const totals = (list: Completion[]) => {
    const approved = list.filter((c) => c.status === "approved");
    return { chores: approved.length, points: approved.reduce((sum, c) => sum + c.pointsAwarded, 0) };
  };
  const inWeek = (c: Completion) => new Date(c.submittedAt) >= monday;
  const thisWeek = data?.familyCompletions.filter(inWeek) ?? [];
  const now = totals(thisWeek);
  const before = totals(data?.familyCompletions.filter((c) => !inWeek(c)) ?? []);
  const waiting = (data?.pendingCompletions.length ?? 0) + (data?.pendingRedemptions.length ?? 0);

  return (
    <>
      <PageHeader
        title={
          <>
            Home
            <span className="truncate text-sm font-normal text-muted">{formatWeek(monday)}</span>
          </>
        }
      >
        <Button variant="outline" size="icon" aria-label="Week before" onClick={() => setOffset(offset - 1)}>
          <ChevronLeftIcon />
        </Button>
        <Button variant="outline" size="sm" disabled={offset === 0} onClick={() => setOffset(0)}>
          This week
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Week after"
          disabled={offset === 0}
          onClick={() => setOffset(offset + 1)}
        >
          <ChevronRightIcon />
        </Button>
      </PageHeader>

      {data?.children.length === 0 ? (
        <GettingStarted hasChores={data.chores.length > 0} />
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-px border-b bg-border xl:grid-cols-4">
            <Stat label="Points earned" value={now.points} note={versus(now.points, before.points)} />
            <Stat label="Chores done" value={now.chores} note={versus(now.chores, before.chores)} />
            <Stat
              label="Points saved up"
              value={data?.children.reduce((sum, c) => sum + c.pointBalance, 0) ?? 0}
              note={`Across ${data?.children.length ?? 0} ${data?.children.length === 1 ? "child" : "children"}`}
            />
            <Stat label="To check" value={waiting} note={waiting ? "Chores and rewards" : "All answered"} />
          </dl>
          <div className="flex-1 xl:grid xl:grid-cols-[1fr_400px]">
            <Section title="Chore chart" aside="Outlined stars are still to check" className="xl:border-r">
              {data ? <WeekChart childList={data.children} completions={thisWeek} monday={monday} /> : <RowsLoading />}
              {data?.chores.length === 0 && (
                <Empty title="There is nothing to earn stars for yet. Pick chores and rewards that suit their age, or write your own">
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button onClick={() => setStarting(true)}>Pick from a ready-made list</Button>
                    <Button variant="outline" asChild>
                      <Link href="/app/chores">Write my own</Link>
                    </Button>
                  </div>
                </Empty>
              )}
            </Section>
            <Section title="To check" className="border-t xl:border-t-0">
              {data ? (
                <Reviews
                  items={{ children: data.children, completions: data.pendingCompletions, redemptions: data.pendingRedemptions }}
                  empty={<Empty title="Nothing to check. New chores and reward requests show up here" />}
                />
              ) : (
                <RowsLoading />
              )}
            </Section>
          </div>
        </>
      )}
      <IdeaBox />
      {starting && <StarterDialog show={["chores", "rewards"]} onClose={() => setStarting(false)} />}
    </>
  );
}

function GettingStarted({ hasChores }: { hasChores: boolean }) {
  const steps = [
    { href: "/app/children", label: "Add your children", note: "Their age sets up a screen that suits them", done: false },
    { href: "/app/chores", label: "Add a few chores", note: "Give each one points and a picture", done: hasChores },
    { href: "/app/settings", label: "Open the family link on the tablet", note: "Kids pick their face, no email needed", done: false },
  ];
  return (
    <ol className="divide-y border-b bg-surface">
      {steps.map((s, i) => (
        <li key={s.href}>
          <Link href={s.href} className="flex items-center gap-4 px-4 py-5 transition-colors hover:bg-raised sm:px-6">
            <span className="grid size-8 place-items-center rounded-lg border font-mono text-[13px]">
              {s.done ? <CheckIcon className="text-positive" /> : i + 1}
            </span>
            <span className="flex-1">
              <span className="block font-medium">{s.label}</span>
              <span className="text-sm text-secondary">{s.note}</span>
            </span>
            <ChevronRightIcon className="text-muted" />
          </Link>
        </li>
      ))}
    </ol>
  );
}
