import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/app";

// Next.js requires this file, by this name, for the markdown in src/content. It says what
// markdown elements render as, and which components every file can use without importing them.
const components = {
  // Links within the app navigate without a page load; the rest are plain links.
  a: ({ href = "", ...props }) => (href.startsWith("/") ? <Link href={href} {...props} /> : <a href={href} {...props} />),
  ContactEmail: () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>,
} satisfies MDXComponents;

export function useMDXComponents(): MDXComponents {
  return components;
}
