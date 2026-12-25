"use client";

import { ChevronRightIcon, LapTimerIcon, SpeakerLoudIcon } from "@radix-ui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { createContext, use, useState, type ReactNode } from "react";
import { KidAvatar, type AvatarOf } from "@/components/kid-avatar";
import type { Stats } from "@/lib/badges";
import { WEAR, buddySize, wearing, type Outfit } from "@/lib/buddy";
import { DAYS, PARTS, isPaused, partNow, weekStart, weekday } from "@/lib/chores";
import { chime, speak } from "@/lib/play";
import { SYMBOLS, type Screen } from "@/lib/screen";
import type { KidChore, KidReward, OtherTurn, TeamGoal, Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Wear } from "./Wear";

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

/** The child as their own screen needs them. What is missing is simply not shown. */
export type Kid = AvatarOf & { pointBalance: number; pausedUntil?: string | null; goalRewardId?: string | null } & Partial<Outfit>;

/** "Monday 4 January" while on a break, or nothing. */
const breakUntil = ({ pausedUntil = null }: Kid) =>
  isPaused(pausedUntil) &&
  new Date(`${pausedUntil}T00:00`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

const isOpen = (c: KidChore) => c.state === "todo" || c.state === "retry";

/** The reward to save for: the one they picked, or the cheapest one still out of reach, or the biggest if all are in reach. */
export const goalFor = (rewards: KidReward[], { pointBalance: balance, goalRewardId }: Kid) => {
  const picked = rewards.find((r) => r.id === goalRewardId);
  if (picked) return picked;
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
  stats,
}: {
  child: Kid;
  screen: Screen;
  chores: KidChore[];
  rewards: KidReward[];
  stats?: Stats;
}) {
  const [taps, setTaps] = useState(0);
  const left = chores.filter(isOpen).length;
  const waiting = chores.filter((c) => c.state === "waiting").length;
  const goal = goalFor(rewards, child);
  const short = goal ? goal.pointCost - child.pointBalance : 0;
  const away = breakUntil(child);

  const done = screen.buddyGrows ? stats?.chores : undefined; // undefined = stays the same
  const wears = done === undefined ? null : wearing(done, { buddyHat: child.buddyHat ?? null, buddyItem: child.buddyItem ?? null });
  const next = done === undefined ? undefined : WEAR.find((w) => w.chores > done);
  const size = done === undefined ? 80 : buddySize(done);

  const lines = [
    chores.length === 0
      ? away
        ? `Time off until ${away}`
        : "Nothing to do today"
      : left === 0
        ? "All done, every single one"
        : left === 1
          ? "Just one left"
          : `${left} to go. Which one first?`,
    waiting > 0 && `${waiting} waiting for a grown-up to check`,
    goal && (short > 0 ? `${amount(short, screen.currency)} more for ${goal.title}` : `You can get ${goal.title}`),
    next && `${next.chores - done!} more done and I get a ${next.name.toLowerCase()}`,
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
        className="relative flex shrink-0 origin-bottom items-end"
        style={{ marginTop: wears?.hat ? size * 0.54 : 12 }} // the part of the hat that sticks out
        animate={taps ? { y: [0, -18, 0], rotate: [0, taps % 2 ? 9 : -9, 0], scaleY: [0.9, 1.06, 1] } : {}}
        transition={{ duration: 0.45 }}
      >
        <span className="relative" style={{ width: size, height: size }}>
          <KidAvatar child={child} className="size-full rounded-[34%] ring-4 ring-(--kid-card)" />
          {wears?.hat && <Wear id={wears.hat} className="absolute bottom-[86%] left-[14%] w-[72%] -rotate-6" />}
        </span>
        {wears?.item && <Wear id={wears.item} className="relative -ml-2.5 w-9" />}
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
  const today = weekday();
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
  child,
  currency,
  onOpen,
}: {
  rewards: KidReward[];
  child: Kid;
  currency: string;
  onOpen: () => void;
}) {
  const goal = goalFor(rewards, child);
  if (!goal) return null;
  const short = goal.pointCost - child.pointBalance;
  return (
    <section aria-label="Saving up">
      <Heading title="Saving up" aside={short > 0 ? `${amount(short, currency)} to go` : "Ready to get"} />
      <button type="button" onClick={onOpen} className={cn(card, key, "flex w-full items-center gap-4 p-3 text-left")}>
        <Plate icon={goal.icon} index={rewards.indexOf(goal) + 2} className="size-16 text-[34px]" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{goal.title}</span>
          <Bar share={child.pointBalance / goal.pointCost} className="mt-2.5" />
        </span>
        <ChevronRightIcon className="mr-1 shrink-0 text-(--kid-soft)" />
      </button>
    </section>
  );
}

/** What the whole family saves for. Without `onAdd` they can only watch it fill. */
export function Team({ team, currency, onAdd }: { team: TeamGoal; currency: string; onAdd?: () => void }) {
  const reached = team.saved >= team.target;
  return (
    <section aria-label="Team goal">
      <Heading title="All together" aside={reached ? "You did it" : `${team.saved} of ${team.target}`} />
      <div className={cn(card, "grid gap-3 p-3")}>
        <div className="flex items-center gap-4">
          <Plate icon={team.icon} index={4} className="size-16 text-[34px]" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{team.title}</span>
            <Bar share={team.saved / team.target} className="mt-2.5" />
          </span>
        </div>
        {onAdd && !reached && (
          <button type="button" onClick={onAdd} className={cn(kidButton, key, "h-11 rounded-(--kid-r) text-[15px]")}>
            Add my {currency}
          </button>
        )}
      </div>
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

const Minutes = ({ chore }: { chore: KidChore }) =>
  !!chore.timerMinutes && (
    <span className="inline-flex items-center gap-1 text-[15px] text-(--kid-soft) tabular-nums">
      <LapTimerIcon aria-label="Timer" className="size-4" />
      {chore.timerMinutes} min
    </span>
  );

const YourTurn = ({ className }: { className?: string }) => (
  <span
    className={cn(
      "inline-block rounded-full bg-(--kid-accent) px-2.5 py-1 text-[13px] leading-4 font-semibold text-(--kid-accent-ink)",
      className
    )}
  >
    Your turn
  </span>
);

export function Chores({
  child,
  chores,
  others,
  screen,
  wide,
  onPick,
}: {
  child: Kid;
  chores: KidChore[];
  others: OtherTurn[];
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
  const away = breakUntil(child);
  const theirTurn = others.length > 0 && (
    <p className="mt-4 text-[15px] leading-6 text-(--kid-soft)">
      {others.map((o) => (
        <span key={o.id} className="block">
          {o.title} is for {o.turn} this time
        </span>
      ))}
    </p>
  );
  if (chores.length === 0) {
    return (
      <section>
        {heading}
        <Nothing>{away ? `Time off. Back on ${away}` : "Nothing to do right now"}</Nothing>
        {theirTurn}
      </section>
    );
  }
  // In the order of the day. Names only show once a chore has a time.
  const groups = [...PARTS, { id: null, label: "Any time" }]
    .map(({ id, label }) => ({ label, chores: chores.filter((c) => (c.partOfDay ?? null) === id) }))
    .filter((g) => g.chores.length > 0);
  const timed = chores.some((c) => c.partOfDay);
  const partName = (label: string) => timed && <h3 className="mb-2 text-[15px] font-semibold text-(--kid-soft)">{label}</h3>;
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
    // What belongs to this part of the day comes first, then what can be done any time.
    const now = partNow();
    const rank = (c: KidChore) => (c.partOfDay === now ? 0 : c.partOfDay ? 2 : 1);
    const open = groups.flatMap((g) => g.chores).filter(isOpen).sort((a, b) => rank(a) - rank(b));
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
                  {chore.partOfDay && partName(PARTS.find((p) => p.id === chore.partOfDay)!.label)}
                  <h3 className="text-[24px] leading-7 font-semibold">{chore.title}</h3>
                  <p className="mt-1 text-[16px] text-(--kid-soft)">{STATE_LABEL[chore.state] || chore.description}</p>
                  {chore.turn && <YourTurn className="mt-2" />}
                </div>
                <span className="grid shrink-0 justify-items-end gap-1 pt-1">
                  <Worth points={String(chore.pointValue)} className="text-[18px]" />
                  <Minutes chore={chore} />
                </span>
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
        {theirTurn}
      </section>
    );
  }

  if (screen.layout === "list") {
    const list = (some: KidChore[]) => (
      <ul className={cn(card, "divide-y divide-(--kid-edge) overflow-hidden")}>
        {some.map((chore) => {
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
                {open && chore.turn && <YourTurn className="shrink-0" />}
                {open && <Minutes chore={chore} />}
                <Worth points={String(chore.pointValue)} />
              </button>
              {hear(chore, "top-1/2 right-1.5 -translate-y-1/2")}
            </li>
          );
        })}
      </ul>
    );
    return (
      <section>
        {heading}
        <div className="grid grid-cols-1 gap-5">
          {groups.map((g) => (
            <div key={g.label}>
              {partName(g.label)}
              {list(g.chores)}
            </div>
          ))}
        </div>
        {theirTurn}
      </section>
    );
  }

  // Two or four tiles make a square, three columns would leave one on its own.
  const three = timed || (chores.length !== 2 && chores.length !== 4);
  const tiles = (some: KidChore[]) => (
    <ul className="col-span-full grid grid-cols-subgrid gap-y-3">
      {some.map((chore) => {
        const open = isOpen(chore);
        return (
          <li key={chore.id} className="relative">
            <button
              type="button"
              disabled={!open}
              onClick={() => onPick(chore)}
              className={cn(card, open && key, "flex size-full flex-col p-2 text-left")}
            >
              <Plate icon={chore.icon} index={chores.indexOf(chore)} className={cn("h-24 w-full text-[52px]", !open && "text-[0px]")}>
                <span className="absolute size-16">
                  <Sticker state={chore.state} />
                </span>
              </Plate>
              <span className="flex w-full flex-1 flex-col justify-between gap-1 px-2 pt-3 pb-2">
                <span className={cn("text-[17px] leading-[22px] font-semibold", !open && "text-(--kid-soft)")}>{chore.title}</span>
                {STATE_LABEL[chore.state] ? (
                  <span className="text-[15px] text-(--kid-soft)">{STATE_LABEL[chore.state]}</span>
                ) : (
                  <span className="flex flex-wrap gap-x-3">
                    <Worth points={amount(chore.pointValue, screen.currency)} />
                    <Minutes chore={chore} />
                  </span>
                )}
              </span>
              {open && chore.turn && <YourTurn className="absolute top-4 left-4" />}
            </button>
            {hear(chore, "top-2.5 right-2.5")}
          </li>
        );
      })}
    </ul>
  );
  return (
    <section>
      {heading}
      {/* All groups share one grid, so small ones stand next to each other. */}
      <div className={cn("grid grid-cols-2 gap-x-3 gap-y-5", three && "@xl:grid-cols-3", wide && "@4xl:grid-cols-4")}>
        {groups.map(({ label, chores: some }) => (
          <div
            key={label}
            className={cn(
              "grid grid-cols-subgrid content-start",
              some.length > 1 && "col-span-2",
              some.length > 2 && three && "@xl:col-span-3",
              some.length > 3 && wide && "@4xl:col-span-4"
            )}
          >
            {timed && <div className="col-span-full">{partName(label)}</div>}
            {tiles(some)}
          </div>
        ))}
      </div>
      {theirTurn}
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
