import { Card, CardContent } from "@/components/ui/card";
import { requireMember } from "@/lib/session";

export default async function HomePage() {
  const me = await requireMember();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Hello, {me.name}</h1>
      <Card>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            You are signed in as <strong className="text-foreground">{me.email}</strong> ({me.role}). Replace this page with the app.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
