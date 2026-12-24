"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordField, isStrongPassword } from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";

function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  if (!token) {
    return (
      <AuthShell title="This link has expired" description="Reset links work once, for an hour">
        <Button asChild>
          <Link href="/login">Ask for a new one</Link>
        </Button>
      </AuthShell>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await authClient.resetPassword({ newPassword: password, token: token! });
    setBusy(false);
    if (error) return toast.error(error.message ?? "That did not work. Ask for a new link");
    toast.success("Password changed. Sign in with the new one");
    router.replace("/login");
  }

  return (
    <AuthShell title="Choose a new password" description="You will use it the next time you sign in">
      <form onSubmit={submit} className="grid gap-5">
        <PasswordField label="New password" value={password} onValueChange={setPassword} isNew />
        <Button type="submit" size="lg" disabled={busy || !isStrongPassword(password)}>
          Save password
        </Button>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
