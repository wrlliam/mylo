"use client";

import { CopyIcon, PlusIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useGqlMutation } from "@/lib/graphql/client";

export type GrownUp = { id: string; name: string; email: string };

export const copyLink = (link: string) =>
  navigator.clipboard.writeText(link).then(
    () => toast.success("Link copied"),
    () => toast.error("Could not copy. Select the link and copy it by hand")
  );

/** Who else can open the parent area. The first one started the family, and is the only one who can invite or remove others. */
export function GrownUps({ list, me }: { list: GrownUp[]; me: string }) {
  const [link, setLink] = useState("");
  const [removing, setRemoving] = useState<GrownUp | null>(null);
  const invite = useGqlMutation<void, { inviteGrownUp: string }>(`mutation { inviteGrownUp }`);
  const remove = useGqlMutation<{ userId: string }>(`mutation ($userId: String!) { removeGrownUp(userId: $userId) }`);
  const owner = list[0]?.id === me;
  const leaving = removing?.id === me;

  return (
    <div className="grid gap-4">
      <ul className="divide-y rounded-lg border bg-surface">
        {list.map((g, i) => (
          <li key={g.id} className="flex min-h-14 items-center justify-between gap-3 px-3 py-2 text-sm">
            <span className="min-w-0">
              <span className="block truncate font-medium">
                {g.name}
                {g.id === me && <span className="font-normal text-muted"> (you)</span>}
              </span>
              <span className="block truncate text-[13px] text-muted">{g.email}</span>
            </span>
            {i > 0 && (owner || g.id === me) && (
              <Button variant="outline" size="sm" onClick={() => setRemoving(g)}>
                {g.id === me ? "Leave" : "Remove"}
              </Button>
            )}
          </li>
        ))}
      </ul>
      {owner && link && (
        <div className="grid gap-2">
          <div className="flex gap-2">
            <Input readOnly value={link} aria-label="Invite link" className="font-mono" onFocus={(e) => e.target.select()} />
            <Button variant="outline" onClick={() => copyLink(link)}>
              <CopyIcon />
              Copy
            </Button>
          </div>
          <p className="text-[13px] text-muted">
            Send it to one person you trust. It works once, for 7 days, and lets them do everything you can do here except invite others
          </p>
        </div>
      )}
      {owner && (
        <Button
          variant="outline"
          className="justify-self-start"
          disabled={invite.isPending}
          onClick={() => invite.mutate(undefined, { onSuccess: (d) => setLink(`${window.location.origin}/join?code=${d.inviteGrownUp}`) })}
        >
          <PlusIcon />
          {link ? "Make a new link instead" : "Invite a grown-up"}
        </Button>
      )}
      <Confirm
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={leaving ? "Leave this family?" : `Remove ${removing?.name}?`}
        description={
          leaving
            ? "You can no longer open its parent area. To come back you need a new invite."
            : "They can no longer open the parent area. The family link still works for anyone who has it, so give each child a PIN if that worries you."
        }
        action={leaving ? "Leave" : "Remove"}
        onConfirm={() => remove.mutate({ userId: removing!.id })}
      />
    </div>
  );
}
