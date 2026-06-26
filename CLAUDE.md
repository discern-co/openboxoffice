# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

OpenBoxOffice is a free, open-source, self-hostable ticketing platform for schools, non-profits, and community venues (targeting first public release Q3 2026). Built on Next.js 16 (App Router, React 19), Better Auth, Drizzle ORM + PostgreSQL, and Redis.

## Commands

This project uses **Bun** as the package manager — use `bun`/`bun x`, never `npm`/`npx`.

```bash
bun run dev          # start dev server (next dev)
bun run build        # production build (next build)
bun run lint         # eslint

# Database (Drizzle Kit). drizzle.config.ts loads .env.local; the app reads .env
bun run db:generate  # generate migration SQL from schema changes
bun run db:migrate   # apply migrations
bun run db:push      # push schema directly (no migration file) — use to review data-loss changes
bun run db:studio    # Drizzle Studio

# Local infra (Postgres, Redis, Mailpit) — all bound to 127.0.0.1 only
docker compose -f docker-compose.dev.yml up
```

Env: copy `.env.example` to `.env`. Mailpit UI for inspecting sent auth emails is at `localhost:8025`.

## Architecture

### Routing & the proxy (`proxy.ts`)

`proxy.ts` is the Next.js 16 middleware (Next renamed `middleware.ts` → `proxy.ts`). It is the central auth/redirect gate. Each route prefix delegates to a small handler in `proxy-routes/`, re-exported through `proxy-routes/index.ts`:

- `/` → `rootProxy`: when **not** hosted, never serves content — always redirects to `/home` or `/setup`/`/login`. When `HOSTED=true`, `/` falls through to the marketing site (`app/(marketing)`).
- `/login`, `/signup` → `authProxy`: redirect away if already signed in.
- `/home` → `homeProxy`: requires session + an active org, else `/setup` or `/login`. The actual `/home` route (`app/(app)/home/route.ts`) then redirects to `/org/[slug]` for the active org.
- `/setup` → `setupProxy`: requires session; redirects away if user already has an active org.
- `/org/[slug]/...` → `organizationProxy`: requires session **and** verified membership in the org with that slug (DB join on `member`/`organization`).

`reserved-slugs.ts` lists slugs that are real routes (`login`, `home`, `org`, `api`, etc.) so they're never treated as org slugs. `getProxySession`/`getAuthenticatedRedirectPath` in `session.ts` are the shared session helpers — reuse them in new proxy routes.

The `HOSTED` flag is the key fork: self-hosted instances have no marketing/`/` page and assume a single-tenant-ish flow; hosted adds marketing, Stripe Connect, etc.

### Auth (`app/lib/auth.ts`)

Better Auth with the Drizzle adapter and the `organization()` plugin. Email/password + email verification, with reset/verify/welcome emails sent via `lib/email/mailer.tsx` (nodemailer → SMTP/Mailpit). **Sessions and rate-limiting use Redis as `secondaryStorage`** for speed. Client side: `app/lib/auth-client.ts` (`authClient`) with the organization client plugin.

### Database

- Single Drizzle instance: `app/lib/db.ts` (default export `db`, node-postgres driver, reads `DATABASE_URL`).
- Schema lives in `db/schema/` (currently `auth.ts` — Better Auth's user/account/session/verification/organization/member tables).
- **`instrumentation.ts` auto-pushes the schema on server boot** (Node runtime only) via `drizzle-kit/api` `pushSchema`. It refuses to apply changes that would cause data loss — those require running `bun run db:push` manually. `next.config.ts` keeps `drizzle-kit` out of the server bundle (`serverExternalPackages`).

### App structure (route groups)

- `app/(marketing)` — public landing (only reachable when `HOSTED=true`).
- `app/(auth)` — login, signup, setup, reset-password, logout.
- `app/(app)` — authenticated app; `org/[slug]` is the per-organization dashboard shell.
- `app/api/auth/[...all]` — Better Auth handler.

### UI

shadcn/ui (style `radix-vega`, base color neutral) in `components/ui/`; feature components in `components/{auth,branding,layout,organization}`. Tailwind v4 (config in `app/globals.css`, no `tailwind.config`). Path alias `@/*` → repo root. Forms use `react-hook-form` + `zod` resolvers; toasts via `sonner`.

## Conventions

- Validate input and shape forms with `zod` schemas (see `app/(auth)/setup/_components/schema.ts`).
- Route-local components go in a `_components/` folder beside the route.
- Better Auth integration questions: a vendored skill lives at `.agents/skills/better-auth-best-practices/`.
