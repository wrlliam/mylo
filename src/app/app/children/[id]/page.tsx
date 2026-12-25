"use client";

import { FileTextIcon, MixerHorizontalIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { use, useState } from "react";
import { useAdjustPoints } from "@/components/app/BonusDialog";
import { ChildHeader } from "@/components/app/ChildHeader";
import { Empty, Rows, RowsLoading, Section, row } from "@/components/app/page";
import { KidScreen } from "@/components/child/KidScreen";
import { Button } from "@/components/ui/button";
import { SwitchRow } from "@/components/ui/controls";
import { Field, Input } from "@/components/ui/input";
import type { Stats } from "@/lib/badges";
import { useGql, useGqlMutation } from "@/lib/graphql/client";
import type { Screen } from "@/lib/screen";
import {
  BONUS_FIELDS, CHILD_FIELDS, HISTORY_FIELDS, KID_CHORE_FIELDS, STATS_FIELDS, TEAM_FIELDS,
  type Bonus, type Child, type KidChore, type TeamGoal, type Transaction,
} from "@/lib/types";
import { timeAgo } from "@/lib/utils";

const CHILD_QUERY = `query ($id: String!) {
  child(id: $id) { ${CHILD_FIELDS} }
  choresFor(childId: $id) { ${KID_CHORE_FIELDS} }
  pointHistory(childId: $id) { ${HISTORY_FIELDS} }
  statsFor(childId: $id) { ${STATS_FIELDS} }
  teamGoal { ${TEAM_FIELDS} }
  bonuses { ${BONUS_FIELDS} }
}`;

function AdjustPoints({ child, bonuses }: { child: Child; bonuses: Bonus[] }) {
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const adjust = useAdjustPoints();
  const change = (sign: 1 | -1) =>
    adjust.mutate(
      { childIds: [child.id], amount: sign * Number(amount), reason: reason.trim() },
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
      {bonuses.length > 0 && (
        <div role="group" aria-label="From your bonus list" className="flex flex-wrap gap-1.5">
          {bonuses.map((b) => (
            <Button
              key={b.id}
              variant="outline"
              size="sm"
              className="max-w-full"
              onClick={() => {
                setAmount(String(b.points));
                setReason(b.title);
              }}
            >
              {b.icon && <span aria-hidden>{b.icon}</span>}
              <span className="truncate">{b.title}</span>
              <span className="font-mono text-muted tabular-nums">{b.points}</span>
            </Button>
          ))}
        </div>
      )}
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

function LookSwitch({ child }: { child: Child }) {
  const allow = useGqlMutation<{ id: string; on: boolean }>(
    `mutation ($id: String!, $on: Boolean!) { updateChild(id: $id, input: { kidLook: $on }) { id } }`,
    ({ on }) => (on ? `${child.name} now has a My look page` : `${child.name} can no longer change the look`)
  );
  return (
    <SwitchRow
      label={`${child.name} can change the look`}
      hint="A page of their own for colours, picture, letters, face and buddy"
      checked={allow.isPending ? allow.variables.on : child.kidLook}
      disabled={allow.isPending}
      onCheckedChange={(on) => allow.mutate({ id: child.id, on })}
    />
  );
}

export default function ChildPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data } = useGql<{
    child: Child | null;
    choresFor: KidChore[];
    pointHistory: Transaction[];
    statsFor: Stats;
    teamGoal: TeamGoal | null;
    bonuses: Bonus[];
  }>(CHILD_QUERY, { id });
  const child = data?.child;
  if (!child) return data === undefined ? <RowsLoading /> : <Empty title="This child is not in your family" />;

  return (
    <>
      <ChildHeader child={child} page="points">
        <Button variant="outline" size="sm" asChild>
          <a href={`/api/pdf/chart?childId=${id}`} target="_blank" rel="noreferrer">
            <FileTextIcon />
            Print chart
          </a>
        </Button>
      </ChildHeader>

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
                      {{ chore: "Chore", reward: "Reward", manual: t.amount > 0 ? "Bonus" : "By hand", team: "Team goal", "": "" }[t.referenceType]}, {timeAgo(t.createdAt)}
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
            <AdjustPoints child={child} bonuses={data.bonuses} />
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
                  stats={data.statsFor}
                  team={data.teamGoal}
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
              <LookSwitch child={child} />
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
