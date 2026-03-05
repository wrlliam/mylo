import { Suspense } from "react";
import ChildSelector from "@/components/family/ChildSelector";

export default function FamilyPage({
  searchParams,
}: {
  searchParams: Promise<{ p?: string }>;
}) {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
      <FamilyPageInner searchParams={searchParams} />
    </Suspense>
  );
}

async function FamilyPageInner({
  searchParams,
}: {
  searchParams: Promise<{ p?: string }>;
}) {
  const params = await searchParams;
  const parentId = params.p;

  if (!parentId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">No family selected.</p>
      </div>
    );
  }

  return <ChildSelector parentId={parentId} />;
}
