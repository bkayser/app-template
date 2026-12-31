import Link from "next/link";
import { SignOutButton } from "@/app/_components/sign-out-button";
import { APP_NAME } from "@/lib/app";
import { NavLinks } from "./nav-links";

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-lg text-lg leading-tight font-bold outline-none focus-visible:ring-3 focus-visible:ring-desk-ring/60">
      <span aria-hidden className="size-6 shrink-0 rounded-md bg-brand-mark shadow-[0_2px_0_var(--brand-mark-edge)]" />
      {APP_NAME}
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
    <div className="flex min-h-full flex-col text-desk-foreground md:flex-row">
      <header className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-3 px-4 pt-4 md:sticky md:top-0 md:h-dvh md:w-58 md:flex-col md:flex-nowrap md:items-stretch md:gap-1 md:overflow-y-auto md:px-3 md:py-5">
        <div className="mr-4 px-1 md:mr-0 md:px-3 md:pb-4">
          <Logo />
        </div>
        <nav aria-label="Main" className="flex flex-wrap gap-1 md:flex-col md:flex-nowrap">
          <NavLinks isAdmin={member.role === "admin"} />
        </nav>
        <div className="ml-auto flex items-center gap-2 text-[0.9375rem] font-medium md:mt-auto md:ml-0 md:px-3">
          <span className="min-w-0 flex-1 truncate">{member.name}</span>
          <SignOutButton />
        </div>
      </header>
      <div className="flex min-w-0 flex-1 flex-col gap-5 px-4 py-5 md:pl-2 md:pr-5">
        <main className="flex flex-1 flex-col gap-5 text-foreground">{children}</main>
        <footer>
          <FooterLinks />
        </footer>
      </div>
    </div>
  );
}
