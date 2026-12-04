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
   - `CLAUDE.md`: the project paragraph and the branch and deploy flow
3. Follow Local development below.

### One-time: install the hook and CI workflow

The pre-push hook and the GitHub Actions workflow sit in `setup/` because the tool that
wrote this template isn't allowed to write to `.husky/` or `.github/`. Move them into place
once, and delete this section:

```sh
mkdir -p .husky .github/workflows
mv setup/pre-push .husky/pre-push
mv setup/ci.yml .github/workflows/ci.yml
rmdir setup
```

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

## Deploying to Vercel with Neon

1. Create the Vercel project from the repo. Add Neon from the Vercel Marketplace; it sets
   `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
2. Set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (the site's URL), `CRON_SECRET`,
   `RESEND_API_KEY`, `EMAIL_FROM`, and the Google client if used.
3. Deploy. `vercel-build` applies migrations, then builds.
4. Create the first admin: run `npm run db:seed` once with the production `DATABASE_URL`.
5. Set a spend cap on the Vercel project and on Neon.

`vercel.json` schedules the daily job; Vercel sends `CRON_SECRET` as the bearer token.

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
scripts/        seed
docs/           DECISIONS.md
```
# app-template
