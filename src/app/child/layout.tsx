"use client";

import type { ReactNode } from "react";
import "@/styles/globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { gqlFetch } from "@/lib/graphql/client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Star, LogOut } from "lucide-react";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false } },
});

const MY_PROFILE_QUERY = `
  query {
    myProfile {
      id
      parentId
      name
      iconSeed
      pointBalance
    }
  }
`;

const NAV_LINKS = [
  { href: "/child", label: "Chores" },
  { href: "/child/rewards", label: "Rewards" },
  { href: "/child/points", label: "Points" },
];

function ChildNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { data } = useQuery({
    queryKey: ["myProfile"],
    queryFn: () =>
      gqlFetch<{ myProfile: { id: string; parentId: string; name: string; iconSeed: string; pointBalance: number } | null }>(
        MY_PROFILE_QUERY
      ),
  });

  const profile = data?.myProfile;

  const handleLogout = async () => {
    const parentId = profile?.parentId;
    await gqlFetch(`mutation { childLogout }`);
    router.push(parentId ? `/family?p=${parentId}` : "/family");
  };

  return (
    <nav
      className="flex items-center justify-between px-5 py-3 border-b"
      style={{
        background: "oklch(0.16 0.006 285)",
        borderColor: "rgba(255,255,255,0.06)",
      }}
    >
      {/* Avatar + name */}
      <div className="flex items-center gap-3">
        {profile ? (
          <>
            <div className="w-8 h-8 rounded-full overflow-hidden ring-1 ring-white/15 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/avatar?seed=${profile.iconSeed}&size=32`} alt={profile.name} className="w-full h-full" />
            </div>
            <span className="text-sm font-medium text-white/80">{profile.name}</span>
          </>
        ) : (
          <div className="w-8 h-8 rounded-full bg-white/10 animate-pulse" />
        )}
      </div>

      {/* Nav links */}
      <div className="flex items-center gap-1">
        {NAV_LINKS.map(({ href, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="px-3 py-1.5 rounded-lg text-sm transition-colors"
              style={{
                color: active ? "white" : "rgba(255,255,255,0.38)",
                background: active ? "rgba(124,58,237,0.18)" : "transparent",
              }}
            >
              {label}
            </Link>
          );
        })}
      </div>

      {/* Points + logout */}
      <div className="flex items-center gap-3">
        {profile !== undefined && (
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
            style={{ background: "rgba(234,179,8,0.15)", color: "rgba(250,204,21,0.9)" }}
          >
            <Star className="w-3 h-3 fill-current" />
            {profile?.pointBalance ?? 0}
          </span>
        )}
        <button
          onClick={handleLogout}
          className="text-white/25 hover:text-white/60 transition-colors"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </nav>
  );
}

function ChildShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen" style={{ background: "oklch(0.18 0.005 285)" }}>
      {/* Dot grid */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <ChildNav />
      <main className="relative z-10 p-5 max-w-2xl mx-auto">{children}</main>
    </div>
  );
}

export default function ChildLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
            <ChildShell>{children}</ChildShell>
            <Toaster />
          </ThemeProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
