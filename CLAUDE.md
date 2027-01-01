# CLAUDE.md

@AGENTS.md

## Project

NEW APP: one paragraph on what this app is and who uses it.

Built from `app-template`: a server-rendered Next.js CRUD app on Postgres that deploys to
Vercel today and runs unchanged as a container anywhere else. The reasons behind every rule
below are in `docs/DECISIONS.md`; read it before proposing a change to the architecture.

## Bill's role and workflow

- Bill is the solo developer and maintainer. Treat him as a peer: be direct, push back on
  bad ideas, ask rather than guess.
- **Three environments.** Local (Docker Postgres), staging (the `staging` branch) and
  production (the `production` branch). Work lands on `main`; nothing deploys from `main`.
  - `npm run staging:deploy` force-pushes the current commit to `staging`.
  - `npm run prod:deploy` force-pushes `origin/main` to `production`.
  - Ask before any push and before either deploy.
- Each environment applies its own migrations when it deploys (`vercel-build`).
- Staging is a sandbox for user testing and holds copies of production data.
  `npm run staging:refresh -- --yes` replaces staging's data with production's;
  `npm run db:pull-prod` does the same for the local database. Production is only read.
- **Every `git push` runs the pre-push hook** (`.husky/pre-push`):
  `npm run typecheck && npm run lint && npm test && npm run test:e2e`.
  The last step is the full Playwright suite, so the Docker Postgres must be up
  (`npm run db:up`). The deploy shortcuts are pushes, so the hook guards them too. It is the
  only place Playwright runs automatically; CI does not run it. Never bypass it with
  `--no-verify` unless Bill says to. Details: README → The pre-push hook.

## Architecture rules

Each rule has its reason, so you can judge cases the rule doesn't name. The ones marked
(lint) fail `npm run lint`.

1. **Postgres is the only stateful dependency, reached with `pg` through `src/db`.** (lint)
   No Supabase client, no Neon driver, no Vercel KV/Blob/Postgres. Reason: any Postgres host
   then works, and leaving one is `pg_dump` plus a new `DATABASE_URL`.
2. **`src/app` never touches the database.** (lint) Pages, layouts, route handlers and server
   actions call functions in `src/lib`. Reason: one place for queries and authorization, and
   nothing reaches the data without passing through it.
3. **Authorization is `src/lib/session.ts`, on the server, every time.** Every page and
   action that needs a member starts with `requireMember()` or `requireAdmin()`. Never trust
   an id or role sent by the client. No Postgres RLS as the authorization layer. Reason:
   role and status are read from the `members` row per request, so a removal or role change
   takes effect at once, and the rules are code that can be tested.
4. **Auth is Better Auth, in this app and this database.** No hosted auth service. Reason:
   auth is the hardest thing to migrate (sessions, OAuth links); here it moves with the data.
5. **No edge runtime, no middleware that needs it.** (lint) Reason: the app must run as one
   plain Node server (`output: "standalone"`), which is what the Dockerfile ships.
6. **The Dockerfile must keep building.** CI builds it on every push. `next build` must
   succeed with no environment variables except the placeholder in the Dockerfile. Reason:
   that build is the proof the app can leave Vercel.
7. **Anything vendor-specific sits behind one file in `src/lib`.** Email is `email.ts`
   (Resend). Files, when needed, get a `storage.ts` speaking the S3 API. Reason: swapping a
   vendor is then a one-file change.
8. **Scheduled work is a job in `src/lib/jobs.ts`,** run by `GET /api/jobs/<name>` with the
   `CRON_SECRET` bearer token. Jobs are idempotent and bounded. No platform queue or cron
   API in the code. Reason: any scheduler that can send an HTTP request can run them.
9. **"Is this production?" is `isProduction()` in `src/lib/app.ts`,** never `NODE_ENV` or
   `VERCEL_ENV` directly. Reason: it works on every host, and staging is not production.

## Commands

| Task | Command |
|---|---|
| Dev server | `npm run dev` |
| Types, lint, unit tests | `npm run check` |
| End-to-end tests | `npm run test:e2e` (Playwright; rebuilds `app_test`, own server on port 3100, no email; needs the Docker Postgres up) |
| New migration | edit `src/db/schema.ts`, then `npm run db:generate`; review the SQL in `drizzle/` |
| Apply migrations | `npm run db:migrate` |
| Seed the first admin (idempotent) | `npm run db:seed` |
| Local DB up / down / wipe and rebuild | `npm run db:up`, `npm run db:down`, `npm run db:reset` |
| Build the container | `npm run docker:build` |
| Deploy to staging / production | `npm run staging:deploy`, `npm run prod:deploy` |
| Copy production data to staging | `npm run staging:refresh -- --yes` (reads `.env.prod`, replaces the database in `.env.staging`) |
| Apply this checkout's migrations to staging | `npm run staging:migrate` |
| Copy production data to the local database | `npm run db:pull-prod` (reads `.env.prod`, replaces `app_dev`) |

- Local Postgres runs in Docker (`docker-compose.yml`) on host port **5440**, user and
  password `app`/`app`, databases `app_dev` and `app_test`.
- Never point local dev or tests at the production or staging database.
- `.env.prod` and `.env.staging` hold hosted database URLs for the copy scripts only. Never
  copy them into a worktree, never load them into the app.

## Where things live

- `src/db/schema.ts` — app tables. `src/db/auth-schema.ts` — Better Auth's tables.
- `src/lib/session.ts` — `getCurrentMember`, `requireMember`, `requireAdmin`.
- `src/lib/auth.ts` — Better Auth config: Google (when configured) and emailed sign-in link;
  the invite-only hooks. `src/lib/members.ts` — the member list, which is the invite list.
- `src/lib/rules.ts` — business rules as pure functions, unit-tested in `rules.test.ts`.
  Put new rules here, not in components or actions.
- `src/lib/audit.ts` — `audit()`; call it from the `src/lib` function that makes a change.
- `src/lib/email.ts` — the only sender. `src/lib/jobs.ts` — scheduled work.
- `src/app/admin/actions.ts` — the model server action: authorize, call `src/lib`, revalidate,
  return a state the form renders.
- `src/components/ui/` — shadcn/ui components (style `base-nova`, on Base UI;
  `components.json`). Build pages from these, and add new ones with
  `npx shadcn@latest add <name>` rather than hand-rolling controls. Colors come from the
  theme tokens (`bg-primary`, `text-muted-foreground`, `border-input`), not raw Tailwind
  hues. `Select` and `Combobox` take a `name` and submit
  with the form like native controls.
- **Design system** (`docs/DESIGN.md`; read it before any UI work; live at `/styleguide`).
  Theme = one file of CSS variables in `src/app/themes/`, chosen by `APP_THEME` in
  `src/lib/app.ts`; token mapping, fonts and shadows in `src/app/globals.css`. Every page
  puts its content in a `<Window>` (`src/components/window.tsx`: `WindowBar`, `WindowTabs`,
  `WindowBody`) with a `<PageHeader>`; the frame is `src/components/app-shell.tsx` and the
  sidebar is `src/config/nav.ts`, which also fills the phone drawer (`phone-nav.tsx`). Also `stat.tsx` (`Stat`, `Meter`) and `empty-state.tsx`.
  A new look is a new theme file, never a component edit. Numbers get the `num` class.
- `src/content/*.mdx` — the text of static pages, in markdown. A page in `src/app` imports the
  file and wraps it in `<Prose>` (`src/components/prose.tsx`). Write static text here, not as
  JSX. How to add one: README → Static pages in markdown.
- `src/app/about/`, `src/app/privacy/`, `src/app/terms/` — public pages, no `requireMember()`.
  Their text is a placeholder until the app's owner supplies or approves the wording.
- `e2e/` — Playwright flows; `e2e/helpers.ts` signs in through the real emailed-link flow.
  `phone.spec.ts` runs at phone size: add every new page to its list, which fails any page
  that scrolls sideways.

## Invariants — do not break

- **Invite-only.** Only an address on a `members` row that isn't `removed` can get a user,
  a session, or a sign-in email. The sign-in page never reveals who is on the list.
- **Migrations are additive-first.** Never drop or rename a column in the same deploy that
  stops using it.
- **Email outside production always goes to `DEV_EMAIL_OVERRIDE`** or the console. Staging
  holds real people's addresses, so this is what keeps staging from mailing them.
- **Production is never written from a dev machine,** except by the seed script. The copy
  scripts only read it.
- **Forms using `useActionState`** use
  `<form action={formAction} onSubmit={keepFormOnSubmit(formAction)}>`
  (`src/lib/use-keep-form.ts`). React 19 otherwise resets the form after the action, wiping
  input and reverting `<select>`s.
- This is Next.js 16. Read `node_modules/next/dist/docs/` before using framework APIs.
