"use client";

import { CheckIcon, ChevronDownIcon } from "@radix-ui/react-icons";
import { Select as S, Switch as Sw, ToggleGroup } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { control } from "./input";

type Option<V extends string> = { value: V; label: ReactNode };

export function Select<V extends string>({
  value,
  onValueChange,
  options,
  label,
  className,
}: {
  value: V;
  onValueChange: (value: V) => void;
  options: Option<V>[];
  label: string;
  className?: string;
}) {
  return (
    <S.Root value={value} onValueChange={onValueChange}>
      <S.Trigger aria-label={label} className={cn(control, "flex items-center justify-between gap-2 text-left", className)}>
        <S.Value />
        <S.Icon className="text-muted">
          <ChevronDownIcon />
        </S.Icon>
      </S.Trigger>
      <S.Portal>
        <S.Content
          position="popper"
          sideOffset={4}
          className="z-50 min-w-(--radix-select-trigger-width) rounded-xl border bg-surface p-1 shadow-lg shadow-black/5 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1"
        >
          <S.Viewport>
            {options.map((o) => (
              <S.Item
                key={o.value}
                value={o.value}
                className="flex h-8 cursor-pointer items-center justify-between gap-6 rounded-lg px-2 text-sm outline-none data-highlighted:bg-raised"
              >
                <S.ItemText>{o.label}</S.ItemText>
                <S.ItemIndicator>
                  <CheckIcon />
                </S.ItemIndicator>
              </S.Item>
            ))}
          </S.Viewport>
        </S.Content>
      </S.Portal>
    </S.Root>
  );
}

/** One choice out of a few, all visible. */
export function Segmented<V extends string>({
  value,
  onValueChange,
  options,
  label,
  className,
}: {
  value: V | "";
  onValueChange: (value: V) => void;
  options: Option<V>[];
  label: string;
  className?: string;
}) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      onValueChange={(v) => v && onValueChange(v as V)}
      className={cn("flex h-9 rounded-lg border bg-raised p-0.5", className)}
    >
      {options.map((o) => (
        <ToggleGroup.Item
          key={o.value}
          value={o.value}
          className="flex flex-1 items-center justify-center gap-2 rounded-md px-3 text-[13px] font-medium whitespace-nowrap text-secondary transition-colors duration-150 hover:text-foreground data-[state=on]:bg-surface data-[state=on]:text-foreground data-[state=on]:ring-1 data-[state=on]:ring-border"
        >
          {o.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

export function SwitchRow({
  label,
  hint,
  checked,
  onCheckedChange,
  disabled,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="flex items-center justify-between gap-4 text-sm">
      <span>
        <span className="font-medium">{label}</span>
        {hint && <span className="block text-[13px] text-muted">{hint}</span>}
      </span>
      <Sw.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className="h-5 w-9 shrink-0 rounded-full bg-muted/40 p-0.5 transition-colors duration-150 disabled:opacity-50 data-[state=checked]:bg-primary"
      >
        <Sw.Thumb className="block size-4 rounded-full bg-white transition-transform duration-150 data-[state=checked]:translate-x-4" />
      </Sw.Root>
    </label>
  );
}
