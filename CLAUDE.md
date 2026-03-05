# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun run dev       # Dev server with Turbopack
bun run build     # Production build
bun run start     # Start production server
bun run lint      # ESLint
```

### Database
```bash
docker-compose up -d              # Start PostgreSQL (required before running)
bunx drizzle-kit migrate          # Run migrations
bunx drizzle-kit push             # Push schema changes (dev only)
bunx drizzle-kit studio           # Open Drizzle Studio
```

### Environment Variables
Required in `.env`:
- `DATABASE_URL` — PostgreSQL connection string (e.g. `postgresql://mylo:mylo@localhost:5432/mylo`)
- `RESEND_API_KEY` — For sending password reset emails
- `BETTER_AUTH_SECRET` — Auth signing secret
- `BETTER_AUTH_URL` — Full URL of the app (e.g. `http://localhost:3000`)
- `NEXT_PUBLIC_API_URL` — Public URL for client-side API calls

Validated via T3 Env at `src/env.ts` — app will crash on startup if any are missing.

## Architecture

**Stack**: Next.js 15 (App Router) · TypeScript (strict) · Drizzle ORM · PostgreSQL · Better-Auth · Tailwind CSS 4 · Shadcn/ui (new-york) · TanStack React Query · Resend

**Path alias**: `@/*` → `./src/*`

### Auth (`src/lib/auth/`)
Better-Auth is the authentication system:
- `server.ts` — Full server config (Drizzle adapter, email/password, bearer token plugin)
- `client.ts` — Client-side `authClient` with React hooks (`authClient.useSession()`)
- `utils.ts` — `getAccountFromIdHeader()` helper: resolves session ID from Authorization header to user + parentAccount

The auth API catch-all is at `src/app/api/auth/[...all]/route.ts` and delegates to Better-Auth's handler.

### Database (`src/lib/db/`)
- `schema.ts` — All Drizzle table definitions: `user`, `session`, `account`, `verification` (Better-Auth managed) + `parentAccount` (custom, stores optional PIN keyed by user.id)
- `index.ts` — Drizzle client (`db`) exported for use in server code
- Migrations live in `/migrations/` and are managed via `drizzle-kit`

### Route Protection
`src/middleware.ts` protects `/app` routes by fetching `/api/auth/get-session` and redirecting unauthenticated users to `/`.

API endpoints use bearer token auth: the client sends the session ID in the `Authorization` header, and `getAccountFromIdHeader()` validates it server-side.

### API Response Format
All API routes return `{ ok: boolean, message?: string, data?: any }` with appropriate HTTP status codes.

### Key Directories
- `src/app/api/users/pin/` — PIN management endpoints (GET/POST)
- `src/components/auth/` — Login/signup UI
- `src/components/app/` — Protected app views
- `src/components/ui/` — Shadcn base components (Button, Input, etc.)
- `src/components/emails/` — React Email templates for Resend
