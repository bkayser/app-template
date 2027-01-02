import Link from "next/link";
import { SignOutButton } from "@/app/_components/sign-out-button";
import { APP_NAME, APP_SHORT_NAME } from "@/lib/app";
import { BottomNav } from "./bottom-nav";
import { NavLinks } from "./nav-links";

/** The mark and the app's name, or its short name on a phone when `short`. */
function Logo({ short = false }: { short?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-lg text-lg leading-tight font-bold outline-none focus-visible:ring-3 focus-visible:ring-desk-ring/60">
      <span aria-hidden className="size-6 shrink-0 rounded-md bg-brand-mark shadow-[0_2px_0_var(--brand-mark-edge)]" />
      {short ? (
        <>
          <span className="md:hidden">{APP_SHORT_NAME}</span>
          <span className="hidden md:inline">{APP_NAME}</span>
        </>
      ) : (
        APP_NAME
      )}
    </Link>
  );
}

function FooterLinks() {
  return (
    <nav aria-label="Footer" className="flex flex-wrap gap-x-4 gap-y-1 px-1 text-sm text-desk-foreground/80">
      <Link href="/about" className="hover:underline">
        About
      </Link>
      <Link href="/privacy" className="hover:underline">
        Privacy Policy
      </Link>
      <Link href="/terms" className="hover:underline">
        Terms of Use
      </Link>
    </nav>
  );
}

/**
 * The frame every page sits in: the dotted desk, and on it either the sidebar plus the page's
 * windows (signed in) or a single centered column (signed out and public pages).
 * On a phone the sidebar's links move to a bar fixed to the bottom of the screen (BottomNav).
 * Text placed straight on the desk uses text-desk-foreground; everything else goes in a Window.
 */
export function AppShell({ member, children }: { member: { name: string; role: string } | null; children: React.ReactNode }) {
  if (!member) {
    return (
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-6 px-4 py-6 text-desk-foreground md:py-10">
        <header>
          <Logo />
        </header>
        <main className="flex flex-1 flex-col gap-6 text-foreground">{children}</main>
        <footer>
          <FooterLinks />
        </footer>
      </div>
    );
  }
  return (
    <div className="flex min-h-full flex-col pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-desk-foreground md:flex-row">
      {/* On a phone: one row with the mark, the short name and Sign out. The links are in the bottom bar. */}
      <header className="flex shrink-0 items-center gap-x-3 px-3 pt-4 sm:px-4 md:sticky md:top-0 md:h-dvh md:w-58 md:flex-col md:items-stretch md:gap-1 md:overflow-y-auto md:px-3 md:py-5">
        <div className="shrink-0 px-1 md:px-3 md:pb-4">
          <Logo short />
        </div>
        <nav aria-label="Main" className="hidden gap-1 md:flex md:flex-col">
          <NavLinks isAdmin={member.role === "admin"} />
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-2 text-[0.9375rem] font-medium md:mt-auto md:ml-0 md:px-3">
          <span className="min-w-0 flex-1 truncate">{member.name}</span>
          <SignOutButton />
        </div>
      </header>
      <div className="flex min-w-0 flex-1 flex-col gap-5 px-3 pt-5 pb-[calc(4.75rem+env(safe-area-inset-bottom))] sm:px-4 md:py-5 md:pr-5 md:pl-2">
        <main className="flex flex-1 flex-col gap-5 text-foreground">{children}</main>
        <footer>
          <FooterLinks />
        </footer>
      </div>
      <BottomNav isAdmin={member.role === "admin"} />
    </div>
  );
}
