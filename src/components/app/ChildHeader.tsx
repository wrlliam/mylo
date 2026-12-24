"use client";

import { ChevronRightIcon, Pencil1Icon } from "@radix-ui/react-icons";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { KidAvatar } from "@/components/kid-avatar";
import { Star } from "@/components/star";
import { Button } from "@/components/ui/button";
import type { Child } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ChildDialog } from "./ChildDialog";
import { PageHeader } from "./page";

/** The top of every page about one child: who it is, the way back, and tabs to their other page. */
export function ChildHeader({ child, page, children }: { child: Child; page: "points" | "screen"; children?: ReactNode }) {
  const [editing, setEditing] = useState(false);
  const home = `/app/children/${child.id}`;
  const tabs = [
    { id: "points", href: home, label: "Points" },
    { id: "screen", href: `${home}/screen`, label: `${child.name}'s screen` },
  ];
  return (
    <>
      <PageHeader
        title={
          <>
            <Link href="/app/children" className="rounded text-sm font-normal text-muted hover:text-foreground">
              Children
            </Link>
            <ChevronRightIcon aria-hidden className="-mx-1 shrink-0 text-muted" />
            <KidAvatar child={child} />
            <span className="truncate">{child.name}</span>
            <span className="flex items-center gap-1.5 font-mono text-sm font-normal tabular-nums">
              {child.pointBalance}
              <Star className="size-3.5" />
            </span>
          </>
        }
      >
        <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
          <Pencil1Icon />
          Name, age, face
        </Button>
        {children}
      </PageHeader>
      <nav aria-label={`Pages about ${child.name}`} className="flex shrink-0 gap-6 border-b bg-surface px-4 sm:px-6">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={t.href}
            aria-current={t.id === page ? "page" : undefined}
            className={cn(
              "-mb-px flex h-11 items-center border-b-2 text-sm transition-colors",
              t.id === page ? "border-primary font-medium" : "border-transparent text-secondary hover:text-foreground"
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {editing && <ChildDialog child={child} onClose={() => setEditing(false)} />}
    </>
  );
}
