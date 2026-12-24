"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** The picture children see. A few likely ones to tap, or any emoji from the keyboard. */
export function EmojiField({ value, onChange, picks }: { value: string; onChange: (value: string) => void; picks: string[] }) {
  return (
    <fieldset className="grid gap-2 text-sm">
      <legend className="mb-2 font-medium">Picture</legend>
      <div className="flex flex-wrap items-center gap-1.5">
        {picks.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={p === value}
            onClick={() => onChange(p === value ? "" : p)}
            className={cn(
              "grid size-9 place-items-center rounded-lg border text-lg transition-colors hover:bg-raised",
              p === value && "border-primary bg-raised"
            )}
          >
            {p}
          </button>
        ))}
        <Input
          aria-label="Another emoji"
          placeholder="Other"
          maxLength={8}
          value={picks.includes(value) ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          className="w-20"
        />
      </div>
    </fieldset>
  );
}
