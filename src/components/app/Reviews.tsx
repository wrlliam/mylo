"use client";

import { CheckIcon, Cross2Icon } from "@radix-ui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { KidAvatar, type AvatarOf } from "@/components/kid-avatar";
import { Star } from "@/components/star";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { useGqlMutation } from "@/lib/graphql/client";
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
  onReview,
}: {
  child: AvatarOf;
  title: string;
  meta: string;
  points: number;
  photoUrl?: string;
  busy?: boolean;
  onReview: (approved: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={cn(row, "relative", photoUrl && "transition-colors duration-150 hover:bg-raised")}
    >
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

const answer = (yes: string, no: string) => (v: { approved: boolean }) => (v.approved ? yes : no);

export function Reviews({
  items,
  empty,
}: {
  items: { children: Child[]; completions: Completion[]; redemptions: Redemption[] };
  empty: ReactNode;
}) {
  const reviewChore = useGqlMutation<{ id: string; approved: boolean }>(
    `mutation ($id: String!, $approved: Boolean!) { reviewChoreCompletion(id: $id, approved: $approved) { id } }`,
    answer("Approved, points added", "Sent back for another go")
  );
  const reviewReward = useGqlMutation<{ id: string; approved: boolean }>(
    `mutation ($id: String!, $approved: Boolean!) { reviewRewardRedemption(id: $id, approved: $approved) { id } }`,
    answer("Approved, points taken", "Turned down, points kept")
  );
  const child = (id: string) => items.children.find((c) => c.id === id)!;

  if (items.completions.length + items.redemptions.length === 0) return empty;
  return (
    <ul className="divide-y border-b">
      <AnimatePresence initial={false}>
        {items.completions.map((c) => (
          <ReviewRow
            key={c.id}
            child={child(c.childId)}
            title={c.choreTitle}
            meta={`finished ${timeAgo(c.submittedAt)}`}
            points={c.chorePoints}
            photoUrl={c.photoUrl}
            busy={reviewChore.isPending}
            onReview={(approved) => reviewChore.mutate({ id: c.id, approved })}
          />
        ))}
        {items.redemptions.map((r) => (
          <ReviewRow
            key={r.id}
            child={child(r.childId)}
            title={r.rewardTitle}
            meta={`asked ${timeAgo(r.redeemedAt)}`}
            points={-r.pointsSpent}
            busy={reviewReward.isPending}
            onReview={(approved) => reviewReward.mutate({ id: r.id, approved })}
          />
        ))}
      </AnimatePresence>
    </ul>
  );
}
