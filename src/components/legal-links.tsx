import Link from "next/link";

export function LegalLinks({ className }: { className?: string }) {
  return (
    <nav aria-label="Legal" className={className}>
      <ul className="flex gap-5 text-sm text-secondary">
        {[
          { href: "/terms", label: "Terms of service" },
          { href: "/privacy", label: "Privacy policy" },
        ].map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="rounded underline underline-offset-4 hover:text-foreground">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
