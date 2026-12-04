import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;
// `next build` imports every route to collect page data, and a container build has no
// database. Nothing connects until the first query, so only a running server must have the URL.
if (!connectionString && process.env.NEXT_PHASE !== "phase-production-build") {
  throw new Error("DATABASE_URL is not set");
}

// Plain node-postgres: works with any Postgres (local Docker, Neon's pooled URL, Cloud SQL, RDS)
// and supports real transactions with `db.transaction()`.
const pool = new Pool({ connectionString, max: 5 });
// Without a listener, a dropped idle connection (e.g. a DB restart) crashes the process.
pool.on("error", (err) => console.error("Postgres pool error:", err.message));

export const db = drizzle(pool, { schema });
export { schema };
