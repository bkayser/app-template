# App template

A bare-bones starting point for small CRUD web apps: Next.js 16 (App Router, server
components and server actions), Postgres through `pg` and Drizzle, Better Auth with an
invite-only member list and two roles, scheduled jobs, and tests. It deploys to Vercel with
Neon on the free tiers, and runs unchanged as a Docker container anywhere else.

The architecture rules are in `CLAUDE.md`. The reasons are in `docs/DECISIONS.md`.

## What's in it

- Sign-in by emailed link, plus Google when a client is configured. Only addresses on the
  member list can sign in.
- Two roles, `member` and `admin`. `/admin` lists members and adds, removes and restores them.
- An audit log, a health check (`/api/health`), and a daily job (`/api/jobs/daily`).
- Unit tests (Vitest), end-to-end tests (Playwright) against a throwaway local database,
  and a pre-push hook that runs everything.
- A Dockerfile and a CI job that builds it.

## Start a new app from it

1. Copy the folder (or mark the GitHub repo as a template and use "Use this template").
   Don't copy `node_modules`, `.next` or `.env.local`.
2. Search for `NEW APP` and for `app-template`, and replace:
   - `package.json` name and the `docker:build` tag
   - `src/lib/app.ts`: `APP_NAME`
   - `docker-compose.yml`: volume name, and a free host port if 5440 is taken (then update
     `.env.example` and `e2e/env.ts`)
   - `src/app/globals.css`: brand colors
   - `CLAUDE.md`: the project paragraph
3. Decide now whether the app is multi-tenant. If it is, add account scoping before the
   first feature (`docs/DECISIONS.md` says where to port it from).
4. Follow Local development below, then set up staging (Environments).

## Local development

Needs Node 22 or newer (CI and the image use 24) and Docker.

```sh
npm install
cp .env.example .env.local      # then set BETTER_AUTH_SECRET, SEED_ADMIN_EMAIL
npm run db:up                   # Postgres 18 in Docker on port 5440
npm run db:migrate
npm run db:seed                 # creates the first admin
npm run dev
```

Open http://localhost:3000, ask for a sign-in link for the admin address, and copy the link
from the dev-server console (email isn't sent locally unless `RESEND_API_KEY` and
`DEV_EMAIL_OVERRIDE` are set).

Tests:

```sh
npm run check        # types, lint, unit tests
npm run test:e2e     # Playwright; first time: npx playwright install chromium
```

## Environments

| Environment | Git branch | Database | Purpose |
|---|---|---|---|
| Local | any | Docker Postgres (`app_dev`, `app_test`) | Development and tests |
| Staging | `staging` | its own database | Sandbox for user testing; safe to break |
| Production | `production` | its own database | The live site |

Work lands on `main`. Nothing deploys from `main`: a deploy is a push to one of the two
environment branches.

```sh
npm run staging:deploy     # force-push the current commit to staging
npm run prod:deploy        # force-push origin/main to production
```

Set staging up as soon as an app is worth showing to anyone, before a production launch.

### One-time setup on Vercel with Neon

1. Create the Vercel project from the repo. Make `production` the production branch, and
   give the `staging` branch its own stable domain (Google sign-in needs a fixed redirect URL).
2. Add Neon from the Vercel Marketplace. Use the main Neon branch for production and create
   a `staging` child branch.
3. Environment variables, scoped per environment:
   - `DATABASE_URL` and `DATABASE_URL_UNPOOLED`: production's for Production, staging's for
     the `staging` branch
   - `BETTER_AUTH_URL`: each environment's own URL
   - `BETTER_AUTH_SECRET`, `CRON_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, the Google client
   - `DEV_EMAIL_OVERRIDE` on staging only: every staging email goes to this address
4. Deploy. `vercel-build` applies that environment's migrations, then builds.
5. Create the first admin: run `npm run db:seed` once against each database.
6. Set a spend cap on the Vercel project and on Neon.

`vercel.json` schedules the daily job; Vercel sends `CRON_SECRET` as the bearer token.

### Copying production data down

Staging drifts: test data piles up and it falls behind what real users have. To replace
staging's data with production's:

```sh
npm run staging:refresh              # shows the source and target, changes nothing
npm run staging:refresh -- --yes     # does it
```

To do the same for the local database:

```sh
npm run db:pull-prod
```

Both read the source from `.env.prod` and need Docker running (`npm run db:up`); the target
comes from `.env.staging` or `.env.local`. Each file needs `DATABASE_URL_UNPOOLED` (or
`DATABASE_URL`). Production is only read. Sessions and pending sign-in links are not
copied and OAuth tokens are cleared, so everyone signs in again on the copy.

- **Destructive to the target.** Everything in it is replaced, including test data and
  migrations production doesn't have yet. Afterwards, `npm run staging:migrate` (or
  `npm run db:migrate` locally) applies this checkout's migrations again.
- **The copy contains real people's data.** Staging never sends them email, because
  `isProduction()` is false there and all mail goes to `DEV_EMAIL_OVERRIDE`. Keep that
  variable set on staging and treat staging's data with the same care as production's.
- **Neon shortcut.** When staging is a Neon child branch of production,
  `neonctl branches reset staging --project-id <id> --parent` does the same refresh
  instantly, sessions included. The script is the portable version and works on any host.

## Deploying a container

```sh
docker build -t my-app .
docker run -p 3000:3000 \
  -e DATABASE_URL=... -e BETTER_AUTH_SECRET=... -e BETTER_AUTH_URL=https://... \
  -e APP_ENV=production -e CRON_SECRET=... -e RESEND_API_KEY=... -e EMAIL_FROM=... \
  my-app
```

- `APP_ENV=production` is required, or email stays in dev mode.
- Run `npm run db:migrate` against the target database before starting a new version. The
  image doesn't migrate.
- Point the host's scheduler at `GET /api/jobs/daily` with the header
  `Authorization: Bearer $CRON_SECRET`.
- Health check: `GET /api/health`.

On Google Cloud that is Cloud Run for the image, Cloud SQL (or Neon) for Postgres, and
Cloud Scheduler for the job.

## Layout

```
src/app/        pages, layouts, route handlers, server actions (no database access)
src/lib/        queries, authorization, rules, email, jobs
src/db/         schema and the connection
drizzle/        SQL migrations
e2e/            Playwright tests
scripts/        seed, copy production data down
docs/           DECISIONS.md
```
# app-template
