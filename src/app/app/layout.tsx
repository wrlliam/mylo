"use client";

import {
  BackpackIcon,
  CheckCircledIcon,
  DashboardIcon,
  DesktopIcon,
  ExitIcon,
  GearIcon,
  HamburgerMenuIcon,
  ListBulletIcon,
  MoonIcon,
  PersonIcon,
  StarIcon,
  SunIcon,
} from "@radix-ui/react-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Logo } from "@/components/star";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { authClient } from "@/lib/auth/client";
import { useGql } from "@/lib/graphql/client";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/app", label: "This week", icon: DashboardIcon },
  { href: "/app/approvals", label: "Approvals", icon: CheckCircledIcon },
  { href: "/app/children", label: "Children", icon: PersonIcon },
  { href: "/app/chores", label: "Chores", icon: ListBulletIcon },
  { href: "/app/rewards", label: "Rewards", icon: StarIcon },
  { href: "/app/settings", label: "Settings", icon: GearIcon },
];

const noop = () => () => {};

function ThemePicker() {
  const { theme, setTheme } = useTheme();
  // The saved theme is only known in the browser.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  return (
    <Segmented
      label="Theme"
      value={mounted ? (theme ?? "") : ""}
      onValueChange={setTheme}
      options={[
        { value: "light", label: <SunIcon aria-label="Light" /> },
        { value: "dark", label: <MoonIcon aria-label="Dark" /> },
        { value: "system", label: <DesktopIcon aria-label="Match device" /> },
      ]}
    />
  );
}

function Sidebar({ waiting }: { waiting: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center border-b px-5">
        <Link href="/app" className="rounded-lg">
          <Logo />
        </Link>
      </div>
      <nav aria-label="Main" className="grid gap-0.5 p-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === "/app" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors duration-150",
                active ? "bg-raised font-medium" : "text-secondary hover:bg-raised hover:text-foreground"
              )}
            >
              <Icon className={cn("shrink-0", !active && "text-muted")} />
              <span className="flex-1">{label}</span>
              {href === "/app/approvals" && waiting > 0 && (
                <span className="font-mono text-[12px] text-accent tabular-nums">{waiting}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto grid gap-3 border-t p-3">
        <Button variant="outline" asChild>
          <Link href={`/family?p=${session?.user.id ?? ""}`}>
            <BackpackIcon />
            Open kids&apos; screen
          </Link>
        </Button>
        <ThemePicker />
        <div className="flex items-center justify-between gap-2 pl-2.5">
          <span className="truncate text-[13px] text-muted">{session?.user.email}</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Sign out"
            onClick={async () => {
              await authClient.signOut();
              queryClient.clear();
              router.push("/");
            }}
          >
            <ExitIcon />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOn, setMenuOn] = useState<string | null>(null); // the page it was opened on, so navigating closes it
  const menuOpen = menuOn === pathname;
  const { data } = useGql<{
    parentPinStatus: boolean;
    pendingCompletions: { id: string }[];
    pendingRedemptions: { id: string }[];
  }>(`query { parentPinStatus pendingCompletions { id } pendingRedemptions { id } }`);
  const settingUp = pathname === "/app/setup-pin";

  useEffect(() => {
    if (data?.parentPinStatus === false && !settingUp) router.replace("/app/setup-pin");
  }, [data, settingUp, router]);

  if (settingUp) return children;

  const waiting = (data?.pendingCompletions.length ?? 0) + (data?.pendingRedemptions.length ?? 0);
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_1fr]">
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-surface px-4 lg:hidden">
        <Logo />
        <Button
          variant="ghost"
          size="icon"
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOn(menuOpen ? null : pathname)}
        >
          <HamburgerMenuIcon />
        </Button>
      </header>
      <aside
        className={cn(
          "bg-surface lg:sticky lg:top-0 lg:block lg:h-dvh lg:border-r",
          menuOpen ? "border-b" : "hidden"
        )}
      >
        <Sidebar waiting={waiting} />
      </aside>
      <main className="flex min-w-0 flex-col">{children}</main>
    </div>
  );
}
