import Link from "next/link";
import { SignOutButton } from "@/app/_components/sign-out-button";
import { APP_NAME } from "@/lib/app";
import { NavLinks } from "./nav-links";
import { PhoneNav } from "./phone-nav";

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
 * windows (signed in; below `md` the sidebar is a top bar with a drawer, phone-nav.tsx) or a single centered column (signed out and public pages).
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
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-edge bg-desk px-4 py-2 md:hidden">
        <PhoneNav member={member} />
        <Logo />
      </header>
      <header className="sticky top-0 hidden h-dvh w-58 shrink-0 flex-col gap-1 overflow-y-auto px-3 py-5 md:flex">
        <div className="px-3 pb-4">
          <Logo />
        </div>
        <nav aria-label="Main" className="flex flex-col gap-1">
          <NavLinks isAdmin={member.role === "admin"} />
        </nav>
        <div className="mt-auto flex items-center gap-2 px-3 text-[0.9375rem] font-medium">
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
