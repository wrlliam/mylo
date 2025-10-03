"use client";

import * as React from "react";

import "@/styles/globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import AppNavigation from "@/components/app/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { authClient } from "@/lib/auth/client";

const queryClient = new QueryClient();

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { data } = authClient.useSession();
  return (
    <>
      <html lang="en" suppressHydrationWarning>
        <head />
        <body>
          <QueryClientProvider client={queryClient}>
            <ThemeProvider
              attribute="class"
              defaultTheme="dark"
              enableSystem
              disableTransitionOnChange
            >
              {data && <AppNavigation data={data} />}
              <Toaster />
              {children}
            </ThemeProvider>
          </QueryClientProvider>
        </body>
      </html>
    </>
  );
}
