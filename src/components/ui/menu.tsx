"use client";

import { DotsHorizontalIcon } from "@radix-ui/react-icons";
import { DropdownMenu as M } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

/** The "…" button at the end of a row. */
export function RowMenu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <M.Root>
      <M.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label={label}>
          <DotsHorizontalIcon />
        </Button>
      </M.Trigger>
      <M.Portal>
        <M.Content
          align="end"
          sideOffset={4}
          className="z-50 min-w-44 rounded-xl border bg-surface p-1 shadow-lg shadow-black/5 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1"
        >
          {children}
        </M.Content>
      </M.Portal>
    </M.Root>
  );
}

export function MenuItem({ className, danger, ...props }: ComponentProps<typeof M.Item> & { danger?: boolean }) {
  return (
    <M.Item
      className={cn(
        "flex h-8 items-center gap-2 rounded-lg px-2 text-sm outline-none data-highlighted:bg-raised [&_svg]:text-muted",
        danger && "text-accent [&_svg]:text-accent",
        className
      )}
      {...props}
    />
  );
}
