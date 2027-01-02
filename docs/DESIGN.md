# Design system: Workbench

The look and the building blocks every app made from this template shares. It exists so a
family of apps feels like one family, and so a page can be built from parts that already
agree with each other.

See it running at `/styleguide` (admins only). That page is the reference; this file is the
reasons.

## What it is for

Data-heavy tools: tables, search and filter, layered navigation, forms. The brief was more
visual depth than a plain shadcn app, while staying stable, efficient and businesslike.

The idea is a **workbench**: a faintly dotted desk, and on it framed white **windows** that
hold the work. Depth comes from hard offset edges (a window sits on the desk, a button can
be pressed), not from blur, gradients or glass. Text is dark ink on white at all times.

## Principles

1. **Content lives in windows.** A page is one or more `<Window>`s on the desk. Nothing but
   the sidebar and footer sits on the desk itself.
2. **Contrast first.** Body text is the `foreground` ink on white. Muted text is still
   readable (it passes WCAG AA on white and on the table header). Color is never the only
   signal: a status badge always has a word.
3. **Depth means something.** An offset edge under a control says "this presses". The window
   edge says "this is the work surface". Don't add shadows for decoration.
4. **The desk texture stays faint.** The dots are texture. If they compete with text, they
   are too strong. Graph-paper lines were tried and rejected for this reason.
5. **One primary action per window.** Everything else is an outline button.
6. **Numbers line up.** Times, counts, money and ids use the `num` class (IBM Plex Mono).
7. **Themes change values, never components.** If a look needs a component edit, it is not
   a theme.

## Where it is

| What | Where |
|---|---|
| Theme files (colors, edges) | `src/app/themes/*.css` |
| Token mapping, fonts, radius, shadows, desk | `src/app/globals.css` |
| Which theme the app uses | `APP_THEME` in `src/lib/app.ts` |
| Frame: desk, sidebar, footer | `src/components/app-shell.tsx`, `nav-links.tsx` |
| Top bar and drawer on a phone | `src/components/phone-nav.tsx` |
| Sidebar and drawer items | `src/config/nav.ts` |
| Window, title bar, tabs, body | `src/components/window.tsx` |
| Page title and actions | `src/components/page-header.tsx` |
| Headline numbers, progress | `src/components/stat.tsx` |
| Empty lists | `src/components/empty-state.tsx` |
| Controls (shadcn/ui, restyled) | `src/components/ui/` |
| Living reference | `src/app/styleguide/page.tsx` |

## Themes

Three ship. They differ only in the variables in their file.

| Theme | Desk | Ink | Primary button | Use it when |
|---|---|---|---|---|
| `drafting` (default) | cool gray | navy | navy | the default; strongest contrast |
| `kraft` | warm tan | near black | amber | a warmer, more tactile tool |
| `blueprint` | navy | navy on white | seafoam | a darker frame around white work surfaces |

**Choose one:** set `APP_THEME` in `src/lib/app.ts`. The root layout writes it to
`<html data-theme>`.

**Make a new one:** copy `src/app/themes/drafting.css`, change the selector to
`[data-theme="yours"]`, change values, import it in `globals.css`, and add the name to
`THEMES` in `src/lib/app.ts`. It then appears in the style guide's theme preview. Check
there that body text, muted text, the primary button label and each badge are easy to read.

A brand color for a new app usually means changing `--primary`, `--primary-edge`,
`--ring` and `--brand-mark` in a copy of `drafting`.

There is no dark mode. Windows are white in every theme; `blueprint` is the option for
people who want a dark frame.

## Tokens

Use the Tailwind classes these generate (`bg-primary`, `text-muted-foreground`,
`border-input`, `shadow-window`), never raw hues like `bg-blue-600`.

- **Surfaces:** `desk` (the ground), `card` (windows and controls), `muted` (quiet fills),
  `table-head`, `selected` (a chosen row).
- **Ink:** `foreground`, `muted-foreground`, `desk-foreground` (text placed on the desk).
- **Lines:** `border` (hairlines inside a window), `input` (control and panel outlines),
  `edge` (the window frame), `control-edge` (pressable outlines).
- **Action:** `primary`, `primary-foreground`, `primary-edge`, `ring` (focus and the
  active filter).
- **Links in text and tables:** `text-info-foreground`, never `text-primary`, which is a
  button fill and too pale for text in `kraft` and `blueprint`.
- **Status:** `success`, `info`, `warning`, each with `-foreground`; `destructive` with
  `destructive-soft`. These are fill-and-text pairs: `bg-success text-success-foreground`.
- **Depth:** `shadow-window`, `shadow-press`, `shadow-press-primary`, `shadow-well` (the
  inset bottom line on panels and stats).
- **Shape:** `--radius` is 6px. Controls and windows use `rounded-lg`; badges `rounded-sm`.

## Type

IBM Plex Sans for everything, IBM Plex Mono for numbers. Both are installed from npm
(`@fontsource-variable/ibm-plex-sans`, `@fontsource/ibm-plex-mono`) and bundled with the
app, so the build needs no network and nothing is fetched from Google at run time.

| Use | Classes |
|---|---|
| Page title (one `h1`, via `PageHeader`) | `text-2xl font-bold tracking-tight` |
| Section heading | `font-semibold` |
| Body, table cells | `text-sm` |
| Secondary | `text-sm text-muted-foreground` |
| Table header, fine print | `text-xs` |
| Sidebar | `text-base font-semibold`, 20px icons |

## Building a page

```tsx
<Window>
  <WindowBar title="Games" meta="Spring 2027" />
  <WindowTabs current="/games" tabs={[{ href: "/games", label: "Schedule" }, { href: "/games/open", label: "Needs a mentor", count: 17 }]} />
  <WindowBody>
    <PageHeader title="Games">
      <Button variant="outline">Import</Button>
      <Button>Add game</Button>
    </PageHeader>
    {/* Stat row, filter row, Table, pager */}
  </WindowBody>
</Window>
```

- **Navigation has three layers:** the sidebar (areas of the app, `src/config/nav.ts`),
  window tabs (views of one area; each is a link with its own URL), then filters.
- **Filters** are outline buttons in a row above the table. The active one gets
  `aria-pressed`, which also styles it.
- **Tables** go in `<Table>`; mark a chosen row with `aria-selected`. Put the primary
  identifier in `font-semibold` and secondary detail under it in `text-xs
  text-muted-foreground`.
- **Status** is a `<Badge>`: `success`, `info`, `warning`, `destructive`; `secondary` for
  neutral categories.
- **Empty lists** show an `<EmptyState>` with the reason and the one next step.
- **A sub-panel inside a window** (like "Add a member") is
  `rounded-lg border border-input p-4 shadow-well`. Don't nest a Window in a Window.

## Phone

The template handles the frame. Each app decides what its pages show on a small screen,
because that depends on the data.

What the template does below `md` (768px):

- The sidebar becomes a sticky top bar with a menu button, which opens a drawer holding the
  same links, the member's name and Sign out. Both read `src/config/nav.ts`, so a new item
  shows up in both.
- Windows go full width. Window tabs and tables scroll sideways inside their frame; the page
  itself never does.
- `Input`, `Select` and `Combobox` use 16px text, because iOS Safari zooms the page when a
  field with smaller text takes focus. Keep that in any new text field: `text-base md:text-sm`.

And on a touch screen at any width (`pointer-coarse:`): buttons (except the `xs` and icon
sizes), fields and the items in a select's list are 44px tall. A page doesn't set this.

A window bar always shows its title; long text beside it is the part cut short.

What a page decides:

- **Layout:** write the phone layout first and add columns with `sm:`, `md:` and `lg:`.
- **Tables:** sideways scroll is fine for admin tools. For a table people really use on a
  phone, hide the columns they can do without (`hidden md:table-cell`) or show a list
  below `md`.
- **Filters:** they wrap. If they fill the screen before the data starts, put them in a
  `Sheet`.

`e2e/phone.spec.ts` checks the drawer and that no page is wider than the phone. Add each new
page to its list. It runs Chromium at phone size, so anything particular to Safari still
needs a look on a real iPhone.

## Retrofitting an existing app

For an app already on shadcn/ui and Tailwind 4 (MentorMyGames):

1. Copy `src/app/themes/`, and the `@theme inline`, `:root` and `@layer` blocks of
   `globals.css`. Install the two font packages and import them in the root layout.
2. Set `data-theme` on `<html>`.
3. Copy `src/components/window.tsx`, `page-header.tsx`, `stat.tsx`, `empty-state.tsx`,
   and the restyled `src/components/ui/` files (diff them against the app's own first).
4. Swap the app's layout for `AppShell` (with `nav-links.tsx` and `phone-nav.tsx`), moving its nav items into `src/config/nav.ts`.
5. Page by page, wrap content in a `Window` and replace raw hues with tokens.

For an app with hand-written CSS classes (KFF-Portal), steps 1 and 2 give the tokens; map
its `.btn` and `.card` classes onto them before adopting components.

The NCEF design system is separate and is not derived from this one.

## How it was chosen

Eight contrasting directions were drawn on one screen, then three blends of the favorite
("Workbench", for depth with a technical feel) carrying the contrast of the runner-up.
Drafting table won; dots replaced graph lines; the sidebar text was enlarged; IBM Plex Sans
was picked over Instrument Sans, Geist and Figtree. The other two blends became the
alternate themes.
