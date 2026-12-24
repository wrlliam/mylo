import { ArrowRightIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { Demo, Room3D } from "@/components/landing/Demo";
import { Faq } from "@/components/landing/Faq";
import { LegalLinks } from "@/components/legal-links";
import { Logo } from "@/components/star";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    title: "Child profiles",
    body: "Each child picks a face and keeps their own points. Add a PIN if brothers and sisters get curious.",
  },
  {
    title: "Chores that fit",
    body: "Give a chore to one child, an age range or everyone. Once, daily, weekly or monthly. Ask for a photo, or trust them and skip the check.",
  },
  {
    title: "Rewards you agreed on",
    body: "You decide what points buy and how often. Nothing is spent until you say yes.",
  },
];

const STEPS = [
  { title: "Create your family", body: "Sign up and add your children. Their age picks a screen that suits them." },
  { title: "Set up chores", body: "Give each one a picture, some points and a rhythm." },
  { title: "Open it on the family tablet", body: "Use your family link once. Kids tap their face, no email needed." },
  { title: "Check and reward", body: "Approve what is done and answer reward requests from your own phone." },
];

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-6xl bg-surface sm:border-x">
      <header className="flex h-16 items-center justify-between border-b px-5 sm:px-8">
        <Logo />
        <Button variant="ghost" size="sm" asChild>
          <Link href="/login">Sign in</Link>
        </Button>
      </header>

      <main>
        <section className="border-b">
          <div className="grid grid-cols-1 lg:h-[640px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
            <div className="grid content-center gap-6 px-5 pt-14 pb-6 sm:px-8 lg:py-16">
              <h1 className="text-[44px] leading-[1.04] font-medium tracking-[-0.03em] text-balance sm:text-[60px]">
                The chore chart that grows up with them
              </h1>
              <p className="max-w-md text-[17px] leading-7 text-secondary">
                Kids tick off chores on the family tablet. You approve them, and points turn into rewards you agreed on.
              </p>
              <Button size="lg" asChild className="justify-self-start">
                <Link href="/login?new">
                  Create your family
                  <ArrowRightIcon />
                </Link>
              </Button>
            </div>
            <div className="h-[460px] lg:h-full">
              <Room3D />
            </div>
          </div>
          <Demo />
        </section>

        <section aria-label="Features" className="grid divide-y border-b md:grid-cols-3 md:divide-x md:divide-y-0">
          {FEATURES.map((f) => (
            <div key={f.title} className="px-5 py-10 sm:px-8">
              <h2 className="text-lg font-medium">{f.title}</h2>
              <p className="mt-2 leading-6 text-secondary">{f.body}</p>
            </div>
          ))}
        </section>

        <section className="grid border-b lg:grid-cols-[1fr_2fr]">
          <h2 className="px-5 pt-12 text-[28px] leading-9 font-medium tracking-tight sm:px-8 lg:pb-12">
            From sign up to first star
          </h2>
          <ol className="px-5 py-6 sm:px-8 lg:border-l lg:py-10">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-5 border-b py-5 last:border-b-0">
                <span className="w-5 shrink-0 font-mono text-[13px] leading-6 text-muted">{i + 1}</span>
                <div>
                  <h3 className="font-medium">{s.title}</h3>
                  <p className="mt-0.5 text-secondary">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid border-b lg:grid-cols-[1fr_2fr]">
          <h2 className="px-5 pt-12 text-[28px] leading-9 font-medium tracking-tight sm:px-8 lg:pb-12">Questions parents ask</h2>
          <Faq />
        </section>

        <section className="flex flex-wrap items-center justify-between gap-6 bg-primary px-5 py-14 text-white sm:px-8">
          <h2 className="max-w-[18ch] text-[34px] leading-10 font-medium tracking-tight">Put the first chore on the chart tonight</h2>
          <Button size="lg" asChild className="bg-white text-[#171717] hover:bg-[#f2f2f2]">
            <Link href="/login?new">Create your family</Link>
          </Button>
        </section>
      </main>

      <footer className="flex h-16 items-center justify-between px-5 text-sm text-muted sm:px-8">
        <LegalLinks />
        <span className="font-mono text-[12px]">© {new Date().getFullYear()} Mylo</span>
      </footer>
    </div>
  );
}
