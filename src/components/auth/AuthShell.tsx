import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/star";

/** Frame for the signed-out forms: one ruled column on a plain page. */
export function AuthShell({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md grid-rows-[1fr_auto_1fr] border-x bg-surface">
      <div className="p-8">
        <Link href="/" className="inline-block rounded-lg">
          <Logo />
        </Link>
      </div>
      <div className="border-y p-8">
        <h1 className="text-[28px] leading-9 font-medium tracking-tight">{title}</h1>
        <p className="mt-1 mb-8 text-secondary">{description}</p>
        {children}
      </div>
    </main>
  );
}
