# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun run dev         # Dev server
bun run build       # Production build
bun run lint        # ESLint
bun run typecheck   # Route types + tsc
bun test            # Unit tests (src/lib/lib.test.ts)

bun run docker:up   # Dev PostgreSQL (docker-compose.dev.yml)
bun run db:generate # New migration after a schema change
bun run db:migrate  # Apply migrations in dev; production applies them on start (src/instrumentation.ts)
```

`docker-compose.yml` is the production/Portainer stack (app + PostgreSQL + a `backup` that dumps the database once per deploy, before the app starts and migrates). `README.md` has the deploy steps.

### Environment variables
Listed in `.env.example`, validated in `src/env.ts`. `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` and `DATABASE_URL` are required and the app will not start without them.

## Architecture

**Stack**: Next.js 16 (App Router) · TypeScript (strict) · Drizzle ORM · PostgreSQL · Better-Auth · GraphQL (Pothos + Yoga) · Tailwind CSS 4 · Radix UI (`radix-ui`) and `@radix-ui/react-icons` · TanStack React Query · Motion · React Three Fiber (landing page only) · Resend

**Path alias**: `@/*` → `./src/*`

### Two kinds of session
- **Parents** use Better-Auth (`src/lib/auth/server.ts`, `client.ts`).
- **Children** have no account. `childLogin` sets their own cookie (`src/lib/auth/child.ts`).
- Both can exist on one device. GraphQL resolvers check `ctx.parent` or `ctx.child` depending on who may call them.
- Opening `/family` or `/child` locks the parent session on that device (`session.locked`). Then `ctx.parent` is null and `/app` redirects to `/family` until `verifyParentPin`. Only `ctx.session` still knows the parent. A route that reads the session itself must check `locked` too.
- A family is known by the user id of the parent who started it. Other grown-ups are in `family_member` (`src/lib/family.ts`). Use `ctx.parent.familyId` for all family data, and `ctx.parent.user.id` only for what is personal, like the PIN.
- PIN boxes are text inputs hidden with CSS on purpose: as password inputs, browsers save the PIN over the real password.
- Compare PINs with `checkPin` (`src/lib/auth/pin.ts`), it limits wrong guesses.

`src/proxy.ts` protects `/app` (parent) and `/child` (child). `/family?p=<parent id>` is the public "who's there?" page.

### API
- `/api/graphql`: all data. Schema in `src/lib/graphql/`. Throw `GraphQLError` for messages a user should read, Yoga hides any other error.
- `/api/photos`: chore photos (`src/lib/photos.ts`). The browser redraws a photo as a small JPEG, `cleanJpeg` checks it and drops everything but the picture, and it is stored encrypted in `UPLOAD_DIR`. Only the parents can open it. It is deleted when the chore is reviewed, and `tidyPhotos` removes leftovers every hour. Do not use `sharp`: the live server's processor cannot run it.
- `/api/pdf/chart?childId=`: printable chart.
- In the browser use `useGql` and `useGqlMutation` from `src/lib/graphql/client.ts`.

A new account needs `agreedToTerms: true`, checked in `src/lib/auth/server.ts`. When the app stores something new or sends data to another service, update `src/app/privacy/page.tsx` and its date.

`ALPHA_MODE` with `DISCORD_WEBHOOK_URL` shows `IdeaBox` on Home. `src/lib/ideas.ts` posts to Discord. The webhook is a secret, it only belongs in the stack's settings. This repository is public.

`requiresPhoto` only asks for a photo. A chore can always be finished without one.

Point balances change only inside a transaction together with a `pointTransaction` row.

### Chores, badges and goals
- `src/lib/chores.ts` knows days (0 is Monday), turns and breaks. Whose turn it is is worked out from the date and `rotationOffset`, nothing is written when it changes. Days and turns follow the server's `TZ`.
- `choresForChild` (`src/lib/db/child-chores.ts`) decides what a child has today (`mine`) and what a sibling has instead (`theirs`). Ask it, do not filter chores again.
- A child on a break (`pausedUntil`) has no chores and is left out of turns. The public family link does not show the break.
- Badges (`src/lib/badges.ts`) and the buddy's growth and hats (`src/lib/buddy.ts`) come from the history in `src/lib/db/stats.ts`. Only what the child wears is stored.
- A team goal takes points from the children's own balance. `endTeamGoal` gives them back when the goal was not reached. Lock the goal row before the child row.
- The ready-made lists are in `src/lib/starters.ts`.

### Security
- `/api/graphql` only takes POST from the app's own address, with a limit on size and tokens. Yoga's own CORS default lets every website in, so keep `cors: false`.
- `disabledPaths` in `src/lib/auth/server.ts` closes the Better-Auth routes the app does not use. A locked tablet still has the parent's cookie, so never open one that shows or changes other sessions. Do not add the `bearer` plugin.
- `familyChildren` is public to anyone with the family link. It returns `Face`, not `Child`.
- Ids that come from the browser have to be checked against `familyId` before they are stored.
- Headers and the content policy are in `next.config.ts`. The policy is only on in a production build, so check new outside sources there.
- The server installs from `package-lock.json`, development from `bun.lock`. After changing `package.json`, run `npm install --package-lock-only` too, or the deploy fails.

### Kid screens
- `src/lib/screen.ts` has the `Screen` type, the age stages and the colour looks. `child.screen = null` means "follow the age".
- `src/components/child/KidScreen.tsx` draws the whole child app from a `Screen`. It has no data fetching: `/child`, the parent's editor and the landing demo all render it.
- `child.look` is what the child picked on their own "My look" page. It only counts while the parent has `child.kidLook` on, which is off until they turn it on. `resolveScreen` lays it over the screen. When a parent saves the screen, it is cleared.
- Points are drawn with `Point` (`src/components/child/blocks.tsx`) in the shape the screen asks for, never with `Star`.
- Corners come from `rounded-3xl`, `rounded-2xl` and `rounded-(--kid-r)`, so the corners setting reaches everything.
- A new setting goes in the `Screen` type, `STAGES`, `src/lib/screen-schema.ts` and `ScreenEditor.tsx`. Give it a default in the schema so saved screens keep working.

### Design rules
- Colours are tokens in `src/styles/globals.css` (light and dark). No gradients, glows or emoji in the parent area.
- The four-pointed `Star` always means points in the parent area and on the landing page. Rewards are the `Gift`. Red is for the main action and the current place.
- The logo is `Logo` in `src/components/star.tsx`. `src/app/icon.svg` is the tab icon, `apple-icon.png` the home screen icon and `favicon.ico` the fallback. Keep the three in step.
- The 3D room on the landing page (`src/components/landing/Room.tsx`) is built from code, there are no model files. It draws only when something moves, so call `invalidate()` after changing anything outside a frame.
- One name per place, the same in the menu, the title and the text: Home, To check, Bonus, Children, Chores, Rewards, Settings. The menu is in `src/app/app/layout.tsx` (sidebar on wide screens, tab bar on phones). Pages about one child start with `ChildHeader`.
- Icons come from `@radix-ui/react-icons`, controls from `src/components/ui/`.
