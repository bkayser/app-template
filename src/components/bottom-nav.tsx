"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Ellipsis } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { isCurrent, navFor, phoneNav } from "@/config/nav";
import { cn } from "@/lib/utils";

const SLOT = "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[0.6875rem] leading-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset";
const ON = "font-bold text-foreground shadow-[inset_0_3px_0_var(--edge)]";
const OFF = "font-medium text-muted-foreground";

/**
 * A phone's navigation: the sidebar's links in a bar fixed to the bottom of the screen. Hidden from
 * `md` up, where the sidebar shows. It holds five links; with more, the rest are under More.
 */
export function BottomNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { bar, more } = phoneNav(navFor(isAdmin));
  const inMore = more.some((item) => isCurrent(item.href, pathname));

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-edge bg-card pb-[env(safe-area-inset-bottom)] text-foreground md:hidden">
      <div className="mx-auto flex h-14 max-w-xl items-stretch">
        {bar.map(({ href, label, icon: Icon }) => {
          const current = isCurrent(href, pathname);
          return (
            <Link key={href} href={href} aria-current={current ? "page" : undefined} className={cn(SLOT, current ? ON : OFF)}>
              <Icon className="size-5 shrink-0" aria-hidden />
              <span className="max-w-full truncate">{label}</span>
            </Link>
          );
        })}
        {more.length > 0 && (
          <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} className={cn(SLOT, inMore ? ON : OFF)}>
            <Ellipsis className="size-5 shrink-0" aria-hidden />
            More
          </button>
        )}
      </div>
      {more.length > 0 && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="bottom" className="gap-1 rounded-t-xl border-edge p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <SheetTitle className="px-3 py-2 text-sm font-semibold text-muted-foreground">More</SheetTitle>
            {more.map(({ href, label, icon: Icon }) => {
              const current = isCurrent(href, pathname);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={current ? "page" : undefined}
                  // Closed here, not from an effect on the path: the panel should go as soon as the link is tapped.
                  onClick={() => setOpen(false)}
                  className={cn("flex min-h-11 items-center gap-3 rounded-lg px-3 text-base font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50", current && "bg-info font-bold")}
                >
                  <Icon className="size-5 shrink-0" aria-hidden />
                  {label}
                </Link>
              );
            })}
          </SheetContent>
        </Sheet>
      )}
    </nav>
  );
}
