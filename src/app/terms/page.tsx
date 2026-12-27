import type { Metadata } from "next";
import { Prose } from "@/components/prose";
import TermsOfUse from "@/content/terms.mdx";
import { APP_NAME } from "@/lib/app";

export const metadata: Metadata = { title: `Terms of Use | ${APP_NAME}` };

// Public: no requireMember(). Google's OAuth consent screen can link to it.
export default function TermsPage() {
  return (
    <Prose>
      <TermsOfUse />
    </Prose>
  );
}
