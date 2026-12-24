import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // `next dev` would otherwise write an AGENTS.md next to our CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Read at startup by src/instrumentation.ts, which file tracing cannot see.
  outputFileTracingIncludes: { "/*": ["./migrations/**/*"] },
  redirects: async () =>
    ["completions", "redemptions"].map((page) => ({
      source: `/app/${page}`,
      destination: "/app/approvals",
      permanent: true,
    })),
};

export default nextConfig;
