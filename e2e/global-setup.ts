import { execSync } from "node:child_process";
import { Client } from "pg";
import { ADMIN, E2E_DB, MEMBER } from "./env";

/** Rebuilds the test database: empty schema, migrations, and the members the tests sign in as. */
export default async function globalSetup() {
  if (!/localhost|127\.0\.0\.1/.test(E2E_DB)) throw new Error("E2E database must be local");
  const client = new Client({ connectionString: E2E_DB });
  await client.connect();
  await client.query("drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;");
  await client.end();

  const env = { ...process.env, DATABASE_URL: E2E_DB, DATABASE_URL_UNPOOLED: E2E_DB };
  execSync("npx drizzle-kit migrate", { env, stdio: "pipe" });

  const c2 = new Client({ connectionString: E2E_DB });
  await c2.connect();
  await c2.query(`insert into members (name, email, role) values ('Ada Admin', $1, 'admin'), ('Mel Member', $2, 'member')`, [ADMIN, MEMBER]);
  await c2.end();
}
