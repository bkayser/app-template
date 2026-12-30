import type { Metadata } from "next";
import { Prose } from "@/components/prose";
import { Window, WindowBar, WindowBody } from "@/components/window";
import PrivacyPolicy from "@/content/privacy.mdx";
import { APP_NAME } from "@/lib/app";

export const metadata: Metadata = { title: `Privacy Policy | ${APP_NAME}` };

// Public: no requireMember(). Google's OAuth consent screen links to it, and verification reads it.
export default function PrivacyPage() {
  return (
    <Window>
      <WindowBar title="Privacy Policy" />
      <WindowBody>
        <Prose>
          <PrivacyPolicy />
        </Prose>
      </WindowBody>
    </Window>
  );
}
