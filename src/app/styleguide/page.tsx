import type { Metadata } from "next";
import { CalendarX, ChevronDown, Plus, Search } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Meter, Stat } from "@/components/stat";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Window, WindowBar, WindowBody, WindowTabs } from "@/components/window";
import { APP_NAME, APP_THEME, THEMES } from "@/lib/app";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Style guide | ${APP_NAME}` };

const TABS = [
  { href: "/styleguide", label: "Schedule" },
  { href: "/styleguide?view=open", label: "Needs a mentor", count: 17 },
  { href: "/styleguide?view=mine", label: "My games" },
];

const GAMES = [
  { time: "9:00 AM", day: "Sat Mar 6", home: "Riverside United", away: "Lakeview SC", division: "U14 Girls", field: "Harmony 2", mentor: "Priya Raman", report: "Filed" },
  { time: "9:00 AM", day: "Sat Mar 6", home: "Northgate FC", away: "Eastfield Rovers", division: "U16 Boys", field: "Harmony 3", mentor: null, report: "Not started" },
  { time: "10:45 AM", day: "Sat Mar 6", home: "Cedar Mill Blue", away: "Tigard Select", division: "U13 Boys", field: "Delta 1", mentor: "Tom Hadley", report: "Draft" },
  { time: "9:00 AM", day: "Sun Mar 7", home: "Harbor City", away: "Riverside United", division: "U14 Girls", field: "Harmony 2", mentor: "Ana Beltran", report: "Overdue" },
] as const;

const REPORT_BADGE = { Filed: "success", Draft: "info", Overdue: "destructive", "Not started": "ghost" } as const;

const SWATCHES = [
  ["desk", "bg-desk"],
  ["card", "bg-card"],
  ["primary", "bg-primary"],
  ["muted", "bg-muted"],
  ["table-head", "bg-table-head"],
  ["selected", "bg-selected"],
  ["success", "bg-success"],
  ["info", "bg-info"],
  ["warning", "bg-warning"],
  ["destructive-soft", "bg-destructive-soft"],
  ["edge", "bg-edge"],
  ["brand-mark", "bg-brand-mark"],
] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="border-b border-border pb-1.5 text-sm font-semibold tracking-wide text-muted-foreground uppercase">{title}</h2>
      {children}
    </section>
  );
}

/**
 * A living reference for the design system: every component, in the app's own theme, plus a
 * preview of the other themes. Admins only, so it can ship. Rules and reasons: docs/DESIGN.md.
 */
export default async function StyleGuidePage() {
  await requireAdmin();
  return (
    <>
      <Window>
        <WindowBar title="Style guide" meta={`Theme: ${APP_THEME}`} />
        <WindowBody className="gap-8">
          <PageHeader title="Style guide" description="The parts every page is built from. Copy from here; the reasons are in docs/DESIGN.md." />

          <Section title="Type">
            <p className="text-2xl font-bold tracking-tight">Page title, 24 bold</p>
            <p className="font-semibold">Section heading, 16 semibold</p>
            <p className="text-sm">Body and table text, 14 regular. IBM Plex Sans throughout.</p>
            <p className="text-sm text-muted-foreground">Secondary text, 14 muted.</p>
            <p className="text-sm">
              Numbers use the <code className="num">num</code> class: <span className="num">9:00 AM · 1,284 · $4,250.00 · #A-1047</span>
            </p>
          </Section>

          <Section title="Color tokens">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {SWATCHES.map(([name, cls]) => (
                <li key={name} className="text-xs">
                  <span className={`block h-10 rounded-md border border-input ${cls}`} />
                  <span className="num mt-1 block">{name}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Buttons">
            <div className="flex flex-wrap items-center gap-3">
              <Button>
                <Plus data-icon="inline-start" /> Add game
              </Button>
              <Button variant="outline">Import</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Remove</Button>
              <Button variant="link">Link</Button>
              <Link href="/styleguide" className={buttonVariants({ variant: "outline" })}>
                Link styled as a button
              </Link>
              <Button disabled>Disabled</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg">Large</Button>
              <Button>Default</Button>
              <Button size="sm">Small</Button>
              <Button size="xs">Extra small</Button>
            </div>
            <p className="text-sm text-muted-foreground">One primary button per window. Filters are outline buttons; the active one sets aria-pressed.</p>
          </Section>

          <Section title="Badges">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success">Filed</Badge>
              <Badge variant="info">Draft</Badge>
              <Badge variant="warning">Due soon</Badge>
              <Badge variant="destructive">Overdue</Badge>
              <Badge variant="secondary">U14 Girls</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge>Primary</Badge>
            </div>
          </Section>

          <Section title="Form">
            <form className="grid max-w-2xl gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="sg-name">Name</Label>
                <Input id="sg-name" defaultValue="Jo Mercer" />
              </div>
              <div>
                <Label htmlFor="sg-email">Email</Label>
                <Input id="sg-email" type="email" defaultValue="not-an-address" aria-invalid aria-describedby="sg-email-error" />
                <p id="sg-email-error" className="mt-1 text-sm text-destructive">
                  Enter a full email address.
                </p>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="sg-notes">Notes</Label>
                <Input id="sg-notes" placeholder="Optional" />
                <p className="mt-1 text-xs text-muted-foreground">Help text sits under the field, muted.</p>
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <Button type="button">Save</Button>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </div>
            </form>
          </Section>

          <Section title="Empty state">
            <EmptyState icon={CalendarX} title="No games this weekend" action={<Button variant="outline">Import a schedule</Button>}>
              Games appear here once a schedule is imported or a game is added by hand.
            </EmptyState>
          </Section>
        </WindowBody>
      </Window>

      <Window>
        <WindowBar title="A data page" meta="Spring 2027" />
        <WindowTabs tabs={TABS} current="/styleguide" />
        <WindowBody>
          <PageHeader title="Games">
            <Button variant="outline">Import</Button>
            <Button>
              <Plus data-icon="inline-start" /> Add game
            </Button>
          </PageHeader>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1.6fr]">
            <Stat label="Games this weekend" value={48} note="30 Saturday, 18 Sunday" />
            <Stat label="Need a mentor" value={17} note="8 Saturday, 9 Sunday" tone="attention" />
            <Stat label="Reports overdue" value={6} note="Oldest is 9 days late" />
            <div className="flex flex-col justify-center gap-2 rounded-lg border border-input px-4 py-3 shadow-well">
              <Meter label="Saturday" value={22} max={30} />
              <Meter label="Sunday" value={9} max={18} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-52 flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input aria-label="Search games" placeholder="Search teams, referees, fields" className="pl-9" />
            </div>
            <Button variant="outline" aria-pressed>
              This weekend
            </Button>
            <Button variant="outline">
              Division <ChevronDown data-icon="inline-end" />
            </Button>
            <Button variant="outline">
              Field <ChevronDown data-icon="inline-end" />
            </Button>
            <span className="num ml-auto text-sm text-muted-foreground">48 games</span>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <input type="checkbox" aria-label="Select all games" className="size-4 align-middle accent-(--ring)" />
                </TableHead>
                <TableHead>When</TableHead>
                <TableHead>Match</TableHead>
                <TableHead>Division</TableHead>
                <TableHead>Field</TableHead>
                <TableHead>Mentor</TableHead>
                <TableHead>Report</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {GAMES.map((g, i) => (
                <TableRow key={`${g.day}-${g.home}`} aria-selected={i === 1}>
                  <TableCell>
                    <input type="checkbox" aria-label={`Select ${g.home} v ${g.away}`} defaultChecked={i === 1} className="size-4 align-middle accent-(--ring)" />
                  </TableCell>
                  <TableCell>
                    <div className="num font-semibold">{g.time}</div>
                    <div className="text-xs text-muted-foreground">{g.day}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold">{g.home}</div>
                    <div className="text-xs text-muted-foreground">v {g.away}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{g.division}</Badge>
                  </TableCell>
                  <TableCell>{g.field}</TableCell>
                  <TableCell>
                    {g.mentor ?? (
                      <Button variant="outline" size="sm">
                        Assign
                      </Button>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={REPORT_BADGE[g.report]}>{g.report}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="num flex-1">1 to 4 of 48</span>
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm">
              Next
            </Button>
          </div>
        </WindowBody>
      </Window>

      <Window>
        <WindowBar title="Phone" meta="Below 768px" />
        <WindowBody className="md:flex-row md:gap-8">
          <div className="max-w-prose space-y-3 text-sm">
            <p>The frame adapts by itself. Each page decides what matters on a small screen.</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>The sidebar becomes a top bar with a menu button that opens a drawer. Both read src/config/nav.ts.</li>
              <li>Windows go full width. Window tabs and tables scroll sideways inside their frame; the page itself never does.</li>
              <li>Fields use 16px text, so iOS doesn&apos;t zoom in when one takes focus.</li>
              <li>Write the phone layout first and add columns with sm:, md: and lg:.</li>
              <li>For a table people really use on a phone, hide the columns they can do without (hidden md:table-cell) or show a list below md.</li>
            </ul>
            <p className="text-muted-foreground md:hidden">On a wider screen, this shows your home page at phone width.</p>
          </div>
          {/* A real page in a narrow frame: its breakpoints follow the frame, so this is what a phone gets. */}
          <iframe src="/" title="Home page at phone width" loading="lazy" className="hidden h-[640px] w-[390px] shrink-0 rounded-lg border border-edge shadow-window md:block" />
        </WindowBody>
      </Window>

      <Window>
        <WindowBar title="Themes" meta="Set APP_THEME in src/lib/app.ts" />
        <WindowBody>
          <p className="text-sm text-muted-foreground">The same components under each theme file in src/app/themes.</p>
          <div className="grid gap-4 lg:grid-cols-3">
            {THEMES.map((theme) => (
              <div key={theme} data-theme={theme} className="desk rounded-lg border border-input p-4">
                <Window>
                  <WindowBar title={theme} meta={theme === APP_THEME ? "In use" : undefined} />
                  <WindowBody className="gap-3 p-4 md:p-4">
                    <Stat label="Need a mentor" value={17} tone="attention" />
                    <div className="flex flex-wrap gap-2">
                      <Button>Add game</Button>
                      <Button variant="outline">Import</Button>
                      <Button variant="link">Details</Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="success">Filed</Badge>
                      <Badge variant="info">Draft</Badge>
                      <Badge variant="destructive">Overdue</Badge>
                    </div>
                  </WindowBody>
                </Window>
              </div>
            ))}
          </div>
        </WindowBody>
      </Window>
    </>
  );
}
