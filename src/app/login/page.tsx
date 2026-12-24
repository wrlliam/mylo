import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ new?: string; join?: string }> }) {
  const { new: startNew, join } = await searchParams;
  return <LoginForm startNew={startNew !== undefined} next={join ? `/join?code=${encodeURIComponent(join)}` : "/app"} />;
}
