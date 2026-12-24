"use client";

import { ArrowLeftIcon, FileTextIcon, MixerHorizontalIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { use, useState } from "react";
import { Empty, PageHeader, Rows, RowsLoading, Section, row } from "@/components/app/page";
import { KidScreen } from "@/components/child/KidScreen";
import { KidAvatar } from "@/components/kid-avatar";
import { Star } from "@/components/star";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useGql, useGqlMutation } from "@/lib/graphql/client";
import type { Screen } from "@/lib/screen";
import { CHILD_FIELDS, HISTORY_FIELDS, type Child, type KidChore, type Transaction } from "@/lib/types";
import { timeAgo } from "@/lib/utils";

const CHILD_QUERY = `query ($id: String!) {
  child(id: $id) { ${CHILD_FIELDS} }
  choresFor(childId: $id) { id title description icon pointValue requiresPhoto state }
  pointHistory(childId: $id) { ${HISTORY_FIELDS} }
}`;

function AdjustPoints({ child }: { child: Child }) {
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const adjust = useGqlMutation<{ childId: string; amount: number; reason: string }>(
    `mutation ($childId: String!, $amount: Int!, $reason: String!) { adjustPoints(childId: $childId, amount: $amount, reason: $reason) }`,
    ({ amount }) => `${Math.abs(amount)} points ${amount > 0 ? "added" : "taken"}`
  );
  const change = (sign: 1 | -1) =>
    adjust.mutate(
      { childId: child.id, amount: sign * Number(amount), reason: reason.trim() },
      {
        onSuccess: () => {
          setAmount("");
          setReason("");
        },
      }
    );
  const ready = Number(amount) > 0 && reason.trim() !== "" && !adjust.isPending;

  return (
    <form
      className="grid gap-4 border-b px-4 py-5 sm:px-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) change(1);
      }}
    >
      <div className="grid grid-cols-[96px_1fr] gap-3">
        <Field label="Points">
          <Input type="number" min={1} max={100000} step={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <Field label="Reason">
          <Input maxLength={80} placeholder="Helped without being asked" value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button type="submit" disabled={!ready}>
          Give
        </Button>
        <Button variant="outline" disabled={!ready} onClick={() => change(-1)}>
          Take away
        </Button>
      </div>
    </form>
  );
}

export default function ChildPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data } = useGql<{ child: Child | null; choresFor: KidChore[]; pointHistory: Transaction[] }>(CHILD_QUERY, { id });
  const child = data?.child;
  if (!child) return data === undefined ? <RowsLoading /> : <Empty title="This child is not in your family" />;

  return (
    <>
      <PageHeader
        title={
          <>
            <Button variant="ghost" size="icon" asChild className="-ml-2">
              <Link href="/app/children" aria-label="Back to children">
                <ArrowLeftIcon />
              </Link>
            </Button>
            <KidAvatar child={child} />
            <span className="truncate">{child.name}</span>
            <span className="flex items-center gap-1.5 font-mono text-sm font-normal tabular-nums">
              {child.pointBalance}
              <Star className="size-3.5" />
            </span>
          </>
        }
      >
        <Button variant="outline" size="sm" asChild>
          <a href={`/api/pdf/chart?childId=${id}`} target="_blank" rel="noreferrer">
            <FileTextIcon />
            Print chart
          </a>
        </Button>
      </PageHeader>

      <div className="flex-1 xl:grid xl:grid-cols-[1fr_400px]">
        <Section title="Points history" className="xl:border-r">
          {data.pointHistory.length === 0 ? (
            <Empty title="No points yet. Approve a chore, or give some by hand" />
          ) : (
            <Rows>
              {data.pointHistory.map((t) => (
                <li key={t.id} className={row}>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-medium">{t.reason}</p>
                    <p className="text-[13px] text-muted">
                      {{ chore: "Chore", reward: "Reward", manual: "By hand", "": "" }[t.referenceType]}, {timeAgo(t.createdAt)}
                    </p>
                  </div>
                  <span className="font-mono text-sm tabular-nums">{t.amount > 0 ? `+${t.amount}` : `−${-t.amount}`}</span>
                </li>
              ))}
            </Rows>
          )}
        </Section>

        <div className="max-xl:border-t">
          <Section title="Give or take points">
            <AdjustPoints child={child} />
          </Section>
          <Section title="Screen" aside={child.customScreen ? "Your own version" : "Follows age"}>
            <div className="grid gap-4 border-b px-4 py-5 sm:px-6">
              <div inert style={{ zoom: 0.5 }} className="h-[560px] overflow-hidden rounded-3xl border-2">
                <KidScreen
                  child={child}
                  screen={JSON.parse(child.screen) as Screen}
                  chores={data.choresFor}
                  rewards={[]}
                  history={data.pointHistory}
                  tab="chores"
                  onTab={() => {}}
                  onDone={() => {}}
                  onRedeem={() => {}}
                />
              </div>
              <Button variant="outline" asChild>
                <Link href={`/app/children/${id}/screen`}>
                  <MixerHorizontalIcon />
                  Change screen
                </Link>
              </Button>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
