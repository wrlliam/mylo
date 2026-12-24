"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { Field, Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth/client";
import { emailRegex } from "@/lib/utils";
import { AuthShell } from "./AuthShell";
import { PasswordField, isStrongPassword } from "./PasswordField";

export function LoginForm({ startNew }: { startNew?: boolean }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [mode, setMode] = useState<"signin" | "signup">(startNew ? "signup" : "signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const isNew = mode === "signup";

  useEffect(() => {
    if (session) router.replace("/app");
  }, [session, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    // The server refuses a new account without agreedToTerms, see src/lib/auth/server.ts.
    const account = { email: email.trim(), password, name: name.trim() || email.split("@")[0], agreedToTerms: agreed };
    const { error } = isNew
      ? await authClient.signUp.email(account)
      : await authClient.signIn.email({ email: email.trim(), password });
    if (error) {
      toast.error(error.message ?? "That did not work. Try again");
      setBusy(false);
    } else {
      router.replace("/app");
    }
  }

  async function forgot() {
    if (!emailRegex.test(email)) return toast.error("Type your email first, then ask for a reset");
    const { error } = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
    if (error) toast.error(error.message ?? "That did not work. Try again");
    else toast.success("If that address has an account, a reset link is on its way");
  }

  return (
    <AuthShell
      title={isNew ? "Set up your family" : "Sign in"}
      description={isNew ? "One account for the parents. Kids do not need an email" : "To your family's chore chart"}
    >
      <Segmented
        label="Sign in or create an account"
        value={mode}
        onValueChange={setMode}
        options={[
          { value: "signin", label: "Sign in" },
          { value: "signup", label: "Create account" },
        ]}
        className="mb-6"
      />
      {/* Password managers judge a form once. The key gives each mode its own, so one offers the saved password and the other a strong new one. */}
      <form key={mode} onSubmit={submit} className="grid gap-5">
        {isNew && (
          <Field label="Your name">
            <Input name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
        )}
        <Field label="Email">
          <Input
            type="email"
            name="username"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <PasswordField value={password} onValueChange={setPassword} isNew={isNew} />
        {isNew && (
          <label className="flex items-start gap-3 text-sm leading-5 text-secondary">
            <input
              type="checkbox"
              required
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 size-4 shrink-0 accent-primary"
            />
            <span>
              I am 18 or older, I agree to the <LegalLink href="/terms">terms of service</LegalLink> and I have read the{" "}
              <LegalLink href="/privacy">privacy policy</LegalLink>
            </span>
          </label>
        )}
        <Button type="submit" size="lg" disabled={busy || (isNew && !isStrongPassword(password))}>
          {isNew ? "Create account" : "Sign in"}
        </Button>
        {!isNew && (
          <Button variant="ghost" size="sm" onClick={forgot} className="justify-self-center">
            Forgot your password?
          </Button>
        )}
      </form>
    </AuthShell>
  );
}

/** In a new tab, so what is already typed stays. */
function LegalLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} target="_blank" className="rounded text-foreground underline underline-offset-4">
      {children}
    </Link>
  );
}
