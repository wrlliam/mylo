"use client";

import { KidAvatar } from "@/components/kid-avatar";
import type { Child } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Tick one or more children. */
export function ChildPicker({ childList, value, onChange }: { childList: Child[]; value: string[]; onChange: (ids: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {childList.map((c) => {
        const on = value.includes(c.id);
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((id) => id !== c.id) : [...value, c.id])}
            className={cn(
              "flex h-9 items-center gap-2 rounded-lg border pr-3 pl-1.5 text-sm transition-colors hover:bg-raised",
              on && "border-primary bg-raised"
            )}
          >
            <KidAvatar child={c} className="size-6 rounded-md" />
            {c.name}
          </button>
        );
      })}
    </div>
  );
}
