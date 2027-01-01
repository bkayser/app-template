"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/config/nav";
import { cn } from "@/lib/utils";

/** The sidebar and phone drawer links. Client-side only to know which one is the current page. */
export function NavLinks({ isAdmin, onNavigate }: { isAdmin: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {NAV.filter((item) => isAdmin || !item.adminOnly).map(({ href, label, icon: Icon }) => {
        const current = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={current ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg border border-transparent px-3 py-2 text-base font-semibold whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-desk-ring/60",
              current ? "border-edge bg-card font-bold text-foreground shadow-[0_2px_0_var(--edge-soft)]" : "hover:bg-card/40",
            )}
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            {label}
          </Link>
        );
      })}
    </>
  );
}
