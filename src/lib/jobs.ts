import "server-only";
import { lt } from "drizzle-orm";
import { db, schema } from "@/db";

/**
 * Scheduled and background work. A job is a named async function, run by an authenticated
 * GET to /api/jobs/<name> (src/app/api/jobs/[name]/route.ts). Any scheduler that can send
 * an HTTP request with a header can run it: Vercel (vercel.json), Cloud Scheduler, cron + curl.
 *
 * Rules for jobs:
 *  - Idempotent: a scheduler may fire twice, and a failed run is retried by running it again.
 *    Record what was done in the database (a log row with a unique ref) and skip what's there.
 *  - Bounded: do a batch and return. If more remains, the next run picks it up.
 *  - Return a small JSON-able summary; it becomes the response and the log line.
 */
export const JOBS = {
  /** Housekeeping. Add the app's daily work here. */
  daily: async () => {
    const now = new Date();
    const sessions = await db.delete(schema.session).where(lt(schema.session.expiresAt, now)).returning({ id: schema.session.id });
    const verifications = await db.delete(schema.verification).where(lt(schema.verification.expiresAt, now)).returning({ id: schema.verification.id });
    return { expiredSessions: sessions.length, expiredVerifications: verifications.length };
  },
} satisfies Record<string, () => Promise<unknown>>;

export type JobName = keyof typeof JOBS;

export function isJobName(name: string): name is JobName {
  return Object.hasOwn(JOBS, name);
}
