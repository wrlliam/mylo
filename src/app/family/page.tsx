import type { Metadata } from "next";
import { headers } from "next/headers";
import { FamilyPicker } from "@/components/family/FamilyPicker";
import { auth } from "@/lib/auth/server";

export const metadata: Metadata = { title: "Who's there?" };

export default async function FamilyPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  const familyId = (await searchParams).p ?? session?.user.id;
  return <FamilyPicker familyId={familyId} parentSignedIn={session?.user.id === familyId && !!session} />;
}
