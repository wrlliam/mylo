"use client";

import { use } from "react";
import { RowsLoading } from "@/components/app/page";
import { ScreenEditor } from "@/components/app/ScreenEditor";
import { useGql } from "@/lib/graphql/client";
import { CHILD_FIELDS, HISTORY_FIELDS, type Child, type KidChore, type KidReward, type Transaction } from "@/lib/types";

const EDITOR_QUERY = `query ($id: String!) {
  child(id: $id) { ${CHILD_FIELDS} }
  choresFor(childId: $id) { id title description icon pointValue requiresPhoto state }
  rewards { id title description icon pointCost pending }
  pointHistory(childId: $id) { ${HISTORY_FIELDS} }
}`;

export default function ScreenPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data } = useGql<{ child: Child; choresFor: KidChore[]; rewards: KidReward[]; pointHistory: Transaction[] }>(
    EDITOR_QUERY,
    { id }
  );
  if (!data) return <RowsLoading />;
  // Another age can mean another screen, so start over with it.
  return <ScreenEditor key={data.child.age} child={data.child} chores={data.choresFor} rewards={data.rewards} history={data.pointHistory} />;
}
