"use client";

import { ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, DesktopIcon, DragHandleDots2Icon, MobileIcon } from "@radix-ui/react-icons";
import { Reorder } from "motion/react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { KidScreen, type KidTab } from "@/components/child/KidScreen";
import { KidAvatar } from "@/components/kid-avatar";
import { Button } from "@/components/ui/button";
import { Segmented, Select, SwitchRow } from "@/components/ui/controls";
import { Field, Input } from "@/components/ui/input";
import { useGqlMutation } from "@/lib/graphql/client";
import { SAMPLE_CHORES, SAMPLE_REWARDS } from "@/lib/samples";
import { BLOCKS, LOOKS, STAGES, stageForAge, type Block, type Screen } from "@/lib/screen";
import type { Child, KidChore, KidReward, Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "./page";

const BLOCK_INFO: Record<Block, { label: string; hint: string }> = {
  buddy: { label: "Buddy", hint: "Their face, says what is left. Tap it" },
  week: { label: "Sticker chart", hint: "A star for every good day" },
  goal: { label: "Saving up", hint: "How close the next reward is" },
  chores: { label: "Chores", hint: "Always there" },
};

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-4 border-b px-4 py-5 sm:px-6">
      <legend className="contents">
        <span className="font-medium">{title}</span>
      </legend>
      {children}
    </fieldset>
  );
}

function Colour({ label, value, onChange }: { label: string; value: string; onChange: (hex: string) => void }) {
  return (
    <label className="flex h-9 items-center justify-between rounded-lg border bg-surface pr-1.5 pl-3 text-sm">
      {label}
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-6 w-10 cursor-pointer appearance-none rounded border-0 bg-transparent p-0 [&::-webkit-color-swatch]:rounded [&::-webkit-color-swatch]:border-border [&::-webkit-color-swatch-wrapper]:p-0"
      />
    </label>
  );
}

function BlockList({ blocks: all, onChange: save }: { blocks: Block[]; onChange: (blocks: Block[]) => void }) {
  // The buddy always stands in the picture at the top, so it can be off but not lower down.
  const buddy = all.includes("buddy");
  const blocks = all.filter((b) => b !== "buddy");
  const onChange = (next: Block[]) => save(buddy ? ["buddy", ...next] : next);
  const move = (from: number, to: number) => {
    const next = [...blocks];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  const hidden = BLOCKS.filter((b) => b !== "buddy" && !blocks.includes(b));
  return (
    <div className="grid gap-2">
      <div className="mb-2">
        <SwitchRow
          {...BLOCK_INFO.buddy}
          checked={buddy}
          onCheckedChange={(on) => save(on ? ["buddy", ...blocks] : blocks)}
        />
      </div>
      <Reorder.Group axis="y" values={blocks} onReorder={onChange} className="grid gap-2">
        {blocks.map((b, i) => (
          <Reorder.Item key={b} value={b} className="flex items-center gap-2 rounded-lg border bg-surface py-2 pr-3 pl-2">
            <DragHandleDots2Icon className="shrink-0 cursor-grab text-muted" />
            <div className="flex-1">
              <SwitchRow
                {...BLOCK_INFO[b]}
                checked
                disabled={b === "chores"}
                onCheckedChange={() => onChange(blocks.filter((x) => x !== b))}
              />
            </div>
            <div className="flex">
              <Button variant="ghost" size="icon" disabled={i === 0} aria-label={`Move ${BLOCK_INFO[b].label} up`} onClick={() => move(i, i - 1)}>
                <ArrowUpIcon />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                disabled={i === blocks.length - 1}
                aria-label={`Move ${BLOCK_INFO[b].label} down`}
                onClick={() => move(i, i + 1)}
              >
                <ArrowDownIcon />
              </Button>
            </div>
          </Reorder.Item>
        ))}
      </Reorder.Group>
      {hidden.map((b) => (
        <div key={b} className="rounded-lg border border-dashed py-2 pr-3 pl-8">
          <SwitchRow {...BLOCK_INFO[b]} checked={false} onCheckedChange={() => onChange([...blocks, b])} />
        </div>
      ))}
    </div>
  );
}

export function ScreenEditor({
  child,
  chores,
  rewards,
  history,
}: {
  child: Child;
  chores: KidChore[];
  rewards: KidReward[];
  history: Transaction[];
}) {
  const [saved, setSaved] = useState(child.screen);
  const [screen, setScreen] = useState<Screen>(() => JSON.parse(child.screen));
  const [device, setDevice] = useState<"phone" | "tablet">("tablet");
  const [tab, setTab] = useState<KidTab>("chores");
  const [tried, setTried] = useState<string[]>([]); // chores ticked in the preview, never sent anywhere
  const save = useGqlMutation<{ id: string; screen: string | null }>(
    `mutation ($id: String!, $screen: String) { updateChildScreen(id: $id, screen: $screen) { id } }`,
    ({ screen }) => (screen ? `Saved. ${child.name} sees it next time the screen opens` : "Back to following their age")
  );

  const set = <K extends keyof Screen>(key: K, value: Screen[K]) => setScreen((s) => ({ ...s, [key]: value }));
  const draft = JSON.stringify(screen);
  const same = (a: Screen, b: Screen) => Object.keys(a).every((k) => String(a[k as keyof Screen]) === String(b[k as keyof Screen]));
  const byAge = stageForAge(child.age);
  const store = (value: string | null) =>
    save.mutate(
      { id: child.id, screen: value },
      {
        onSuccess: () => {
          const now = value ?? JSON.stringify(byAge.screen);
          setSaved(now);
          setScreen(JSON.parse(now));
        },
      }
    );

  const previewChores = (chores.length ? chores : SAMPLE_CHORES).map((c) =>
    tried.includes(c.id) ? { ...c, state: "waiting" as const } : c
  );

  return (
    <div className="flex flex-col xl:h-dvh">
      <PageHeader
        title={
          <>
            <Button variant="ghost" size="icon" asChild className="-ml-2">
              <Link href={`/app/children/${child.id}`} aria-label={`Back to ${child.name}`}>
                <ArrowLeftIcon />
              </Link>
            </Button>
            <KidAvatar child={child} />
            <span className="truncate">{child.name}&apos;s screen</span>
          </>
        }
      >
        {child.customScreen && (
          <Button variant="ghost" size="sm" disabled={save.isPending} onClick={() => store(null)}>
            Follow age again
          </Button>
        )}
        <Button size="sm" disabled={draft === saved || save.isPending} onClick={() => store(draft)}>
          Save
        </Button>
      </PageHeader>

      <div className="grid min-h-0 flex-1 xl:grid-cols-[400px_1fr]">
        <div className="order-2 min-h-0 overflow-y-auto max-xl:border-t xl:order-1 xl:border-r">
          <Group title="Start from an age">
            <Segmented
              label="Age stage"
              value={STAGES.find((s) => same(s.screen, screen))?.id ?? ""}
              onValueChange={(id) => setScreen(STAGES.find((s) => s.id === id)!.screen)}
              options={STAGES.map((s) => ({ value: s.id, label: s.name }))}
            />
            <p className="text-[13px] text-muted">
              {child.customScreen
                ? "This is your own version. It stays as it is when they get older"
                : `Follows their age for now (${byAge.name}, ${byAge.ages}) and grows with them. Saving a change makes it your own version`}
            </p>
          </Group>

          <Group title="Look">
            <div className="grid grid-cols-3 gap-2">
              {LOOKS.map(({ name, ...look }) => {
                const on = look.background === screen.background && look.accent === screen.accent && look.scene === screen.scene;
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setScreen((s) => ({ ...s, ...look }))}
                    className={cn("overflow-hidden rounded-lg border text-left text-[13px] transition-colors hover:border-muted/60", on && "border-primary")}
                  >
                    <span className="flex h-10 items-end justify-end p-1.5" style={{ background: look.background }}>
                      <span className="size-4 rounded-full" style={{ background: look.accent }} />
                    </span>
                    <span className="block bg-surface px-2 py-1.5">{name}</span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Colour label="Background" value={screen.background} onChange={(v) => set("background", v)} />
              <Colour label="Buttons" value={screen.accent} onChange={(v) => set("accent", v)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Select
                label="Picture"
                value={screen.scene}
                onValueChange={(v) => set("scene", v)}
                options={[
                  { value: "meadow", label: "Meadow picture" },
                  { value: "ocean", label: "Ocean picture" },
                  { value: "space", label: "Space picture" },
                  { value: "none", label: "No picture" },
                ]}
              />
              <Select
                label="Lettering"
                value={screen.font}
                onValueChange={(v) => set("font", v)}
                options={[
                  { value: "round", label: <span className="font-round">Round letters</span> },
                  { value: "clean", label: "Plain letters" },
                  { value: "mono", label: <span className="font-mono">Code letters</span> },
                ]}
              />
            </div>
            <Segmented
              label="Size"
              value={screen.size}
              onValueChange={(v) => set("size", v)}
              options={[
                { value: "small", label: "Small" },
                { value: "medium", label: "Medium" },
                { value: "large", label: "Large" },
              ]}
            />
            <Segmented
              label="Chore layout"
              value={screen.layout}
              onValueChange={(v) => set("layout", v)}
              options={[
                { value: "tiles", label: "Picture tiles" },
                { value: "list", label: "Checklist" },
              ]}
            />
          </Group>

          <Group title="Words">
            <div className="grid grid-cols-[1fr_120px] gap-3">
              <Field label="Headline" hint="{name} turns into their name">
                <Input maxLength={40} value={screen.greeting} onChange={(e) => set("greeting", e.target.value)} />
              </Field>
              <Field label="Points are">
                <Input maxLength={12} value={screen.currency} onChange={(e) => set("currency", e.target.value)} />
              </Field>
            </div>
          </Group>

          <Group title="On the first page">
            <BlockList blocks={screen.blocks} onChange={(b) => set("blocks", b)} />
          </Group>

          <Group title="Other pages">
            <SwitchRow label="Rewards" hint="Let them spend points themselves" checked={screen.rewards} onCheckedChange={(v) => set("rewards", v)} />
            <SwitchRow label="History" hint="Every point in and out" checked={screen.history} onCheckedChange={(v) => set("history", v)} />
          </Group>

          <Group title="Fun and help">
            <SwitchRow label="Falling stars" hint="When a chore is finished" checked={screen.celebrate} onCheckedChange={(v) => set("celebrate", v)} />
            <SwitchRow label="Sounds" checked={screen.sounds} onCheckedChange={(v) => set("sounds", v)} />
            <SwitchRow label="Read out loud" hint="For children who cannot read yet" checked={screen.readAloud} onCheckedChange={(v) => set("readAloud", v)} />
          </Group>
        </div>

        <div className="order-1 flex min-h-0 flex-col items-center gap-4 p-4 sm:p-6 xl:order-2">
          <div className="flex w-full items-center justify-between gap-4">
            <p className="text-[13px] text-muted">Try it. Nothing you tap here is saved</p>
            <Segmented
              label="Preview device"
              value={device}
              onValueChange={setDevice}
              options={[
                { value: "tablet", label: <DesktopIcon aria-label="Tablet" /> },
                { value: "phone", label: <MobileIcon aria-label="Phone" /> },
              ]}
            />
          </div>
          <div
            className={cn(
              "min-h-0 w-full overflow-hidden rounded-[20px] border-8 border-[#1c1c1c]",
              device === "tablet" ? "h-[560px] max-w-4xl xl:h-full xl:max-h-[680px]" : "h-[680px] max-w-[390px] xl:h-full xl:max-h-[780px]"
            )}
          >
            <KidScreen
              child={child}
              screen={screen}
              chores={previewChores}
              rewards={rewards.length ? rewards : SAMPLE_REWARDS}
              history={history}
              tab={tab}
              onTab={setTab}
              onDone={(chore) => setTried((t) => [...t, chore.id])}
              onRedeem={() => {}}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
