import type { Metadata } from "next";
import Link from "next/link";
import { APP_NAME } from "@/lib/app";
import { getCurrentMember } from "@/lib/session";
import { SignOutButton } from "./_components/sign-out-button";
import "./globals.css";

export const metadata: Metadata = {
  title: APP_NAME,
  // NEW APP: remove for a public site.
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const member = await getCurrentMember();
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <header className="border-b bg-card">
          <div className="mx-auto flex w-full max-w-5xl items-center gap-6 px-4 py-3 md:px-8">
            <Link href="/" className="font-semibold">
              {APP_NAME}
            </Link>
            {member && (
              <nav aria-label="Main" className="flex flex-1 items-center gap-4 text-sm text-muted-foreground">
                <Link href="/" className="hover:text-foreground">
                  Home
                </Link>
                {member.role === "admin" && (
                  <Link href="/admin" className="hover:text-foreground">
                    Admin
                  </Link>
                )}
                <span className="ml-auto truncate">{member.name}</span>
                <SignOutButton />
              </nav>
            )}
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
        <footer className="border-t">
          <nav aria-label="Footer" className="mx-auto flex w-full max-w-5xl gap-4 px-4 py-4 text-sm text-muted-foreground md:px-8">
            <Link href="/about" className="hover:text-foreground">
              About
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms of Use
            </Link>
          </nav>
        </footer>
      </body>
    </html>
  );
}
