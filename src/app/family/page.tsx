import type { Metadata } from "next";
import { headers } from "next/headers";
import { FamilyPicker } from "@/components/family/FamilyPicker";
import { auth } from "@/lib/auth/server";
import { familyOf } from "@/lib/family";

export const metadata: Metadata = { title: "Who's there?" };

export default async function FamilyPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  const own = session ? await familyOf(session.user.id) : undefined;
  const familyId = (await searchParams).p ?? own;
  return <FamilyPicker familyId={familyId} parentSignedIn={!!session && own === familyId} />;
}
