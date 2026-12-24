"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ParentPinForm } from "@/components/app/ParentPinForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { useGql } from "@/lib/graphql/client";

export default function SetupPinPage() {
  const router = useRouter();
  const { data } = useGql<{ parentPinStatus: boolean }>(`query { parentPinStatus }`);

  useEffect(() => {
    if (data?.parentPinStatus) router.replace("/app");
  }, [data, router]);

  return (
    <AuthShell
      title="Set a parent PIN"
      description="The kids' screen asks for it before going to the parent area on a shared device"
    >
      <ParentPinForm hasPin={false} action="Continue" />
    </AuthShell>
  );
}
