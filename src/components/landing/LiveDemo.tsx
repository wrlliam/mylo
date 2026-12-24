"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { ReviewRow } from "@/components/app/Reviews";
import { KidScreen, type KidTab } from "@/components/child/KidScreen";
import { Segmented } from "@/components/ui/controls";
import { weekStart } from "@/lib/chores";
import { SAMPLE_CHORES, SAMPLE_REWARDS } from "@/lib/samples";
import { stageForAge } from "@/lib/screen";
import type { KidChore, KidReward, Transaction } from "@/lib/types";

const KIDS = {
  "4": { name: "Mia", iconSeed: "neon-frog", iconStyle: "thumbs" },
  "9": { name: "Theo", iconSeed: "chill-dino", iconStyle: "thumbs" },
  "14": { name: "Ada", iconSeed: "ultra-cat", iconStyle: "pixel-art" },
};

type Ask = { id: string; chore?: KidChore; reward?: KidReward };

/** A star on every day of this week before today, so the chart is not empty. */
function earlierThisWeek(): Transaction[] {
  const days: Transaction[] = [];
  for (const d = weekStart(); d.toDateString() !== new Date().toDateString(); d.setDate(d.getDate() + 1)) {
    days.unshift({ id: d.toISOString(), amount: 10, reason: "Feed the dog", referenceType: "chore", createdAt: d.toISOString() });
  }
  return days;
}

/** The real kid screen and the real approval row, wired to each other instead of a server. */
export function LiveDemo() {
  const [age, setAge] = useState<keyof typeof KIDS>("9");
  const [tab, setTab] = useState<KidTab>("chores");
  const [chores, setChores] = useState(SAMPLE_CHORES);
  const [balance, setBalance] = useState(35);
  const [history, setHistory] = useState(earlierThisWeek);
  const [asks, setAsks] = useState<Ask[]>([]);
  const [goalRewardId, setGoal] = useState<string | null>(null);

  const kid = { ...KIDS[age], pointBalance: balance, goalRewardId };
  const today = new Date().toDateString();
  const approved = history.filter((t) => t.referenceType === "chore" && new Date(t.createdAt).toDateString() === today);
  // One chore away from the buddy's next hat.
  const stats = {
    chores: 14 + approved.length,
    bestWeek: 5,
    points: 140 + approved.reduce((sum, t) => sum + t.amount, 0),
    rewards: 1,
    team: 0,
  };
  const setState = (id: string, state: KidChore["state"]) =>
    setChores((list) => list.map((c) => (c.id === id ? { ...c, state } : c)));

  function review({ id, chore, reward }: Ask, approved: boolean) {
    setAsks((list) => list.filter((a) => a.id !== id));
    if (chore) setState(chore.id, approved ? "done" : "retry");
    if (!approved) return;
    const amount = chore ? chore.pointValue : -reward!.pointCost;
    setBalance((b) => b + amount);
    setHistory((list) => [
      {
        id: `${id}-${list.length}`,
        amount,
        reason: (chore ?? reward!).title,
        referenceType: chore ? "chore" : "reward",
        createdAt: new Date().toISOString(),
      },
      ...list,
    ]);
  }

  return (
    <div className="grid grid-cols-1 border-t bg-background lg:h-[640px] lg:grid-cols-[1fr_360px]">
      <div className="flex min-h-0 flex-col gap-4 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-secondary">Same chores, three ages. Tap one</p>
          <Segmented
            label="Child's age"
            value={age}
            onValueChange={setAge}
            options={Object.entries(KIDS).map(([value]) => ({ value: value as keyof typeof KIDS, label: `Age ${value}` }))}
          />
        </div>
        <div className="h-[560px] min-h-0 overflow-hidden rounded-[20px] border-8 border-[#1c1c1c] lg:h-auto lg:flex-1">
          <KidScreen
            child={kid}
            // No surprise noise on a public page.
            screen={{ ...stageForAge(Number(age)).screen, sounds: false }}
            chores={chores}
            rewards={SAMPLE_REWARDS.map((r) => ({ ...r, pending: asks.some((a) => a.id === r.id) }))}
            history={history}
            stats={stats}
            tab={tab}
            onTab={setTab}
            onDone={(chore) => {
              setState(chore.id, "waiting");
              setAsks((list) => [...list, { id: chore.id, chore }]);
            }}
            onGoal={setGoal}
            onRedeem={(reward) => setAsks((list) => [...list, { id: reward.id, reward }])}
          />
        </div>
      </div>

      <div className="flex min-h-64 flex-col border-t bg-surface lg:border-t-0 lg:border-l">
        <p className="flex h-14 shrink-0 items-center border-b px-5 text-sm font-medium">Meanwhile, on your phone</p>
        <ul className="divide-y overflow-y-auto" aria-live="polite">
          <AnimatePresence initial={false}>
            {asks.map((ask) => (
              <ReviewRow
                key={ask.id}
                child={kid}
                title={(ask.chore ?? ask.reward!).title}
                meta={ask.chore ? "just finished" : "wants this"}
                points={ask.chore ? ask.chore.pointValue : -ask.reward!.pointCost}
                onReview={(approved) => review(ask, approved)}
              />
            ))}
          </AnimatePresence>
        </ul>
        {asks.length === 0 && (
          <p className="m-auto max-w-[24ch] p-6 text-center text-sm text-muted">
            Finish a chore on the kid&apos;s screen and it lands here for you to approve
          </p>
        )}
      </div>
    </div>
  );
}
