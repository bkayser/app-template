import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * The framed surface all page content sits in: a dark edge, a hard offset underneath and a
 * soft drop onto the desk. One or more per page.
 *
 *   <Window>
 *     <WindowBar title="Games" meta="Spring 2027" />
 *     <WindowTabs current="/games" tabs={[{ href: "/games", label: "Schedule" }, ...]} />
 *     <WindowBody>...</WindowBody>
 *   </Window>
 */
export function Window({ className, ...props }: React.ComponentProps<"section">) {
  return <section data-slot="window" className={cn("overflow-hidden rounded-lg border border-edge bg-card text-card-foreground shadow-window", className)} {...props} />;
}

/** The title strip: where you are on the left, optional context (a season, a count) on the right. */
export function WindowBar({ title, meta, className }: { title: React.ReactNode; meta?: React.ReactNode; className?: string }) {
  return (
    <div data-slot="window-bar" className={cn("flex items-center gap-3 border-b border-input px-4 py-2 text-sm font-semibold", className)} style={{ background: "var(--window-bar)" }}>
      {/* The title always shows; a long meta is the one cut short. */}
      <span className="max-w-[60%] min-w-0 shrink-0 truncate">{title}</span>
      {meta && <span className="ml-auto min-w-0 truncate font-normal text-muted-foreground">{meta}</span>}
    </div>
  );
}

export type WindowTab = { href: string; label: string; count?: number };

/** Second-level navigation: views of the same thing. Each tab is a link, so each view has a URL. */
export function WindowTabs({ tabs, current, label = "Views" }: { tabs: WindowTab[]; current: string; label?: string }) {
  return (
    <nav aria-label={label} data-slot="window-tabs" className="flex gap-1 overflow-x-auto border-b border-input px-3 pt-2" style={{ background: "var(--window-strip)" }}>
      {tabs.map((t) => {
        const on = t.href === current;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "-mb-px flex items-center gap-2 rounded-t-lg border border-transparent px-3.5 py-1.5 text-sm whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              on ? "border-input border-b-card bg-card font-semibold" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
            {t.count != null && <span className="num rounded-sm bg-muted px-1.5 text-xs font-semibold text-foreground">{t.count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export function WindowBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="window-body" className={cn("flex flex-col gap-4 p-4 md:p-5", className)} {...props} />;
}
