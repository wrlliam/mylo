"use client";

import { ChevronRightIcon, SpeakerLoudIcon } from "@radix-ui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { createContext, use, useState, type ReactNode } from "react";
import { KidAvatar, type AvatarOf } from "@/components/kid-avatar";
import { weekStart } from "@/lib/chores";
import { chime, speak } from "@/lib/play";
import { SYMBOLS, type Screen } from "@/lib/screen";
import type { KidChore, KidReward, Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";

/** A flat surface. Things you can press also get `key`, a solid edge that goes down with the finger. */
export const card = "rounded-3xl bg-(--kid-card)";
export const key =
  "shadow-[0_4px_0_var(--kid-edge)] transition-[transform,box-shadow] duration-100 enabled:active:translate-y-[3px] enabled:active:shadow-[0_1px_0_var(--kid-edge)]";

export const FONT = { round: "font-round", clean: "font-sans", mono: "font-mono" };
export const kidButton =
  "inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-(--kid-accent) px-5 font-semibold text-(--kid-accent-ink) disabled:opacity-50";

export const PointSymbol = createContext<Screen["symbol"]>("star");

/** One point, in the shape this child has. `symbol` shows another one than theirs. */
export function Point({ className, outline, symbol }: { className?: string; outline?: boolean; symbol?: Screen["symbol"] }) {
  const own = use(PointSymbol);
  const { path, colour } = SYMBOLS[symbol ?? own];
  return (
    <svg viewBox="0 0 24 24" aria-hidden color={colour} className={cn("size-4 shrink-0", className)}>
      <path
        d={path}
        fillRule="evenodd"
        fill={outline ? "none" : "currentColor"}
        stroke="currentColor"
        strokeWidth={outline ? 1.5 : 0}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** "1 star", "3 stars" */
export const amount = (n: number, currency: string) => `${n} ${n === 1 ? currency.replace(/s$/, "") : currency}`;

const isOpen = (c: KidChore) => c.state === "todo" || c.state === "retry";

/** The next reward worth saving for: the cheapest one still out of reach, or the biggest if all are in reach. */
export const goalFor = (rewards: KidReward[], balance: number) => {
  const free = rewards.filter((r) => !r.pending).sort((a, b) => a.pointCost - b.pointCost);
  return free.find((r) => r.pointCost > balance) ?? free.at(-1);
};

const STICKERS = ["#fdb827", "#5fb0d3", "#f0787c", "#79b765", "#b9a4e3"];

/** The coloured square an emoji sits on. */
export function Plate({ icon, index, className, children }: { icon: string; index: number; className?: string; children?: ReactNode }) {
  return (
    <span
      aria-hidden
      className={cn("relative grid shrink-0 place-items-center rounded-2xl leading-none", className)}
      style={{ background: `color-mix(in srgb, ${STICKERS[index % STICKERS.length]} 32%, var(--kid-card))` }}
    >
      {icon || <Point className="size-[1em]" />}
      {children}
    </span>
  );
}

export function Heading({ title, aside }: { title: string; aside?: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-[19px] leading-6 font-semibold">{title}</h2>
      {aside && <p className="text-[14px] text-(--kid-soft) tabular-nums">{aside}</p>}
    </div>
  );
}

export const Nothing = ({ children }: { children: ReactNode }) => (
  <p className={cn(card, "p-8 text-center text-(--kid-soft)")}>{children}</p>
);

export function Buddy({
  child,
  screen,
  chores,
  rewards,
}: {
  child: AvatarOf & { pointBalance: number };
  screen: Screen;
  chores: KidChore[];
  rewards: KidReward[];
}) {
  const [taps, setTaps] = useState(0);
  const left = chores.filter(isOpen).length;
  const waiting = chores.filter((c) => c.state === "waiting").length;
  const goal = goalFor(rewards, child.pointBalance);
  const short = goal ? goal.pointCost - child.pointBalance : 0;

  const lines = [
    chores.length === 0
      ? "Nothing to do today"
      : left === 0
        ? "All done, every single one"
        : left === 1
          ? "Just one left"
          : `${left} to go. Which one first?`,
    waiting > 0 && `${waiting} waiting for a grown-up to check`,
    goal && (short > 0 ? `${amount(short, screen.currency)} more for ${goal.title}` : `You can get ${goal.title}`),
  ].filter((line): line is string => !!line);

  return (
    <button
      type="button"
      className="flex max-w-full items-end gap-3 rounded-3xl text-left"
      onClick={() => {
        const next = taps + 1;
        setTaps(next);
        if (screen.sounds) chime([392, 523]);
        if (screen.readAloud) speak(lines[next % lines.length]);
      }}
    >
      <motion.span
        key={taps}
        className="shrink-0 origin-bottom"
        animate={taps ? { y: [0, -18, 0], rotate: [0, taps % 2 ? 9 : -9, 0], scaleY: [0.9, 1.06, 1] } : {}}
        transition={{ duration: 0.45 }}
      >
        <KidAvatar child={child} className="size-20 rounded-[28px] ring-4 ring-(--kid-card)" />
      </motion.span>
      <span
        className="mb-6 max-w-52 rounded-2xl rounded-bl-sm bg-(--kid-card) px-4 py-2.5 text-[15px] leading-5 font-medium"
        aria-live="polite"
      >
        {lines[taps % lines.length]}
      </span>
    </button>
  );
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** The sticker chart: a point on every day something got approved. */
export function Week({ history }: { history: Transaction[] }) {
  const monday = weekStart();
  const done = DAYS.map((_, i) => {
    const day = new Date(monday);
    day.setDate(day.getDate() + i);
    return history.filter(
      (t) => t.referenceType === "chore" && new Date(t.createdAt).toDateString() === day.toDateString()
    ).length;
  });
  const today = (new Date().getDay() + 6) % 7;
  const total = done.reduce((a, b) => a + b, 0);

  return (
    <section aria-label="This week">
      <Heading title="This week" aside={`${total} done`} />
      <ol className={cn(card, "grid grid-cols-7 gap-1 p-3")}>
        {DAYS.map((day, i) => (
          <li key={day} className="grid justify-items-center gap-1.5">
            <span
              className={cn(
                "grid aspect-square w-full max-w-12 place-items-center rounded-(--kid-r)",
                done[i] > 0 ? "bg-(--kid-star)" : "bg-(--kid-bg)",
                i === today && "ring-2 ring-(--kid-accent)"
              )}
            >
              {done[i] > 0 && <Point className="size-[62%]" />}
              <span className="sr-only">{done[i]} done</span>
            </span>
            <span className={cn("text-[12px] leading-4", i === today ? "font-semibold" : "text-(--kid-soft)")}>{day}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Bar({ share, className }: { share: number; className?: string }) {
  return (
    <span className={cn("block h-3 overflow-hidden rounded-full bg-(--kid-edge)", className)}>
      <motion.span
        className="block h-full origin-left rounded-full bg-(--kid-accent)"
        initial={false}
        animate={{ scaleX: Math.max(0, Math.min(1, share)) }}
      />
    </span>
  );
}

export function Goal({
  rewards,
  balance,
  currency,
  onOpen,
}: {
  rewards: KidReward[];
  balance: number;
  currency: string;
  onOpen: () => void;
}) {
  const goal = goalFor(rewards, balance);
  if (!goal) return null;
  const short = goal.pointCost - balance;
  return (
    <section aria-label="Saving up">
      <Heading title="Saving up" aside={short > 0 ? `${amount(short, currency)} to go` : "Ready to get"} />
      <button type="button" onClick={onOpen} className={cn(card, key, "flex w-full items-center gap-4 p-3 text-left")}>
        <Plate icon={goal.icon} index={rewards.indexOf(goal) + 2} className="size-16 text-[34px]" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{goal.title}</span>
          <Bar share={balance / goal.pointCost} className="mt-2.5" />
        </span>
        <ChevronRightIcon className="mr-1 shrink-0 text-(--kid-soft)" />
      </button>
    </section>
  );
}

const STATE_LABEL = { todo: "", waiting: "Being checked", done: "Done", retry: "Have another go" };

/** The star that gets slapped on a finished chore. */
function Sticker({ state }: { state: KidChore["state"] }) {
  return (
    <AnimatePresence>
      {(state === "waiting" || state === "done") && (
        <motion.span
          initial={{ scale: 2.2, opacity: 0, rotate: 20 }}
          animate={{ scale: 1, opacity: 1, rotate: -12 }}
          transition={{ type: "spring", stiffness: 420, damping: 20 }}
          className="grid size-full place-items-center"
        >
          <Point outline={state === "waiting"} className="size-full" />
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function Worth({ points, className }: { points: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-[15px] text-(--kid-soft) tabular-nums", className)}>
      <Point className="size-4" />
      {points}
    </span>
  );
}

export function Chores({
  chores,
  screen,
  wide,
  onPick,
}: {
  chores: KidChore[];
  screen: Screen;
  /** Nothing sits next to it, so there is room for a fourth column. */
  wide: boolean;
  onPick: (chore: KidChore) => void;
}) {
  const [skipped, setSkipped] = useState(0);
  const heading = (
    <Heading
      title={screen.choresName}
      aside={chores.length ? `${chores.filter((c) => !isOpen(c)).length} of ${chores.length} done` : undefined}
    />
  );
  if (chores.length === 0) {
    return (
      <section>
        {heading}
        <Nothing>Nothing to do right now</Nothing>
      </section>
    );
  }
  const hear = (chore: KidChore, className: string) =>
    screen.readAloud &&
    isOpen(chore) && (
      <button
        type="button"
        aria-label={`Hear ${chore.title}`}
        onClick={() => speak(`${chore.title}. ${chore.description}`)}
        className={cn("absolute grid size-11 place-items-center rounded-full text-(--kid-soft) hover:text-(--kid-ink)", className)}
      >
        <SpeakerLoudIcon className="size-5" />
      </button>
    );

  if (screen.layout === "one") {
    const open = chores.filter(isOpen);
    const chore = open[skipped % open.length];
    return (
      <section>
        {heading}
        {chore ? (
          <div className={cn(card, "relative p-3")}>
            <Plate icon={chore.icon} index={chores.indexOf(chore)} className="h-44 w-full text-[96px] @max-md:h-32 @max-md:text-[72px]" />
            {hear(chore, "top-4 right-4")}
            <div className="grid gap-4 px-2 pt-4 pb-1">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-[24px] leading-7 font-semibold">{chore.title}</h3>
                  <p className="mt-1 text-[16px] text-(--kid-soft)">{STATE_LABEL[chore.state] || chore.description}</p>
                </div>
                <Worth points={String(chore.pointValue)} className="pt-1 text-[18px]" />
              </div>
              <div className="flex gap-2 pb-1">
                <button type="button" onClick={() => onPick(chore)} className={cn(kidButton, key, "flex-1")}>
                  Done it
                </button>
                {open.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSkipped(skipped + 1)}
                    className="h-12 rounded-2xl border-2 border-(--kid-line) px-4 font-medium"
                  >
                    Another one
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <Nothing>All done, every single one</Nothing>
        )}
        {/* What is finished stays in sight, so the pile of stickers grows. */}
        <ul className="mt-4 flex flex-wrap gap-2">
          {chores.map((c, i) => (
            <li key={c.id}>
              <Plate icon={c.icon} index={i} className={cn("size-12 text-[24px]", !isOpen(c) && "text-[0px]")}>
                <span className="absolute size-9">
                  <Sticker state={c.state} />
                </span>
              </Plate>
              <span className="sr-only">
                {c.title} {STATE_LABEL[c.state]}
              </span>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  if (screen.layout === "list") {
    return (
      <section>
        {heading}
        <ul className={cn(card, "divide-y divide-(--kid-edge) overflow-hidden")}>
          {chores.map((chore) => {
            const open = isOpen(chore);
            const note = STATE_LABEL[chore.state] || chore.description;
            return (
              <li key={chore.id} className="relative">
                <button
                  type="button"
                  disabled={!open}
                  onClick={() => onPick(chore)}
                  className={cn(
                    "group flex min-h-16 w-full items-center gap-4 px-4 py-3 text-left transition-colors enabled:hover:bg-(--kid-edge)/40",
                    screen.readAloud && open && "pr-14"
                  )}
                >
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-(--kid-r)",
                      open ? "border-2 border-(--kid-line) transition-colors group-hover:border-(--kid-accent)" : "p-0.5"
                    )}
                  >
                    <Sticker state={chore.state} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block font-medium", !open && "text-(--kid-soft)")}>{chore.title}</span>
                    {note && <span className="block truncate text-[14px] text-(--kid-soft)">{note}</span>}
                  </span>
                  <Worth points={String(chore.pointValue)} />
                </button>
                {hear(chore, "top-1/2 right-1.5 -translate-y-1/2")}
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  return (
    <section>
      {heading}
      {/* Two or four tiles make a square, three columns would leave one on its own. */}
      <ul
        className={cn(
          "grid grid-cols-2 gap-3",
          chores.length !== 2 && chores.length !== 4 && "@xl:grid-cols-3",
          wide && "@4xl:grid-cols-4"
        )}
      >
        {chores.map((chore, i) => {
          const open = isOpen(chore);
          return (
            <li key={chore.id} className="relative">
              <button
                type="button"
                disabled={!open}
                onClick={() => onPick(chore)}
                className={cn(card, open && key, "flex size-full flex-col p-2 text-left")}
              >
                <Plate icon={chore.icon} index={i} className={cn("h-24 w-full text-[52px]", !open && "text-[0px]")}>
                  <span className="absolute size-16">
                    <Sticker state={chore.state} />
                  </span>
                </Plate>
                <span className="flex w-full flex-1 flex-col justify-between gap-1 px-2 pt-3 pb-2">
                  <span className={cn("text-[17px] leading-[22px] font-semibold", !open && "text-(--kid-soft)")}>{chore.title}</span>
                  {STATE_LABEL[chore.state] ? (
                    <span className="text-[15px] text-(--kid-soft)">{STATE_LABEL[chore.state]}</span>
                  ) : (
                    <Worth points={amount(chore.pointValue, screen.currency)} />
                  )}
                </span>
              </button>
              {hear(chore, "top-2.5 right-2.5")}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Points tumbling down the screen. Lives inside the kid screen, so previews stay in their frame. */
export function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {Array.from({ length: 30 }, (_, i) => (
        <motion.span
          key={i}
          className="absolute -top-8"
          style={{ left: `${(i * 37) % 100}%` }}
          initial={{ y: 0 }}
          animate={{ y: "120cqh", x: ((i % 7) - 3) * 22, rotate: (i % 2 ? 1 : -1) * 320 }}
          transition={{ duration: 1.5 + (i % 5) * 0.2, delay: (i % 8) * 0.05, ease: "easeIn" }}
        >
          <Point className={i % 3 ? "size-4" : "size-7"} />
        </motion.span>
      ))}
    </div>
  );
}
