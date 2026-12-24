"use client";

import { Empty, PageHeader, RowsLoading, Section } from "@/components/app/page";
import { Reviews } from "@/components/app/Reviews";
import { useGql } from "@/lib/graphql/client";
import { CHILD_FIELDS, COMPLETION_FIELDS, REDEMPTION_FIELDS, type Child, type Completion, type Redemption } from "@/lib/types";

export default function ApprovalsPage() {
  const { data } = useGql<{ children: Child[]; pendingCompletions: Completion[]; pendingRedemptions: Redemption[] }>(
    `query {
      children { ${CHILD_FIELDS} }
      pendingCompletions { ${COMPLETION_FIELDS} }
      pendingRedemptions { ${REDEMPTION_FIELDS} }
    }`
  );
  return (
    <>
      <PageHeader title="Approvals" />
      <div className="flex-1 xl:grid xl:grid-cols-2">
        <Section title="Finished chores" aside={data?.pendingCompletions.length} className="xl:border-r">
          {data ? (
            <Reviews
              items={{ children: data.children, completions: data.pendingCompletions, redemptions: [] }}
              empty={<Empty title="No chores to check" />}
            />
          ) : (
            <RowsLoading />
          )}
        </Section>
        <Section title="Reward requests" aside={data?.pendingRedemptions.length}>
          {data ? (
            <Reviews
              items={{ children: data.children, completions: [], redemptions: data.pendingRedemptions }}
              empty={<Empty title="Nobody is asking for a reward" />}
            />
          ) : (
            <RowsLoading />
          )}
        </Section>
      </div>
    </>
  );
}
