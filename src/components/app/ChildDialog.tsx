"use client";

import { useState } from "react";
import { KidAvatar } from "@/components/kid-avatar";
import { Button } from "@/components/ui/button";
import { Segmented, SwitchRow } from "@/components/ui/controls";
import { Modal } from "@/components/ui/dialog";
import { Field, Input, PinInput } from "@/components/ui/input";
import { useGqlMutation } from "@/lib/graphql/client";
import { stageForAge } from "@/lib/screen";
import type { Child } from "@/lib/types";
import { cn } from "@/lib/utils";

const SEEDS = [
  "pixel-panda", "robo-zap", "cyber-bolt", "neon-frog", "turbo-bear", "glitch-fox",
  "spark-owl", "disco-bot", "mega-sloth", "ultra-cat", "hyper-dog", "chill-dino",
];
const STYLES = [
  { value: "thumbs", label: "Thumbs" },
  { value: "bottts-neutral", label: "Robots" },
  { value: "big-smile", label: "People" },
  { value: "pixel-art", label: "Pixels" },
];

/** Adds a child, or edits one when `child` is given. Mount it fresh each time it opens. */
export function ChildDialog({ child, onClose }: { child?: Child; onClose: () => void }) {
  const [name, setName] = useState(child?.name ?? "");
  const [age, setAge] = useState(child?.age ? String(child.age) : "");
  const [iconSeed, setIconSeed] = useState(child?.iconSeed ?? SEEDS[0]);
  const [iconStyle, setIconStyle] = useState(child?.iconStyle ?? STYLES[0].value);
  const [pinEnabled, setPinEnabled] = useState(child?.pinEnabled ?? false);
  const [pin, setPin] = useState("");
  const save = useGqlMutation<{ id?: string; input: Record<string, unknown> }>(
    child
      ? `mutation ($id: String!, $input: UpdateChildInput!) { updateChild(id: $id, input: $input) { id } }`
      : `mutation ($input: CreateChildInput!) { createChild(input: $input) { id } }`,
    child ? "Saved" : `${name} added`
  );
  const needsPin = pinEnabled && !child?.pinEnabled;
  const seeds = SEEDS.includes(iconSeed) ? SEEDS : [iconSeed, ...SEEDS.slice(1)];

  return (
    <Modal open onOpenChange={(o) => !o && onClose()} title={child ? `Edit ${child.name}` : "Add a child"}>
      <form
        className="grid gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          const input = {
            name: name.trim(),
            age: age ? Number(age) : undefined,
            iconSeed,
            iconStyle,
            pinEnabled,
            pin: pinEnabled && pin ? pin : undefined,
          };
          save.mutate({ id: child?.id, input }, { onSuccess: onClose });
        }}
      >
        <div className="grid grid-cols-[1fr_96px] gap-4">
          <Field label="Name">
            <Input value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} autoFocus />
          </Field>
          <Field label="Age">
            <Input type="number" min={1} max={18} value={age} onChange={(e) => setAge(e.target.value)} />
          </Field>
          {age && !child?.customScreen && (
            <p className="col-span-2 -mt-2 text-[13px] text-muted">
              Gets the {stageForAge(Number(age)).name} screen. You can change every part of it later
            </p>
          )}
        </div>

        <div className="grid gap-3">
          <span className="text-sm font-medium">Face</span>
          <Segmented label="Face style" value={iconStyle} onValueChange={setIconStyle} options={STYLES} />
          <div role="radiogroup" aria-label="Face" className="grid grid-cols-6 gap-2">
            {seeds.map((seed, i) => (
              <button
                key={seed}
                type="button"
                role="radio"
                aria-checked={seed === iconSeed}
                aria-label={`Face ${i + 1}`}
                onClick={() => setIconSeed(seed)}
                className={cn(
                  "rounded-xl border p-1.5 transition-colors hover:bg-raised",
                  seed === iconSeed && "border-primary bg-raised"
                )}
              >
                <KidAvatar child={{ name: "", iconSeed: seed, iconStyle }} className="aspect-square h-auto w-full" />
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          <SwitchRow
            label="Ask for a PIN"
            hint="Stops brothers and sisters opening it"
            checked={pinEnabled}
            onCheckedChange={setPinEnabled}
          />
          {pinEnabled && (
            <Field label={needsPin ? "PIN" : "New PIN"} hint={needsPin ? "4 to 8 digits" : "Leave empty to keep the current one"}>
              <PinInput value={pin} onValueChange={setPin} required={needsPin} />
            </Field>
          )}
        </div>

        <Button type="submit" disabled={!name.trim() || save.isPending}>
          {child ? "Save" : "Add child"}
        </Button>
      </form>
    </Modal>
  );
}
