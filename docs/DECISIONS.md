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

### 8. Environments: local, staging and production

- Chosen: MentorMyGames' model. A `staging` branch and a `production` branch, each a
  permanent deployment with its own database; work lands on `main`; a deploy is a force-push
  to an environment branch (`staging:deploy`, `prod:deploy`). Staging goes up as soon as an
  app is worth showing, as a sandbox for user testing, well before any launch.
- Chosen: scripts to copy production data down to staging (`staging:refresh`) and to the
  local database (`db:pull-prod`, from KFF-Portal). They use `pg_dump` and `pg_restore`, so
  they work on any Postgres. Neon's branch reset is documented as a faster shortcut, but
  nothing depends on it.
- Chosen: local development uses Docker Postgres (KFF-Portal), not the staging database
  (MentorMyGames). Tests can then wipe the database freely and work offline.
- Changed from MentorMyGames: each environment applies its own migrations when it deploys
  (`vercel-build`), instead of a GitHub workflow that migrates production. Schema and code
  move together in both environments, and no database secret lives in GitHub.
- Rejected: KFF-Portal's "`main` is production" flow. Fine for one small private app, but
  it leaves nowhere to try a change against real data or to let users test.
- Consequence: staging holds real data. The email redirect (decision 7) is what makes
  that safe, so staging must never set `APP_ENV=production`.

### 8a. No sign-in email on staging

- Chosen: staging redirects every email, sign-in links included. Nothing on staging is
  ever delivered to a real member's address.
- Consequence: testers on staging sign in with Google, or an admin passes on the link that
  arrives at `DEV_EMAIL_OVERRIDE`. Rejected: exempting sign-in links on staging.

### 9. Multi-tenancy is decided per project

- Not in the template. Whether an app is multi-tenant is decided when the project is
  created; if it is, add account scoping before the first feature, porting from
  MentorMyGames (see "Not included" below).

### 10. UI: shadcn/ui

- Chosen: shadcn/ui, style `base-nova` on Base UI, as in MentorMyGames. Most apps need
  rich controls (tables, comboboxes, menus, dialogs), and shadcn gives accessible ones as
  source in the repo, with no runtime UI library to be locked into.
- Rejected: KFF-Portal's hand-written component classes (`.btn`, `.input`, `.card`). Fine
  for forms and lists, but every richer control would have to be built.
- The starter set came from MentorMyGames; see README → UI for which files are stock,
  which are MentorMyGames' simplified wrappers, and which were written by hand.
- KFF-Portal's `design.md` conventions (links go somewhere, buttons do something, save
  feedback, help text) still apply and are worth porting as an app grows.

### 10b. Design system: Workbench, as theme files over shadcn/ui

One look for the family of apps, described in `docs/DESIGN.md`. The components read CSS
variables only, and a theme is one file of those variables (`src/app/themes/`), so a new
app picks `drafting`, `kraft` or `blueprint` with one constant and a rebrand is a copied
file. Fonts (IBM Plex) come from npm packages rather than `next/font/google`, so the
Docker build needs no network (rule 6). No dark mode: windows are white in every theme.
The NCEF design system stays separate.

### 10a. Static pages: markdown, compiled by `@next/mdx`

- Chosen: the text of pages such as terms, privacy and About lives in `src/content/*.mdx`, and
  a page in `src/app` imports it. Files get editor preview and clean diffs, and compile at
  build time. Built first in osaa-soccer (December 2026).
- Rejected: JSX, which is hard to read and edit as prose.
- Rejected: a template string passed to a markdown renderer. It needs backticks escaped, gets
  no preview, and parses at runtime.

### 11. Guardrails

- Kept: the lint rule that bans database access from `src/app` (stricter than KFF-Portal).
- Kept: Playwright in the pre-push hook, as in KFF-Portal. It runs on every push,
  including the deploy shortcuts, and is the only automatic run of the end-to-end tests.
  CI is the fallback for everything else: typecheck, lint, unit tests, and the Docker build.
- Not chosen: Playwright in CI. It would need a Postgres service and browser install on
  every run; add it when more than one person pushes.

## Cost and exit notes

- Set a spend cap on every Vercel and Neon project. A runaway bill from bots is a more
  likely problem than a successful app.
- Exit path: build the image, run it on Cloud Run with `DATABASE_URL`, `BETTER_AUTH_*`,
  `APP_ENV=production` and the rest of `.env.example`; restore a `pg_dump` into Cloud SQL
  (or keep Neon); point Cloud Scheduler at `/api/jobs/daily`. No code changes.

## When not to use this template

Start container-first (Cloud Run or similar) instead when the app needs long-running
processes, websockets, heavy compute, or an R runtime (plumber, Shiny). Serverless hosting
fights all of those, and the request/response shape this template assumes doesn't fit.

## Status and known gaps

As of December 2026, when the template was first written:

- **The Docker image has never been built.** The standalone server it ships was run and
  smoke-tested directly, but `docker build` itself was not run. Bill will run
  `npm run docker:build` in a Claude Code session; fix whatever turns up before relying on it.
- **The shadcn CLI has not been run in this repo.** `components.json` matches
  MentorMyGames', but `npx shadcn@latest add` was not tried here, and `input`, `label` and
  `card` are hand-written stand-ins (README → UI).
- **Verified on Linux with Node 22 and Postgres 16 only.** Typecheck, lint, unit tests, a
  production build with no environment, and the five Playwright flows passed there. Not yet
  run on macOS, or against the Postgres 18 that `docker-compose.yml` uses.
- **`vercel.json` uses the `schedules` format copied from KFF-Portal.** It was not checked
  against Vercel's documentation. MentorMyGames uses the older `crons` array.
- **Spend caps** on Vercel and Neon are recommended above but what each platform offers was
  not checked.
- **The copy scripts' Docker path is untested.** `scripts/db-copy-prod.mjs` was tested on
  Linux with `DB_COPY_HOST_TOOLS=1` against simulated production and staging databases,
  not through `docker compose exec` and not against Neon.
- **The Vercel and Neon setup steps in the README** follow how MentorMyGames is set up and
  were not walked through on a fresh project.
- **The GitHub repo is not yet marked as a template repository.**

Delete each item when it is resolved.

## Not included, and where to port it from

Left out to keep the template bare. Port from the source app when an app needs it.

From KFF-Portal (`~/Projects/KFF-Portal`):

- "View as" another member: `src/lib/session.ts`, `src/app/admin/members/view-as-actions.ts`
- Profile completion gate: `requireMember` in `src/lib/session.ts`
- Extra sign-in addresses per member: `member_emails`, `src/lib/members.ts`
- Save feedback: `SaveButton`, the toast, `src/lib/use-save-action.ts`
- "?" help toggletips: `src/app/_components/help.tsx`
- UI conventions (links vs buttons, tokens, save feedback): `design.md`
- Admin-editable switches: `app_settings`, `src/lib/settings.ts`
- Once-only email with a log: `message_log`, `src/lib/messages.ts`, `src/lib/jobs.ts`
- Copy production into the local database: `scripts/db-pull-prod.mjs`

From MentorMyGames (`~/Projects/MentorMyGames`):

- **Multi-tenancy:** accounts and memberships, `src/lib/tenant.ts`, and the query guard in
  `src/db/tenant-guard.ts`. Not in this template at all. If an app will ever be
  multi-tenant, add `account_id` scoping at the start; retrofitting it is the expensive path.
- Dev login for headless and preview environments: `src/app/dev-login/`
- The `ActionResult` convention for server actions: `src/lib/action-result.ts`
- The batched-import rule (no per-row queries): `src/lib/assignment-import.server.ts`
- Offline-tolerant writes from the browser: `src/lib/report-outbox.ts`

## Maintaining the template

- Refresh dependencies each time a new app is started from it; Next.js and Better Auth move fast.
- When an app improves on something here, fold the improvement back.
- Extract additions from a real app. Don't design them in the abstract.

## Departures

Record them here: date, what changed, why.
