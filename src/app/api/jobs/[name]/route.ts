import { timingSafeEqual } from "node:crypto";
import { isJobName, JOBS } from "@/lib/jobs";

// Vercel's limit for one invocation. In a container there is no limit; keep jobs bounded anyway.
export const maxDuration = 300;

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return false;
  const got = Buffer.from(request.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

/**
 * Runs a job from src/lib/jobs.ts. The scheduler sends `Authorization: Bearer $CRON_SECRET`
 * (Vercel does this for schedules in vercel.json; with Cloud Scheduler, set the header).
 * The job runs to completion before the response, so the status code is the job's result
 * and a scheduler that retries on 5xx retries real failures.
 */
export async function GET(request: Request, { params }: RouteContext<"/api/jobs/[name]">) {
  if (!authorized(request)) return new Response("Unauthorized", { status: 401 });
  const { name } = await params;
  if (!isJobName(name)) return new Response("No such job", { status: 404 });

  const started = Date.now();
  try {
    const result = await JOBS[name]();
    console.log(`job ${name}: ok in ${Date.now() - started}ms`, JSON.stringify(result));
    return Response.json({ job: name, ok: true, result }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error(`job ${name}: failed after ${Date.now() - started}ms`, e);
    return Response.json({ job: name, ok: false }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
