# Decisions

What this template chose, what it rejected, and why. Written so the choices don't have to
be argued again for each new app. Add a dated entry when an app departs from one.

## The goal

Small CRUD apps that are cheap and easy to run on free tiers now, and that can move to
containers on any cloud in a weekend if one grows. Lock-in comes from the proprietary
features the code couples to, not from where it is deployed, so the template controls
the coupling and leaves the hosting free.

## Where it came from

Extracted in December 2026 from two apps:

- **KFF-Portal** is the model. It already had `pg`, Drizzle, Better Auth in its own
  database, the `session.ts` authorization layer, Docker Postgres for local work, and the
  Playwright setup. Most of this template is that app with the domain removed.
- **MentorMyGames** supplied the lessons on what to avoid and the job pattern.

Neither app uses Supabase.

## Decisions

### 1. Database: any Postgres, through `pg` and Drizzle

- Chosen: `pg` (node-postgres) with a small pool, Drizzle for schema and migrations, SQL
  migrations committed in `drizzle/`.
- Rejected: `@neondatabase/serverless`. MentorMyGames uses it, and it cost a second
  connection path (`withTransaction` over WebSockets, because the HTTP driver has no
  transactions), a custom migrator, and a database that can't be run locally. With `pg`,
  `db.transaction()` just works and local Postgres is identical to production.
- Rejected: the Supabase client. Using it from the browser makes RLS the authorization
  layer and ties the app to Supabase's auth.
- Hosting today: Neon free tier. Its pooled URL works with `pg` on Vercel.

### 2. Authorization: server-side, in `src/lib/session.ts`

- Chosen: every request reads the member row (role, status) and authorizes in code.
- Rejected: Postgres RLS as the authorization layer. Policies are hard to test, invisible
  in code review, and tied to how the host injects identity.
- Rejected: roles in a JWT (MentorMyGames, Auth.js). A role change or removal doesn't take
  effect until the token is reissued. Here a removed member is out on their next request;
  an end-to-end test proves it.
- Tightened from KFF-Portal: `src/app` may not import the database at all (lint rule).
  KFF-Portal's actions query directly; in a template the stricter line is cheap to hold.

### 3. Auth: Better Auth, self-hosted in the app

- Chosen: Better Auth with Google and an emailed sign-in link, database sessions,
  invite-only through hooks that consult `members`.
- Rejected: Supabase Auth, Clerk and other hosted auth. Migrating users, sessions and
  OAuth links off a vendor is the most painful migration there is.
- Rejected: Auth.js v5. MentorMyGames is still on a 5.0 beta release of it.
- Two roles, `member` and `admin`, as an enum on `members`. Add a role by adding an enum
  value and a `requireX()` in `session.ts`. Don't build a permissions table until an app
  needs one.
- Left out, available in KFF-Portal when wanted: "view as" another member, the profile
  completion gate, extra email addresses per member.

### 4. Runtime: one Node server, container-ready

- Chosen: `output: "standalone"`, a Dockerfile, and a CI job that builds it on every push.
  Vercel ignores all three.
- Rejected: edge runtime and edge middleware (lint rule). They don't exist off Vercel in
  the same form. Route protection is done in layouts and `session.ts`.
- Consequence: `next build` must work with no environment. `src/db/index.ts` defers its
  check during the build phase, and Google sign-in is optional.

### 5. Jobs: HTTP-triggered, idempotent, bounded

- Chosen: named functions in `src/lib/jobs.ts`, run by an authenticated GET. Vercel's
  scheduler calls it today; Cloud Scheduler or cron can call it tomorrow.
- The job runs before the response is sent, so the status code is the result. MentorMyGames'
  nightly sync returns early and finishes in `after()`, which relies on the platform keeping
  the function alive, and an earlier version that chained calls to itself stalled silently
  partway through. Prefer small batches that finish.
- Rejected for now: a queue (pg-boss, graphile-worker). Neither app needs one. When an app
  needs retries, fan-out, or work longer than a request, add a Postgres-backed queue and a
  worker container; that is the point at which Vercel alone stops being enough.

### 6. Vendors behind one file each

- Email: `src/lib/email.ts` is the only file that imports Resend.
- Files: not included. When needed, add `src/lib/storage.ts` on the S3 API (R2, GCS and
  Supabase Storage all speak it). Not Vercel Blob.
- Bot protection and AI, when needed: same rule. MentorMyGames uses Vercel BotID and the
  AI Gateway directly; both are fine to use, behind an interface.

### 7. Environment

- `isProduction()` reads `APP_ENV` or `VERCEL_ENV`, never `NODE_ENV`. A container
  deployment must set `APP_ENV=production` or email stays in dev mode.
- On Vercel, `vercel-build` runs migrations and then builds. In a container, migrations
  are a separate release step, because an image build has no database.

## Cost and exit notes

- Set a spend cap on every Vercel and Neon project. A runaway bill from bots is a more
  likely problem than a successful app.
- Exit path: build the image, run it on Cloud Run with `DATABASE_URL`, `BETTER_AUTH_*`,
  `APP_ENV=production` and the rest of `.env.example`; restore a `pg_dump` into Cloud SQL
  (or keep Neon); point Cloud Scheduler at `/api/jobs/daily`. No code changes.

## Departures

Record them here: date, what changed, why.
