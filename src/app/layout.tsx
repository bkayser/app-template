import type { Metadata } from "next";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import { AppShell } from "@/components/app-shell";
import { APP_NAME, APP_THEME } from "@/lib/app";
import { getCurrentMember } from "@/lib/session";
import "./globals.css";

export const metadata: Metadata = {
  title: APP_NAME,
  // NEW APP: remove for a public site.
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const member = await getCurrentMember();
  return (
    <html lang="en" data-theme={APP_THEME} className="h-full antialiased">
      <body className="min-h-full">
        <AppShell member={member}>{children}</AppShell>
      </body>
    </html>
  );
}
