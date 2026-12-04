import { requireMember } from "@/lib/session";

export default async function HomePage() {
  const me = await requireMember();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Hello, {me.name}</h1>
      <section className="card">
        <p className="text-sm text-slate-600">
          You are signed in as <strong>{me.email}</strong> ({me.role}). Replace this page with the app.
        </p>
      </section>
    </div>
  );
}
