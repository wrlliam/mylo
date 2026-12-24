import type { NextConfig } from "next";

// Only our own files may run or load, and no other site may show Mylo inside itself.
const csp = [
  "default-src 'self'",
  // shortcut: inline scripts are allowed because Next puts its data in them, use nonces if other people's HTML is ever shown.
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  output: "standalone",
  // `next dev` would otherwise write an AGENTS.md next to our CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Read at startup by src/instrumentation.ts, which file tracing cannot see.
  outputFileTracingIncludes: { "/*": ["./migrations/**/*"] },
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        // Invite and family links are secrets, so they never go along to another site.
        { key: "Referrer-Policy", value: "same-origin" },
        // Browsers only listen to this one over https.
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
      ],
    },
    // The dev server needs eval. Browsers' own PDF viewers do not get along with a policy.
    ...(process.env.NODE_ENV === "production"
      ? [{ source: "/((?!api/pdf).*)", headers: [{ key: "Content-Security-Policy", value: csp }] }]
      : []),
  ],
  redirects: async () =>
    ["completions", "redemptions"].map((page) => ({
      source: `/app/${page}`,
      destination: "/app/approvals",
      permanent: true,
    })),
};

export default nextConfig;
