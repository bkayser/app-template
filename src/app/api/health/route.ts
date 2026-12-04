import { databaseReachable } from "@/lib/health";

/** For container health checks and uptime monitors. Public; says nothing beyond up or down. */
export async function GET() {
  const ok = await databaseReachable();
  return Response.json({ ok }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
