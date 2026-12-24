"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { use } from "react";
import { toast } from "sonner";
import { KidScreen, type KidTab } from "@/components/child/KidScreen";
import { gqlFetch, useGql, useGqlMutation, useLockParentArea } from "@/lib/graphql/client";
import type { Screen } from "@/lib/screen";
import { CHILD_FIELDS, HISTORY_FIELDS, type Child, type KidChore, type KidReward, type Transaction } from "@/lib/types";

const KID_QUERY = `query {
  myProfile { parentId ${CHILD_FIELDS} }
  availableChores { id title description icon pointValue requiresPhoto state }
  availableRewards { id title description icon pointCost pending }
  myPointHistory { ${HISTORY_FIELDS} }
}`;

type KidData = {
  myProfile: Child & { parentId: string };
  availableChores: KidChore[];
  availableRewards: KidReward[];
  myPointHistory: Transaction[];
};

async function uploadPhoto(photo: File): Promise<string> {
  const response = await fetch("/api/photos", { method: "POST", headers: { "Content-Type": photo.type }, body: photo });
  const json = await response.json();
  if (!json.ok) {
    toast.error(json.message);
    throw new Error(json.message);
  }
  return json.data.url;
}

export default function ChildPage({ params }: { params: Promise<{ tab?: string[] }> }) {
  const tab = (use(params).tab?.[0] ?? "chores") as KidTab; // KidScreen falls back to chores for anything unknown
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, error } = useGql<KidData>(KID_QUERY);
  useLockParentArea();
  const submit = useGqlMutation<{ choreId: string; photoUrl?: string }>(
    `mutation ($choreId: String!, $photoUrl: String) { submitChoreCompletion(choreId: $choreId, photoUrl: $photoUrl) { id } }`
  );
  const redeem = useGqlMutation<{ rewardId: string }>(
    `mutation ($rewardId: String!) { requestRewardRedemption(rewardId: $rewardId) { id } }`
  );

  if (error) return <p className="grid h-dvh place-items-center text-secondary">Could not load your chores. Try again in a moment</p>;
  if (!data) return <div className="h-dvh" aria-busy />;

  const { myProfile: child } = data;
  return (
    <div className="h-dvh">
      <KidScreen
        child={child}
        screen={JSON.parse(child.screen) as Screen}
        chores={data.availableChores}
        rewards={data.availableRewards}
        history={data.myPointHistory}
        tab={tab}
        onTab={(t) => router.push(t === "chores" ? "/child" : `/child/${t}`)}
        onDone={async (chore, photo) =>
          submit.mutateAsync({ choreId: chore.id, photoUrl: photo && (await uploadPhoto(photo)) })
        }
        onRedeem={(reward) => redeem.mutateAsync({ rewardId: reward.id })}
        onExit={async () => {
          await gqlFetch(`mutation { childLogout }`);
          queryClient.clear(); // the next child must not see this one's data
          router.push(`/family?p=${child.parentId}`);
        }}
      />
    </div>
  );
}
