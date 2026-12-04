import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";

/** Can the app reach its database? */
export async function databaseReachable(): Promise<boolean> {
  try {
    await db.execute(sql`select 1`);
    return true;
  } catch {
    return false;
  }
}
