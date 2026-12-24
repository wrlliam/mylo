"use client";

import { CheckIcon, Cross2Icon } from "@radix-ui/react-icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { KidAvatar, type AvatarOf } from "@/components/kid-avatar";
import { Star } from "@/components/star";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { gqlFetch } from "@/lib/graphql/client";
import type { Child, Completion, Redemption } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";
import { row } from "./page";

/** One thing waiting for a parent's yes or no. With a photo, the whole row opens it. */
export function ReviewRow({
  child,
  title,
  meta,
  points,
  photoUrl,
  busy,
  picked,
  onPick,
  onReview,
}: {
  child: AvatarOf;
  title: string;
  meta: string;
  points: number;
  photoUrl?: string;
  busy?: boolean;
  picked?: boolean;
  /** Without this the row has no box to tick. */
  onPick?: (picked: boolean) => void;
  onReview: (approved: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={cn(row, "relative gap-3 sm:gap-4", photoUrl && "transition-colors duration-150 hover:bg-raised")}
    >
      {onPick && (
        <label className="relative z-10 -m-3 cursor-pointer p-3">
          <input
            type="checkbox"
            aria-label={`Select ${title}, ${child.name}`}
            checked={picked}
            disabled={busy}
            onChange={(e) => onPick(e.target.checked)}
            className="block size-4 accent-primary"
          />
        </label>
      )}
      <KidAvatar child={child} className="size-9" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="truncate font-medium">{title}</p>
        <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
          <span>{child.name}</span>
          <span>{meta}</span>
          <span className="inline-flex items-center gap-1 font-mono text-[12px] text-star-ink tabular-nums">
            {points > 0 ? `+${points}` : `−${-points}`}
            <Star className="size-3" />
          </span>
        </p>
      </div>
      {photoUrl && (
        <>
          {/* The ::after covers the row, so a click anywhere on it lands on this button. */}
          <button
            type="button"
            aria-label={`Open the photo of ${title}`}
            onClick={() => setOpen(true)}
            className="shrink-0 cursor-pointer rounded-lg after:absolute after:inset-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- private photo, must not go through the optimiser */}
            <img src={photoUrl} alt="" className="size-11 rounded-lg border object-cover" />
          </button>
          <Modal open={open} onOpenChange={setOpen} title={title} description={`${child.name} ${meta}`} className="max-w-4xl">
            {/* eslint-disable-next-line @next/next/no-img-element -- same as above */}
            <img src={photoUrl} alt={`Photo of ${title}`} className="mx-auto max-h-[calc(100dvh-180px)] rounded-lg" />
          </Modal>
        </>
      )}
      <div className="relative z-10 flex shrink-0 gap-1.5">
        <Button variant="outline" size="icon" disabled={busy} aria-label={`Send back ${title}`} onClick={() => onReview(false)}>
          <Cross2Icon />
        </Button>
        <Button size="icon" disabled={busy} aria-label={`Approve ${title}`} onClick={() => onReview(true)}>
          <CheckIcon />
        </Button>
      </div>
    </motion.li>
  );
}

type Waiting = { id: string; kind: "chore" | "reward"; child: Child; title: string; meta: string; points: number; photoUrl?: string };

const REVIEW = {
  chore: {
    mutation: `mutation ($id: String!, $approved: Boolean!) { reviewChoreCompletion(id: $id, approved: $approved) { id } }`,
    yes: "Approved, points added",
    no: "Sent back for another go",
  },
  reward: {
    mutation: `mutation ($id: String!, $approved: Boolean!) { reviewRewardRedemption(id: $id, approved: $approved) { id } }`,
    yes: "Approved, points taken",
    no: "Turned down, points kept",
  },
};

/** Answers one or many, and says once how it went. What did not go through stays in the list. */
function useReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ items, approved }: { items: Waiting[]; approved: boolean }) => {
      const failed: string[] = [];
      // One by one and in order: chores come first, so the points they bring can pay for a reward.
      for (const { id, kind, title } of items) {
        await gqlFetch(REVIEW[kind].mutation, { id, approved }).catch((e: Error) => failed.push(`${title}: ${e.message}`));
      }
      return failed;
    },
    onSuccess: (failed, { items, approved }) => {
      const done = items.length - failed.length;
      if (items.length === 1 && done) toast.success(REVIEW[items[0].kind][approved ? "yes" : "no"]);
      else if (done) toast.success(`${done} ${approved ? "approved" : "sent back"}`);
      if (failed.length) toast.error(items.length === 1 ? failed[0] : `${failed.length} did not go through. ${failed[0]}`);
      return queryClient.invalidateQueries();
    },
  });
}

export function Reviews({
  items,
  empty,
}: {
  items: { children: Child[]; completions: Completion[]; redemptions: Redemption[] };
  empty: ReactNode;
}) {
  const review = useReview();
  const [ticked, setTicked] = useState<string[]>([]);
  const child = (id: string) => items.children.find((c) => c.id === id)!;
  const waiting: Waiting[] = [
    ...items.completions.map((c) => ({
      id: c.id,
      kind: "chore" as const,
      child: child(c.childId),
      title: c.choreTitle,
      meta: `finished ${timeAgo(c.submittedAt)}`,
      points: c.chorePoints,
      photoUrl: c.photoUrl,
    })),
    ...items.redemptions.map((r) => ({
      id: r.id,
      kind: "reward" as const,
      child: child(r.childId),
      title: r.rewardTitle,
      meta: `asked ${timeAgo(r.redeemedAt)}`,
      points: -r.pointsSpent,
    })),
  ];
  const picked = waiting.filter((w) => ticked.includes(w.id)); // what was answered is no longer in here
  const many = waiting.length > 1;

  if (waiting.length === 0) return empty;
  return (
    <>
      {many && (
        <div className="sticky top-0 z-20 flex min-h-12 items-center justify-between gap-3 border-b bg-surface px-4 sm:px-6">
          <label className="flex cursor-pointer items-center gap-3 py-3 text-sm sm:gap-4">
            <input
              type="checkbox"
              ref={(el) => {
                if (el) el.indeterminate = picked.length > 0 && picked.length < waiting.length;
              }}
              checked={picked.length === waiting.length}
              disabled={review.isPending}
              onChange={(e) => setTicked(e.target.checked ? waiting.map((w) => w.id) : [])}
              className="size-4 shrink-0 accent-primary"
            />
            Select all
          </label>
          {picked.length > 0 && (
            <div className="flex gap-1.5">
              <Button variant="outline" size="sm" disabled={review.isPending} onClick={() => review.mutate({ items: picked, approved: false })}>
                Send back {picked.length}
              </Button>
              <Button size="sm" disabled={review.isPending} onClick={() => review.mutate({ items: picked, approved: true })}>
                Approve {picked.length}
              </Button>
            </div>
          )}
        </div>
      )}
      <ul className="divide-y border-b">
        <AnimatePresence initial={false}>
          {waiting.map((w) => (
            <ReviewRow
              key={w.id}
              child={w.child}
              title={w.title}
              meta={w.meta}
              points={w.points}
              photoUrl={w.photoUrl}
              busy={review.isPending}
              picked={ticked.includes(w.id)}
              onPick={many ? (on) => setTicked(on ? [...ticked, w.id] : ticked.filter((id) => id !== w.id)) : undefined}
              onReview={(approved) => review.mutate({ items: [w], approved })}
            />
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
