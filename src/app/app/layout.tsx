"use client";

import * as React from "react";
import "@/styles/globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth/client";
import { gqlFetch } from "@/lib/graphql/client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Users,
  CheckSquare,
  Gift,
  ClipboardList,
  ShoppingBag,
  Settings,
  LogOut,
} from "lucide-react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // 30 s — avoids refetching on every navigation
      refetchOnWindowFocus: false,
    },
  },
});

const navItems = [
  { href: "/app", label: "Dashboard", icon: Home },
  { href: "/app/children", label: "Children", icon: Users },
  { href: "/app/chores", label: "Chores", icon: CheckSquare },
  { href: "/app/rewards", label: "Rewards", icon: Gift },
  { href: "/app/completions", label: "Completions", icon: ClipboardList },
  { href: "/app/redemptions", label: "Redemptions", icon: ShoppingBag },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const { data: pinData } = useQuery({
    queryKey: ["parentPinStatus"],
    queryFn: () => gqlFetch<{ parentPinStatus: boolean }>(`query { parentPinStatus }`),
    staleTime: 5 * 60 * 1000,
  });

  React.useEffect(() => {
    if (
      pinData !== undefined &&
      pinData.parentPinStatus === false &&
      !pathname.startsWith("/app/setup-pin")
    ) {
      router.replace("/app/setup-pin");
    }
  }, [pinData, pathname, router]);

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
  };

  return (
    <aside
      className="w-56 min-h-screen flex flex-col border-r"
      style={{
        background: "oklch(0.17 0.006 285)",
        borderColor: "rgba(255,255,255,0.06)",
      }}
    >
      {/* Logo */}
      <div className="px-5 py-5 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <span className="font-semibold text-white tracking-tight">Mylo</span>
        {session && (
          <p className="text-[11px] text-white/30 truncate mt-0.5">{session.user.email}</p>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || (href !== "/app" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all"
              style={{
                color: active ? "white" : "rgba(255,255,255,0.38)",
                background: active
                  ? "linear-gradient(135deg, rgba(124,58,237,0.20) 0%, rgba(219,39,119,0.10) 100%)"
                  : "transparent",
              }}
              onMouseEnter={(e) => {
                if (!active)
                  (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.7)";
              }}
              onMouseLeave={(e) => {
                if (!active)
                  (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.38)";
              }}
            >
              <Icon
                className="w-4 h-4 shrink-0"
                style={{ color: active ? "rgba(167,139,250,1)" : "inherit" }}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="p-2 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm w-full transition-colors"
          style={{ color: "rgba(255,255,255,0.28)" }}
          onMouseEnter={(e) =>
            ((e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.6)")
          }
          onMouseLeave={(e) =>
            ((e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.28)")
          }
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isSetupPin = pathname.startsWith("/app/setup-pin");

  return (
    <div
      className="flex min-h-screen"
      style={{ background: "oklch(0.20 0.005 285)" }}
    >
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      {!isSetupPin && <AppSidebar />}
      <main
        className="relative z-10 flex-1 flex flex-col overflow-auto text-white"
        style={{ padding: isSetupPin ? "0" : "2.5rem 3rem" }}
      >
        <div className="flex-1 pb-16">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <html lang="en" suppressHydrationWarning>
        <head />
        <body>
          <QueryClientProvider client={queryClient}>
            <ThemeProvider
              attribute="class"
              defaultTheme="dark"
              enableSystem={false}
              disableTransitionOnChange
            >
              <AppShell>{children}</AppShell>
              <Toaster />
            </ThemeProvider>
          </QueryClientProvider>
        </body>
      </html>
    </>
  );
}
