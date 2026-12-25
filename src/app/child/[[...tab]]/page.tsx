"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { toast } from "sonner";
import { KidScreen, type KidTab } from "@/components/child/KidScreen";
import { earnedBadges, type Stats } from "@/lib/badges";
import type { Outfit } from "@/lib/buddy";
import { gqlFetch, useGql, useGqlMutation, useLockParentArea } from "@/lib/graphql/client";
import type { Face } from "@/lib/faces";
import type { Look, Screen } from "@/lib/screen";
import {
  CHILD_FIELDS, HISTORY_FIELDS, KID_CHORE_FIELDS, STATS_FIELDS, TEAM_FIELDS,
  type Child, type KidChore, type KidReward, type OtherTurn, type TeamGoal, type Transaction,
} from "@/lib/types";

const KID_QUERY = `query {
  myProfile { parentId ${CHILD_FIELDS} }
  availableChores { ${KID_CHORE_FIELDS} }
  otherTurns { id title turn }
  availableRewards { id title description icon pointCost pending }
  myPointHistory { ${HISTORY_FIELDS} }
  myStats { ${STATS_FIELDS} }
  myTeamGoal { ${TEAM_FIELDS} }
}`;

type KidData = {
  myProfile: Child & { parentId: string };
  availableChores: KidChore[];
  otherTurns: OtherTurn[];
  availableRewards: KidReward[];
  myPointHistory: Transaction[];
  myStats: Stats;
  myTeamGoal: TeamGoal | null;
};

/** Draws the photo again, smaller. That leaves out where it was taken and with what. */
async function redraw(photo: File): Promise<Blob> {
  const url = URL.createObjectURL(photo);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail()), "image/jpeg", 0.85));
  } catch {
    const message = "That is not a photo we can read. Try another one";
    toast.error(message);
    throw new Error(message);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function uploadPhoto(photo: File): Promise<string> {
  const response = await fetch("/api/photos", {
    method: "POST",
    headers: { "Content-Type": "image/jpeg" },
    body: await redraw(photo),
  });
  const json = await response.json();
  if (!json.ok) {
    toast.error(json.message);
    throw new Error(json.message);
  }
  return json.data.url;
}

/** Badges earned since this child last opened the badges page on this device. */
function useNewBadges(childId: string | undefined, earned: number, looking: boolean) {
  const key = `mylo-badges-${childId}`;
  useEffect(() => {
    if (childId && looking) localStorage.setItem(key, String(earned));
  }, [childId, looking, key, earned]);
  return childId && !looking ? Math.max(0, earned - Number(localStorage.getItem(key))) : 0;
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

  const addToTeam = useGqlMutation<{ id: string; points: number }>(
    `mutation ($id: String!, $points: Int!) { addToTeamGoal(id: $id, points: $points) }`
  );
  const setGoal = useGqlMutation<{ rewardId: string | null }>(`mutation ($rewardId: String) { setMyGoal(rewardId: $rewardId) }`);
  const newBadges = useNewBadges(data?.myProfile.id, data ? earnedBadges(data.myStats).length : 0, tab === "badges");

  // Shown at once, until the saved version is back.
  const [picked, setPicked] = useState<{ look?: Look; me?: Partial<Face & Outfit> }>({});
  const change = useGqlMutation<{ look?: string } & Partial<Face & Outfit>>(
    `mutation ($look: String, $iconSeed: String, $iconStyle: String, $buddyHat: String, $buddyItem: String) {
      updateMyLook(look: $look, iconSeed: $iconSeed, iconStyle: $iconStyle, buddyHat: $buddyHat, buddyItem: $buddyItem) { id }
    }`
  );
  const changeMe = (part: Partial<Face & Outfit>) => {
    setPicked((p) => ({ ...p, me: { ...p.me, ...part } }));
    change.mutate(part, settle);
  };
  const settle = { onSettled: () => setPicked({}) };

  if (error) return <p className="grid h-dvh place-items-center text-secondary">Could not load your chores. Try again in a moment</p>;
  if (!data) return <div className="h-dvh" aria-busy />;

  const { myProfile: child } = data;
  return (
    <div className="h-dvh">
      <KidScreen
        child={{ ...child, ...picked.me }}
        screen={{ ...(JSON.parse(child.screen) as Screen), ...picked.look }}
        chores={data.availableChores}
        rewards={data.availableRewards}
        history={data.myPointHistory}
        others={data.otherTurns}
        stats={data.myStats}
        newBadges={newBadges}
        team={data.myTeamGoal}
        tab={tab}
        onTab={(t) => router.push(t === "chores" ? "/child" : `/child/${t}`)}
        onDone={async (chore, photo) =>
          submit.mutateAsync({ choreId: chore.id, photoUrl: photo && (await uploadPhoto(photo)) })
        }
        onRedeem={(reward) => redeem.mutateAsync({ rewardId: reward.id })}
        onGoal={(rewardId) => setGoal.mutate({ rewardId })}
        onTeam={(points) => addToTeam.mutateAsync({ id: data.myTeamGoal!.id, points })}
        onLook={
          child.kidLook
            ? (look) => {
                setPicked((p) => ({ ...p, look }));
                change.mutate({ look: JSON.stringify(look) }, settle);
              }
            : undefined
        }
        onFace={changeMe}
        onWear={changeMe}
        onExit={async () => {
          await gqlFetch(`mutation { childLogout }`);
          queryClient.clear(); // the next child must not see this one's data
          router.push(`/family?p=${child.parentId}`);
        }}
      />
    </div>
  );
}
