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
      <body className="flex min-h-full flex-col font-sans">
        <header className="bg-brand text-white">
          <div className="mx-auto flex w-full max-w-5xl items-center gap-6 px-4 py-3 md:px-8">
            <Link href="/" className="font-semibold">
              {APP_NAME}
            </Link>
            {member && (
              <nav aria-label="Main" className="flex flex-1 items-center gap-4 text-sm text-slate-300">
                <Link href="/" className="hover:text-white">
                  Home
                </Link>
                {member.role === "admin" && (
                  <Link href="/admin" className="hover:text-white">
                    Admin
                  </Link>
                )}
                <span className="ml-auto truncate text-slate-400">{member.name}</span>
                <SignOutButton />
              </nav>
            )}
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </body>
    </html>
  );
}
