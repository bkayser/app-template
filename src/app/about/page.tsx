import type { Metadata } from "next";
import { Prose } from "@/components/prose";
import About from "@/content/about.mdx";
import { APP_NAME } from "@/lib/app";

export const metadata: Metadata = { title: `About | ${APP_NAME}` };

// Public: no requireMember().
export default function AboutPage() {
  return (
    <Prose>
      <About />
    </Prose>
  );
}
