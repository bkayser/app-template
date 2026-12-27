/**
 * Typography for a markdown page from src/content. The page starts with its `# Title`; the
 * paragraph right after it is shown muted, for a date or subtitle.
 */
export function Prose({ children }: { children: React.ReactNode }) {
  return (
    <article className="max-w-2xl space-y-4 text-sm leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_h1]:mb-1 [&_h1]:text-2xl [&_h1]:font-semibold [&_h1+p]:text-muted-foreground [&_h2]:pt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
      {children}
    </article>
  );
}
