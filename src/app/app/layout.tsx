"use client";

import {
  CheckCircledIcon,
  GearIcon,
  HomeIcon,
  ListBulletIcon,
  LockClosedIcon,
  PersonIcon,
  PlusCircledIcon,
} from "@radix-ui/react-icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { KidAvatar } from "@/components/kid-avatar";
import { Gift, Logo } from "@/components/star";
import { Button } from "@/components/ui/button";
import { useGql } from "@/lib/graphql/client";
import type { Child } from "@/lib/types";
import { cn } from "@/lib/utils";

const HOME = { href: "/app", label: "Home", icon: HomeIcon };
const CHECK = { href: "/app/approvals", label: "To check", icon: CheckCircledIcon };
const CHILDREN = { href: "/app/children", label: "Children", icon: PersonIcon };
const CHORES = { href: "/app/chores", label: "Chores", icon: ListBulletIcon };
const REWARDS = { href: "/app/rewards", label: "Rewards", icon: Gift };
const BONUS = { href: "/app/bonus", label: "Bonus", icon: PlusCircledIcon };
const SETTINGS = { href: "/app/settings", label: "Settings", icon: GearIcon };

function SideLink({ href, label, icon, count, active }: { href: string; label: string; icon: ReactNode; count?: number; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors duration-150",
        active ? "bg-raised font-medium" : "text-secondary hover:bg-raised hover:text-foreground"
      )}
    >
      <span className={cn("grid w-5 shrink-0 place-items-center", !active && "text-muted")}>{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {!!count && <Count n={count} />}
    </Link>
  );
}

function Count({ n, className }: { n: number; className?: string }) {
  return (
    <span className={cn("grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 font-mono text-[12px] text-white tabular-nums", className)}>
      {n}
      <span className="sr-only"> to check</span>
    </span>
  );
}

function SideGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5">
      {title && <p className="px-2.5 pb-2 text-[13px] text-muted">{title}</p>}
      {children}
    </div>
  );
}

function KidsButton({ familyId = "", className }: { familyId?: string; className?: string }) {
  return (
    <Button variant="outline" asChild className={className}>
      <Link href={`/family?p=${familyId}`}>
        <LockClosedIcon />
        Hand over to kids
      </Link>
    </Button>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data } = useGql<{
    parentPinStatus: boolean;
    familyId: string;
    pendingCompletions: { id: string }[];
    pendingRedemptions: { id: string }[];
    children: Pick<Child, "id" | "name" | "iconSeed" | "iconStyle">[];
  }>(`query { parentPinStatus familyId pendingCompletions { id } pendingRedemptions { id } children { id name iconSeed iconStyle } }`);
  const settingUp = pathname === "/app/setup-pin";

  useEffect(() => {
    if (data?.parentPinStatus === false && !settingUp) router.replace("/app/setup-pin");
  }, [data, settingUp, router]);

  if (settingUp) return children;

  const waiting = (data?.pendingCompletions.length ?? 0) + (data?.pendingRedemptions.length ?? 0);
  const side = ({ href, label, icon: Icon }: typeof HOME | typeof REWARDS, count?: number) => (
    <SideLink href={href} label={label} icon={<Icon />} count={count} active={pathname === href} />
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_1fr]">
      <header className="flex h-14 items-center justify-between border-b bg-surface px-4 lg:hidden">
        <Link href="/app" className="rounded-lg">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <KidsButton familyId={data?.familyId} className="h-8 px-3 text-[13px]" />
          <Button variant="ghost" size="icon" asChild className={cn(pathname === SETTINGS.href && "bg-raised text-foreground")}>
            <Link href={SETTINGS.href} aria-label="Settings" aria-current={pathname === SETTINGS.href ? "page" : undefined}>
              <GearIcon />
            </Link>
          </Button>
        </div>
      </header>

      <aside className="hidden bg-surface lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-r">
        <div className="flex h-14 shrink-0 items-center border-b px-5">
          <Link href="/app" className="rounded-lg">
            <Logo />
          </Link>
        </div>
        <nav aria-label="Main" className="grid min-h-0 content-start gap-6 overflow-y-auto p-3">
          <SideGroup>
            {side(HOME)}
            {side(CHECK, waiting)}
            {side(BONUS)}
          </SideGroup>
          <SideGroup title="Children">
            {data?.children.map((child) => (
              <SideLink
                key={child.id}
                href={`/app/children/${child.id}`}
                label={child.name}
                icon={<KidAvatar child={child} className="size-5 rounded-md" />}
                active={pathname.startsWith(`/app/children/${child.id}`)}
              />
            ))}
            {side({ ...CHILDREN, label: data?.children.length ? "Add or edit" : "Add a child" })}
          </SideGroup>
          <SideGroup title="Set up">
            {side(CHORES)}
            {side(REWARDS)}
            {side(SETTINGS)}
          </SideGroup>
        </nav>
        <div className="mt-auto grid gap-2 border-t p-3">
          <KidsButton familyId={data?.familyId} />
          <p className="text-center text-[13px] text-muted">Your PIN brings you back here</p>
        </div>
      </aside>

      <main className="flex min-w-0 flex-col max-lg:pb-20">{children}</main>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t bg-surface px-1 lg:hidden">
        {[HOME, CHECK, BONUS, CHILDREN, CHORES, REWARDS].map(({ href, label, icon: Icon }) => {
          const active = href === "/app" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative grid h-16 content-center justify-items-center gap-1.5 text-[12px]",
                active ? "font-medium text-accent" : "text-secondary"
              )}
            >
              <Icon className="size-[18px]" />
              {label}
              {href === CHECK.href && waiting > 0 && <Count n={waiting} className="absolute top-1.5 left-1/2 ml-1.5" />}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
