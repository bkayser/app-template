import type { Metadata } from "next";
import { Prose } from "@/components/prose";
import { Window, WindowBar, WindowBody } from "@/components/window";
import About from "@/content/about.mdx";
import { APP_NAME } from "@/lib/app";

export const metadata: Metadata = { title: `About | ${APP_NAME}` };

// Public: no requireMember().
export default function AboutPage() {
  return (
    <Window>
      <WindowBar title="About" />
      <WindowBody>
        <Prose>
          <About />
        </Prose>
      </WindowBody>
    </Window>
  );
}
