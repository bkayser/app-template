import { PageHeader } from "@/components/page-header";
import { Window, WindowBar, WindowBody } from "@/components/window";
import { requireMember } from "@/lib/session";

export default async function HomePage() {
  const me = await requireMember();
  return (
    <Window>
      <WindowBar title="Home" />
      <WindowBody>
        <PageHeader title={`Hello, ${me.name}`} />
        <p className="text-sm text-muted-foreground">
          You are signed in as <strong className="text-foreground">{me.email}</strong> ({me.role}). Replace this page with the app.
        </p>
      </WindowBody>
    </Window>
  );
}
