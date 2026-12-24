import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { JoinButton } from "@/components/auth/JoinButton";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth/server";
import { invitedBy } from "@/lib/family";

export const metadata: Metadata = { title: "Join a family", referrer: "no-referrer", robots: { index: false } };

/** Where an invite from Settings leads. Whoever opens it needs their own account first. */
export default async function JoinPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const code = String((await searchParams).code ?? "");
  const [name, session] = await Promise.all([invitedBy(code), auth.api.getSession({ headers: await headers() })]);

  if (!name) {
    return (
      <AuthShell title="This invite does not work" description="It was used already, or it is older than 7 days. Ask for a new link">
        <Button size="lg" variant="outline" asChild className="w-full">
          <Link href="/">To the start page</Link>
        </Button>
      </AuthShell>
    );
  }
  if (session?.session.locked) {
    return (
      <AuthShell
        title={`${name} invited you`}
        description="This device is with the kids right now. Open the parent area with your PIN, then open this link again"
      >
        <Button size="lg" asChild className="w-full">
          <Link href="/family">Go there</Link>
        </Button>
      </AuthShell>
    );
  }
  const login = `/login?join=${encodeURIComponent(code)}`;
  return (
    <AuthShell
      title={`${name} invited you`}
      description="To look after their family's chores together. You see and change the same children, chores and rewards"
    >
      {session ? (
        <JoinButton code={code} email={session.user.email} />
      ) : (
        <div className="grid gap-2">
          <Button size="lg" asChild>
            <Link href={`${login}&new`}>Create an account</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href={login}>I already have one</Link>
          </Button>
        </div>
      )}
    </AuthShell>
  );
}
