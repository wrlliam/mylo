"use client";

import { CameraIcon, CheckCircledIcon, ColorWheelIcon, CounterClockwiseClockIcon, Cross2Icon, ExitIcon, TargetIcon } from "@radix-ui/react-icons";
import { motion, useReducedMotion } from "motion/react";
import { Dialog, Tabs } from "radix-ui";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Gift, Medal } from "@/components/star";
import type { Stats } from "@/lib/badges";
import type { Outfit } from "@/lib/buddy";
import type { Face } from "@/lib/faces";
import { chime, speak } from "@/lib/play";
import { CORNERS, SYMBOLS, inkOn, withName, type Look, type Screen } from "@/lib/screen";
import type { KidChore, KidReward, OtherTurn, TeamGoal, Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badges } from "./Badges";
import {
  Bar, Buddy, Chores, Confetti, FONT, Goal, Heading, Nothing, Plate, Point, PointSymbol, Team, Week, amount, card, key, kidButton,
  type Kid,
} from "./blocks";
import { MyLook } from "./MyLook";
import { Scene } from "./Scene";
import { Timer } from "./Timer";

export type KidTab = "chores" | "rewards" | "badges" | "history" | "look";

const ZOOM = { small: 1, medium: 1.1, large: 1.25 };
const column = "mx-auto w-full max-w-5xl px-5";

/**
 * The whole child-facing app for one Screen setting. It only draws: the kid app feeds it live data,
 * the parent's editor and the landing page feed it theirs. It fills its parent.
 */
export function KidScreen({
  child,
  screen,
  chores,
  rewards,
  history,
  others = [],
  stats,
  newBadges = 0,
  team,
  tab,
  onTab,
  onDone,
  onRedeem,
  onGoal,
  onTeam,
  onLook,
  onFace,
  onWear,
  onExit,
}: {
  child: Kid;
  screen: Screen;
  chores: KidChore[];
  rewards: KidReward[];
  history: Transaction[];
  /** Shared chores that are someone else's turn. */
  others?: OtherTurn[];
  /** Needed for the badges and for a buddy that grows. */
  stats?: Stats;
  /** How many badges they have not looked at yet. */
  newBadges?: number;
  team?: TeamGoal | null;
  tab: KidTab;
  onTab: (tab: KidTab) => void;
  /** Resolve once it is really saved; the party starts after that. */
  onDone: (chore: KidChore, photo?: File) => Promise<unknown> | void;
  onRedeem: (reward: KidReward) => Promise<unknown> | void;
  /** Picks the reward to save for. null = none in particular. */
  onGoal?: (rewardId: string | null) => void;
  onTeam?: (points: number) => Promise<unknown> | void;
  /** Both needed for the child's own look page. Leave them out when they may not change it. */
  onLook?: (look: Look) => void;
  onFace?: (face: Face) => void;
  onWear?: (outfit: Partial<Outfit>) => void;
  onExit?: () => void;
}) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [party, setParty] = useState(0);
  const [timing, setTiming] = useState<KidChore | null>(null);
  const [photoFor, setPhotoFor] = useState<KidChore | null>(null);
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState<KidReward | null>(null);
  const [busy, setBusy] = useState(false);
  const calm = useReducedMotion();

  useEffect(() => {
    if (!party) return;
    const timer = setTimeout(() => setParty(0), 2600);
    return () => clearTimeout(timer);
  }, [party]);

  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  useEffect(() => {
    scroller?.scrollTo(0, 0); // a new page starts at its top
  }, [scroller, tab]);

  const ink = inkOn(screen.background);
  const dark = ink === "#ffffff";
  const style = {
    "--kid-bg": screen.background,
    "--kid-ink": ink,
    "--kid-soft": `color-mix(in srgb, ${ink} 72%, ${screen.background})`,
    "--kid-line": `color-mix(in srgb, ${ink} 26%, transparent)`,
    "--kid-edge": `color-mix(in srgb, ${ink} ${dark ? 20 : 13}%, ${screen.background})`,
    "--kid-card": `color-mix(in srgb, ${screen.background}, #ffffff ${dark ? 9 : 75}%)`,
    "--kid-star": `color-mix(in srgb, ${SYMBOLS[screen.symbol].colour} 24%, ${screen.background})`,
    "--kid-accent": screen.accent,
    "--kid-accent-ink": inkOn(screen.accent),
    // Tailwind's rounded-3xl and rounded-2xl read these.
    "--radius-3xl": `${CORNERS[screen.corners][0]}px`,
    "--radius-2xl": `${CORNERS[screen.corners][1]}px`,
    "--kid-r": `${CORNERS[screen.corners][2]}px`,
    zoom: ZOOM[screen.size],
    colorScheme: dark ? "dark" : "light",
  } as CSSProperties;

  /** Runs a save, then celebrates. Errors are already shown by whoever passed the handler. */
  async function save(action: () => Promise<unknown> | void) {
    setBusy(true);
    try {
      await action();
      if (screen.sounds) chime();
      if (screen.celebrate) {
        setParty((n) => n + 1);
        if (cheer && screen.readAloud) speak(cheer);
      }
      setTiming(null);
      setPhotoFor(null);
      setBuying(null);
      setAdding(false);
    } catch {
      // Keep the dialog open so they can try again.
    } finally {
      setBusy(false);
    }
  }

  const cheer = withName(screen.cheer, child.name);
  const left = chores.filter((c) => c.state === "todo" || c.state === "retry").length;
  const tabs = [
    { id: "chores" as const, label: screen.choresName, icon: CheckCircledIcon, on: true, count: left, unit: "to do" },
    { id: "rewards" as const, label: screen.rewardsName, icon: Gift, on: screen.rewards },
    { id: "badges" as const, label: "Badges", icon: Medal, on: screen.badges && !!stats, count: newBadges, unit: "new" },
    { id: "history" as const, label: "History", icon: CounterClockwiseClockIcon, on: screen.history },
    { id: "look" as const, label: "My look", icon: ColorWheelIcon, on: !!onLook && !!onFace },
  ].filter((t) => t.on);
  const current = tabs.some((t) => t.id === tab) ? tab : "chores";

  const goal = screen.rewards && rewards.length > 0;
  const order: string[] = screen.blocks.filter((b) => b !== "buddy" && (b !== "goal" || goal));
  // No setting for it: there is a team goal because a parent made one. It goes next to their own goal, or last.
  if (team) order.splice(order.includes("goal") ? order.indexOf("goal") + 1 : order.length, 0, "team");
  const beside = order.length > 1; // on a wide screen everything but the chores moves to a side column
  // Points they asked to spend are waiting for a grown-up, so those are not free.
  const free = child.pointBalance - rewards.reduce((sum, r) => sum + (r.pending ? r.pointCost : 0), 0);
  const canAdd = team ? Math.min(free, team.target - team.saved) : 0;

  /** A chore with a photo asks for it first, any other one is finished right away. */
  const finish = (chore: KidChore) => {
    if (!chore.requiresPhoto) return !busy && save(() => onDone(chore));
    setTiming(null);
    setPhotoFor(chore);
  };
  const blocks: Record<string, ReactNode> = {
    week: <Week history={history} />,
    goal: <Goal rewards={rewards} child={child} currency={screen.currency} onOpen={() => onTab("rewards")} />,
    team: team && (
      <Team team={team} currency={screen.currency} onAdd={screen.rewards && onTeam && canAdd > 0 ? () => setAdding(true) : undefined} />
    ),
    chores: (
      <Chores
        child={child}
        chores={chores}
        others={others}
        screen={screen}
        wide={!beside}
        onPick={(chore) => (chore.timerMinutes ? setTiming(chore) : finish(chore))}
      />
    ),
  };
  const picture = screen.scene !== "none";

  return (
    <PointSymbol value={screen.symbol}>
    <Tabs.Root
      ref={setRoot}
      value={current}
      onValueChange={(v) => onTab(v as KidTab)}
      style={style}
      className={cn("kid relative flex h-full flex-col overflow-hidden text-[16px] [container-type:size]", FONT[screen.font])}
    >
      {party > 0 && !calm && <Confetti key={party} />}
      <div role="status" className="pointer-events-none absolute inset-x-6 top-1/3 z-20 text-center">
        {party > 0 && cheer && (
          <motion.p
            key={party}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 20 }}
            className="inline-block rounded-3xl bg-(--kid-accent) px-7 py-4 text-[26px] leading-8 font-semibold text-(--kid-accent-ink)"
          >
            {cheer}
          </motion.p>
        )}
      </div>

      {/* `relative` keeps hidden labels inside it. Outside, they make the whole screen scroll away when a dialog opens. */}
      <div ref={setScroller} className="relative flex-1 overflow-y-auto">
        {/* A buddy with a hat needs more room under a headline that takes two lines. */}
        <header className={cn("relative", picture ? "h-58" : "pb-3", picture && screen.buddyGrows && "@max-md:h-68")}>
          <Scene scene={screen.scene} onPoke={() => screen.sounds && chime([659])} />
          <div className={cn(column, "pointer-events-none relative flex h-full flex-col justify-between gap-2 pt-5 *:pointer-events-auto")}>
            <div className="flex items-start justify-between gap-4">
              <h1 className="pt-1 text-[28px] leading-9 font-semibold text-balance @2xl:text-[36px] @2xl:leading-10">
                {withName(screen.greeting, child.name)}
              </h1>
              <div className="flex shrink-0 items-center gap-2">
                <span className={cn(card, "flex h-11 items-center gap-2 rounded-2xl px-3.5 text-[20px] font-semibold tabular-nums")}>
                  <Point className="size-6" />
                  <motion.span key={child.pointBalance} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                    {child.pointBalance}
                  </motion.span>
                  <span className="sr-only">{screen.currency}</span>
                </span>
                {onExit && (
                  <button
                    type="button"
                    aria-label="Switch child"
                    onClick={onExit}
                    className={cn(
                      card,
                      "flex h-11 items-center gap-2 rounded-2xl px-3 font-medium text-(--kid-soft) hover:text-(--kid-ink) @max-md:w-12 @max-md:flex-col @max-md:justify-center @max-md:gap-0.5 @max-md:px-0 @max-md:text-[11px] @max-md:leading-3"
                    )}
                  >
                    <ExitIcon />
                    Switch
                  </button>
                )}
              </div>
            </div>
            {screen.blocks.includes("buddy") && (
              <div className="flex">
                <Buddy child={child} screen={screen} chores={chores} rewards={screen.rewards ? rewards : []} stats={stats} />
              </div>
            )}
          </div>
        </header>

        <div className={cn(column, "pt-5", tabs.length > 1 ? "pb-28" : "pb-8")}>
          <Tabs.Content
            value="chores"
            // The last thing in the side column gets the height that is left, so the ones above it stay close together.
            style={{ "--above": order.length - 2, "--beside": order.length - 1 } as CSSProperties}
            className={cn(
              "grid gap-7",
              beside && "@4xl:grid-cols-[1fr_300px] @4xl:gap-x-6",
              order.length > 2 && "@4xl:grid-rows-[repeat(var(--above),auto)_1fr]"
            )}
          >
            {order.map((b) => (
              <div
                key={b}
                className={cn(
                  "min-w-0 self-start",
                  beside && (b === "chores" ? "@4xl:col-start-1 @4xl:[grid-row:1/span_var(--beside)]" : "@4xl:col-start-2")
                )}
              >
                {blocks[b]}
              </div>
            ))}
          </Tabs.Content>

          <Tabs.Content value="rewards">
            <Heading title={screen.rewardsName} aside={`You have ${amount(child.pointBalance, screen.currency)}`} />
            {rewards.length === 0 && <Nothing>No rewards yet</Nothing>}
            <ul className="grid grid-cols-2 gap-3 @xl:grid-cols-3 @4xl:grid-cols-4">
              {rewards.map((reward, i) => {
                const short = reward.pointCost - child.pointBalance;
                const ready = short <= 0 && !reward.pending;
                const saving = reward.id === child.goalRewardId;
                return (
                  <li key={reward.id} className={cn(card, "flex flex-col p-2")}>
                    <Plate icon={reward.icon} index={i + 2} className="h-24 w-full text-[52px]" />
                    <div className="flex flex-1 flex-col justify-between gap-3 px-2 pt-3 pb-2">
                      <div>
                        <h3 className="text-[17px] leading-[22px] font-semibold">{reward.title}</h3>
                        {reward.description && (
                          <p className="mt-0.5 text-[14px] leading-5 text-(--kid-soft)">{reward.description}</p>
                        )}
                      </div>
                      {ready ? (
                        <button
                          type="button"
                          onClick={() => setBuying(reward)}
                          className={cn(kidButton, key, "h-11 rounded-(--kid-r) px-3 text-[15px]")}
                        >
                          Get it for {reward.pointCost}
                        </button>
                      ) : (
                        <div className="grid h-11 content-center gap-1.5">
                          <p className="text-[14px] leading-5 text-(--kid-soft) tabular-nums">
                            {reward.pending ? "Asked a grown-up" : `${amount(short, screen.currency)} to go`}
                          </p>
                          {!reward.pending && <Bar share={child.pointBalance / reward.pointCost} className="h-2" />}
                        </div>
                      )}
                      {onGoal && (
                        <button
                          type="button"
                          aria-pressed={saving}
                          aria-label={saving ? `Saving for ${reward.title}` : `Save for ${reward.title}`}
                          onClick={() => onGoal(saving ? null : reward.id)}
                          className={cn(
                            "flex h-11 items-center justify-center gap-1.5 rounded-(--kid-r) border-2 px-2 text-[14px] font-medium",
                            saving ? "border-(--kid-accent)" : "border-(--kid-edge) text-(--kid-soft) hover:text-(--kid-ink)"
                          )}
                        >
                          <TargetIcon className="shrink-0" />
                          {saving ? "My goal" : "Save for it"}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Tabs.Content>

          {screen.badges && stats && (
            <Tabs.Content value="badges">
              <Badges stats={stats} currency={screen.currency} />
            </Tabs.Content>
          )}

          <Tabs.Content value="history">
            <Heading title="History" />
            {history.length === 0 && <Nothing>Nothing here yet</Nothing>}
            <ul className={cn(history.length > 0 && card, "divide-y divide-(--kid-edge)")}>
              {history.map((t) => (
                <li key={t.id} className="flex min-h-16 items-center justify-between gap-4 px-4 py-3">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{t.reason}</span>
                    <span className="text-[14px] text-(--kid-soft)">
                      {new Date(t.createdAt).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 text-[17px] font-semibold tabular-nums">
                    {t.amount > 0 ? "+" : "−"}
                    {Math.abs(t.amount)}
                    <Point className="size-4" />
                  </span>
                </li>
              ))}
            </ul>
          </Tabs.Content>

          {onLook && onFace && (
            <Tabs.Content value="look">
              <MyLook child={child} screen={screen} stats={stats} onLook={onLook} onFace={onFace} onWear={onWear} />
            </Tabs.Content>
          )}
        </div>
      </div>

      {tabs.length > 1 && (
        <Tabs.List className="absolute inset-x-4 bottom-4 z-10 mx-auto flex max-w-2xl gap-1 rounded-3xl border border-(--kid-edge) bg-(--kid-card) p-1.5 shadow-[0_4px_0_var(--kid-edge)]">
          {tabs.map(({ id, label, icon: Icon, count, unit }) => (
            <Tabs.Trigger
              key={id}
              value={id}
              className="relative flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl px-1 text-[16px] font-medium text-(--kid-soft) transition-colors @max-xl:h-14 @max-xl:flex-col @max-xl:gap-1 @max-xl:text-[13px] @max-xl:leading-4 hover:text-(--kid-ink) data-[state=active]:bg-(--kid-accent) data-[state=active]:font-semibold data-[state=active]:text-(--kid-accent-ink)"
            >
              <Icon className="size-5 shrink-0" />
              <span className="max-w-full truncate">{label}</span>
              {!!count && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-(--kid-accent) px-1 text-[12px] leading-none font-semibold text-(--kid-accent-ink) tabular-nums in-data-[state=active]:bg-(--kid-accent-ink) in-data-[state=active]:text-(--kid-accent) @max-xl:absolute @max-xl:top-0.5 @max-xl:left-1/2 @max-xl:ml-2">
                  {count}
                  <span className="sr-only"> {unit}</span>
                </span>
              )}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      )}

      <KidDialog
        container={root}
        open={!!buying}
        onClose={() => setBuying(null)}
        title={buying ? `Get ${buying.title}?` : ""}
        description={buying ? `It costs ${amount(buying.pointCost, screen.currency)}. A grown-up will say yes or no.` : ""}
      >
        <button
          type="button"
          disabled={busy}
          onClick={() => save(() => onRedeem(buying!))}
          className={cn(kidButton, key, "w-full")}
        >
          Yes, ask for it
        </button>
      </KidDialog>

      <KidDialog
        container={root}
        open={adding && !!team}
        onClose={() => setAdding(false)}
        title={team?.title ?? ""}
        description={`You have ${amount(free, screen.currency)}. What you add stays in the goal`}
      >
        <AddPoints most={canAdd} currency={screen.currency} busy={busy} onAdd={(points) => save(() => onTeam?.(points))} />
      </KidDialog>

      <KidDialog
        container={root}
        open={!!timing}
        onClose={() => setTiming(null)}
        title={timing?.title ?? ""}
        description={timing?.description || `${timing?.timerMinutes} min on the clock`}
      >
        {timing && <Timer chore={timing} screen={screen} busy={busy} onDone={() => finish(timing)} />}
      </KidDialog>

      <KidDialog
        container={root}
        open={!!photoFor}
        onClose={() => setPhotoFor(null)}
        title={photoFor?.title ?? ""}
        description="Add a photo, or send it without one"
      >
        <PhotoPicker busy={busy} onSend={(photo) => save(() => onDone(photoFor!, photo))} />
      </KidDialog>
    </Tabs.Root>
    </PointSymbol>
  );
}

function AddPoints({ most, currency, busy, onAdd }: { most: number; currency: string; busy: boolean; onAdd: (points: number) => void }) {
  const choices = [...new Set([5, 10, 25, most].filter((n) => n <= most))].sort((a, b) => a - b);
  const [points, setPoints] = useState(choices[0]);
  return (
    <div className="grid gap-4">
      <div className="flex gap-2">
        {choices.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={n === points}
            onClick={() => setPoints(n)}
            className={cn(card, "h-14 flex-1 text-[19px] font-semibold tabular-nums", n === points && "ring-4 ring-(--kid-accent)")}
          >
            {n}
          </button>
        ))}
      </div>
      <button type="button" disabled={busy} onClick={() => onAdd(points)} className={cn(kidButton, key, "w-full")}>
        Add {amount(points, currency)}
      </button>
    </div>
  );
}

function PhotoPicker({ busy, onSend }: { busy: boolean; onSend: (photo?: File) => void }) {
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.url)), [photo]);

  return (
    <div className="grid gap-3">
      <label
        className="grid min-h-40 cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-(--kid-line) focus-within:border-(--kid-ink)"
      >
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- local preview of a file
          <img src={photo.url} alt="Your photo" className="max-h-60 w-full object-cover" />
        ) : (
          <span className="grid justify-items-center gap-2 text-(--kid-soft)">
            <CameraIcon className="size-8" />
            Choose a photo
          </span>
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          capture="environment"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) setPhoto({ file, url: URL.createObjectURL(file) });
          }}
        />
      </label>
      <button
        type="button"
        disabled={busy}
        onClick={() => onSend(photo?.file)}
        className={cn(kidButton, key, "w-full")}
      >
        {busy ? "Sending" : photo ? "Send it" : "Send without a photo"}
      </button>
    </div>
  );
}

/** Portals into the kid screen itself, so it keeps the child's colours and stays inside a preview frame. */
function KidDialog({
  container,
  open,
  onClose,
  title,
  description,
  children,
}: {
  container: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal container={container}>
        <Dialog.Overlay className="absolute inset-0 z-30 bg-black/50" />
        <Dialog.Content className="absolute inset-x-4 bottom-4 z-30 mx-auto max-h-[calc(100%-32px)] max-w-sm overflow-y-auto rounded-3xl bg-(--kid-bg) p-5 data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-4">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-xl font-semibold">{title}</Dialog.Title>
              <Dialog.Description className="mt-1 text-[15px] text-(--kid-soft)">{description}</Dialog.Description>
            </div>
            <Dialog.Close aria-label="Close" className={cn(card, "grid size-11 shrink-0 place-items-center rounded-2xl")}>
              <Cross2Icon />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
