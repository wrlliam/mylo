"use client";

import { use } from "react";
import { RowsLoading } from "@/components/app/page";
import { ScreenEditor } from "@/components/app/ScreenEditor";
import type { Stats } from "@/lib/badges";
import { useGql } from "@/lib/graphql/client";
import {
  CHILD_FIELDS, HISTORY_FIELDS, KID_CHORE_FIELDS, STATS_FIELDS, TEAM_FIELDS,
  type Child, type KidChore, type KidReward, type TeamGoal, type Transaction,
} from "@/lib/types";

const EDITOR_QUERY = `query ($id: String!) {
  child(id: $id) { ${CHILD_FIELDS} }
  choresFor(childId: $id) { ${KID_CHORE_FIELDS} }
  rewards { id title description icon pointCost pending }
  pointHistory(childId: $id) { ${HISTORY_FIELDS} }
  statsFor(childId: $id) { ${STATS_FIELDS} }
  teamGoal { ${TEAM_FIELDS} }
}`;

export default function ScreenPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data } = useGql<{
    child: Child;
    choresFor: KidChore[];
    rewards: KidReward[];
    pointHistory: Transaction[];
    statsFor: Stats;
    teamGoal: TeamGoal | null;
  }>(EDITOR_QUERY, { id });
  if (!data) return <RowsLoading />;
  // Another age can mean another screen, so start over with it.
  return (
    <ScreenEditor
      key={data.child.age}
      child={data.child}
      chores={data.choresFor}
      rewards={data.rewards}
      history={data.pointHistory}
      stats={data.statsFor}
      team={data.teamGoal}
    />
  );
}
