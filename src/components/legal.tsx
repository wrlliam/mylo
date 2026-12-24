import Link from "next/link";
import type { ReactNode } from "react";
import { LegalLinks } from "@/components/legal-links";
import { Logo } from "@/components/star";
import { env } from "@/env";

/** Frame for the terms and the privacy policy: one ruled reading column. */
export function LegalPage({ title, updated, intro, children }: { title: string; updated: string; intro: string; children: ReactNode }) {
  return (
    <div className="mx-auto min-h-dvh max-w-3xl bg-surface sm:border-x">
      <header className="flex h-16 items-center border-b px-5 sm:px-8">
        <Link href="/" className="rounded-lg">
          <Logo />
        </Link>
      </header>
      <main>
        <div className="border-b px-5 py-12 sm:px-8">
          <h1 className="text-[34px] leading-10 font-medium tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted">Last changed {updated}</p>
          <p className="mt-6 max-w-prose text-[17px] leading-7 text-secondary">{intro}</p>
        </div>
        {children}
      </main>
      <LegalLinks className="px-5 py-6 sm:px-8" />
    </div>
  );
}

export function Clause({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-b px-5 py-8 sm:px-8">
      <h2 className="text-lg font-medium">{title}</h2>
      <div className="mt-2 grid max-w-prose gap-3 leading-6 text-secondary [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

/** "write to ..." with the address from CONTACT_EMAIL, or without one when it is not set. */
export function WriteToUs() {
  if (!env.CONTACT_EMAIL) return <>write to the person who runs this Mylo</>;
  return (
    <>
      write to{" "}
      <a href={`mailto:${env.CONTACT_EMAIL}`} className="text-foreground underline underline-offset-4">
        {env.CONTACT_EMAIL}
      </a>
    </>
  );
}
