import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  return <LoginForm startNew={(await searchParams).new !== undefined} />;
}
