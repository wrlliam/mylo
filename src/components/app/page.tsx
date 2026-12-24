import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Page title bar. It lines up with the logo row of the sidebar, so one rule runs across the screen. */
export function PageHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b bg-surface px-4 py-2.5 sm:px-6">
      <h1 className="flex min-w-0 items-center gap-3 text-[17px] font-medium">{title}</h1>
      <div className="flex items-center gap-2">{children}</div>
    </header>
  );
}

export function Section({
  title,
  aside,
  className,
  children,
}: {
  title: string;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("min-w-0", className)}>
      <div className="flex min-h-12 items-center justify-between gap-4 border-b px-4 sm:px-6">
        <h2 className="text-sm font-medium">{title}</h2>
        {aside !== undefined && <div className="text-[13px] text-muted">{aside}</div>}
      </div>
      {children}
    </section>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-4 px-6 py-16 text-center text-sm text-secondary">
      <p className="max-w-sm">{title}</p>
      {children}
    </div>
  );
}

export function Rows({ children }: { children: ReactNode }) {
  return <ul className="divide-y border-b">{children}</ul>;
}

export const row = "flex min-h-16 items-center gap-4 px-4 py-3 sm:px-6";

/** Grey rows shaped like the list that is on its way. */
export function RowsLoading() {
  return (
    <div aria-busy className="divide-y border-b">
      {[0, 1, 2].map((i) => (
        <div key={i} className={row}>
          <div className="size-8 rounded-lg bg-raised" />
          <div className="h-3 w-40 rounded bg-raised" />
        </div>
      ))}
    </div>
  );
}
