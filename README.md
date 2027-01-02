# App template

A bare-bones starting point for small CRUD web apps: Next.js 16 (App Router, server
components and server actions), shadcn/ui, Postgres through `pg` and Drizzle, Better Auth with an
invite-only member list and two roles, scheduled jobs, and tests. It deploys to Vercel with
Neon on the free tiers, and runs unchanged as a Docker container anywhere else.

The architecture rules are in `CLAUDE.md`. The reasons are in `docs/DECISIONS.md`.

## What's in it

- Sign-in by emailed link, plus Google when a client is configured. Only addresses on the
  member list can sign in.
- Two roles, `member` and `admin`. `/admin` lists members and adds, removes and restores them.
- Public `/about`, `/privacy` and `/terms` pages, written in markdown (`src/content`), with
  placeholder text.
- An audit log, a health check (`/api/health`), and a daily job (`/api/jobs/daily`).
- shadcn/ui components, with a table, select and combobox to start from.
- Unit tests (Vitest), end-to-end tests (Playwright) against a throwaway local database,
  and a pre-push hook that runs all of them before every push.
- A Dockerfile and a CI job that builds it.

## Start a new app from it

1. Copy the folder (or mark the GitHub repo as a template and use "Use this template").
   Don't copy `node_modules`, `.next` or `.env.local`.
2. Search for `NEW APP` and for `app-template`, and replace:
   - `package.json` name and the `docker:build` tag
   - `src/lib/app.ts`: `APP_NAME`, `OPERATOR` and `CONTACT_EMAIL`
   - `src/content/*.mdx`: the placeholder text of the public pages, before anyone outside uses
     the app
   - `docker-compose.yml`: volume name, and a free host port if 5440 is taken (then update
     `.env.example` and `e2e/env.ts`)
   - `src/app/globals.css`: `--primary` and `--ring` (the brand color)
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

## The pre-push hook: Playwright runs on every push

`git push` runs `.husky/pre-push` first:

```sh
npm run typecheck && npm run lint && npm test && npm run test:e2e
```

If any step fails, the push is cancelled. The last step is the full Playwright suite.

- **It covers deploys too.** `npm run staging:deploy` and `npm run prod:deploy` are pushes,
  so nothing reaches staging or production without the end-to-end tests passing.
- **This is the only place Playwright runs automatically.** CI runs typecheck, lint, unit
  tests and the Docker build, not the end-to-end tests.
- **What it needs:** the local database up (`npm run db:up`), Playwright's browser installed
  once (`npx playwright install chromium`), and port 3100 free. The tests rebuild the
  `app_test` database each run and never touch `app_dev`.
- **How it gets installed:** `npm install` runs the `prepare` script, which points git at
  `.husky/`. A fresh clone has no hook until `npm install` has run.
- **How long:** about half a minute for the template's six flows and four phone checks. It grows with the suite.
- **To skip it once:** `git push --no-verify` (or `HUSKY=0 git push`). Say why in the
  commit or to whoever reviews it.
- **To change what runs:** edit `.husky/pre-push`.
- **To run the same checks by hand:** `npm run check && npm run test:e2e`.

## UI: shadcn/ui

Components live in `src/components/ui` and are yours to edit; shadcn/ui copies source into
the repo rather than installing a library. The style is `base-nova` (built on Base UI),
configured in `components.json`. They are restyled for the template's design system; see
the next section.

Included: `button`, `input`, `label`, `card`, `table`, `badge`, `select`, `combobox`,
`dropdown-menu`, `sheet`. Add more with the CLI:

```sh
npx shadcn@latest add dialog tabs checkbox
```

`select` and `combobox` are the simplified wrappers from MentorMyGames
(`<Select name=... value=...>` with `<SelectItem>` children), not the stock multi-part
shadcn versions. `input`, `label` and `card` were written by hand in the same style because
the shadcn registry couldn't be reached when the template was made; to swap in the official
ones, run `npx shadcn@latest add input label card --overwrite`.

## Design system

The look is "Workbench": a dotted desk with framed white windows on it, IBM Plex type and
pressable controls. `docs/DESIGN.md` has the rules and reasons; `/styleguide` (admins only)
shows every part live.

- Pick the theme with `APP_THEME` in `src/lib/app.ts`: `drafting` (default), `kraft` or
  `blueprint`. A theme is one file of CSS variables in `src/app/themes/`.
- Every page puts its content in a `<Window>` (`src/components/window.tsx`). The sidebar
  comes from `src/config/nav.ts`; below 768px it becomes a top bar with a menu drawer.
- Phones: the frame is handled; what each page shows on a small screen is the app's call.
  Add each new page to the list in `e2e/phone.spec.ts`. See `docs/DESIGN.md` → Phone.
- After `npx shadcn@latest add <name>`, check the new component on `/styleguide`: stock
  shadcn components pick up the colors and radius but not the pressable edges.

### The three themes

The same page under each theme. Only the theme file differs; the components are identical.

**`drafting`** (default): navy ink on a cool gray desk, navy primary button. The strongest
contrast.

![The drafting theme: a games table in a white window on a cool gray dotted desk](docs/images/theme-drafting.png)

**`kraft`**: a warm tan desk, near-black ink, amber primary button.

![The kraft theme: the same games table on a warm tan dotted desk with an amber button](docs/images/theme-kraft.png)

**`blueprint`**: a navy desk with white windows, seafoam primary button.

![The blueprint theme: the same games table on a navy dotted desk with a seafoam button](docs/images/theme-blueprint.png)

The screenshots are the "A data page" window on `/styleguide`. To retake them after a
visual change, open that page under each theme at 1280 pixels wide.

## Static pages in markdown

The text of a static page is a markdown file in `src/content`; `about.mdx`, `privacy.mdx` and
`terms.mdx` are there now. To add one, say Help, write `src/content/help.mdx`, starting with its
`# Help` heading, and add `src/app/help/page.tsx`:

```tsx
import { Prose } from "@/components/prose";
import Help from "@/content/help.mdx";

export default function HelpPage() {
  return <Prose><Help /></Prose>;
}
```

A page for members only starts with `await requireMember()`, like any other page. The footer
links are in `src/app/layout.tsx`.

- The files compile at build time, so a mistake in one fails the build, and nothing parses
  markdown at runtime.
- They are MDX: markdown that can also hold components and values. `{APP_NAME}` prints an
  imported constant, and `<ContactEmail />` needs no import because `src/mdx-components.tsx`
  provides it to every file. To show a literal `{` or `<`, write `\{` or `\<`. Comments are
  `{/* ... */}`.
- Type plain straight quotes; they come out curly.
- Typography is in `src/components/prose.tsx`. The paragraph right after the title is shown
  muted, for a date or subtitle.
- Tables need the `remark-gfm` plugin, which isn't installed. Add it by name in `next.config.ts`.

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
src/components/ui/   shadcn/ui components
src/components/ design system parts: app shell, window, page header, stat
src/app/themes/ one CSS file per theme
src/config/     the sidebar
src/content/    text of the static pages, in markdown
src/lib/        queries, authorization, rules, email, jobs
src/db/         schema and the connection
drizzle/        SQL migrations
e2e/            Playwright tests
scripts/        seed, copy production data down
docs/           DECISIONS.md, DESIGN.md
```
# app-template
