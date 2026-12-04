// Copy production data down to another environment. Production is only ever read.
//
//   npm run db:pull-prod               production → the local Docker database
//   npm run staging:refresh -- --yes   production → staging
//
// Plain pg_dump and pg_restore, so it works on any Postgres host. (When production and
// staging are Neon branches, `neonctl branches reset staging --parent` does the same thing
// instantly; see the README.)
//
// Connections come from env files, never from the shell environment:
//   .env.prod      DATABASE_URL_UNPOOLED (or DATABASE_URL)   the source
//   .env.staging   DATABASE_URL_UNPOOLED (or DATABASE_URL)   target of staging:refresh
//   .env.local     DATABASE_URL                              target of db:pull-prod
//
// Sessions and pending sign-in links are not copied, and OAuth tokens are cleared, so nobody
// is signed in on the copy and no production credential leaves production.
//
// pg_dump, pg_restore and psql run inside the Docker db container, so their version is at
// least the server's. Set DB_COPY_HOST_TOOLS=1 to use the ones installed on this machine.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "dotenv";

const root = fileURLToPath(new URL("..", import.meta.url));
const target = process.argv[2];
const confirmed = process.argv.includes("--yes");
const hostTools = process.env.DB_COPY_HOST_TOOLS === "1";
const DUMP = `/tmp/db-copy-prod-${process.pid}.dump`;
const LOCAL_HOSTS = ["localhost", "127.0.0.1", "::1"];

function fail(message) {
  console.error(`db-copy-prod: ${message}`);
  process.exit(1);
}

if (!["local", "staging"].includes(target)) fail("usage: node scripts/db-copy-prod.mjs <local|staging> [--yes]");

/** Connection details from an env file: the first of `names` that is set. */
function connection(file, names) {
  const path = `${root}${file}`;
  if (!existsSync(path)) fail(`${file} not found. It needs ${names.join(" or ")}.`);
  const vars = parse(readFileSync(path));
  const name = names.find((n) => vars[n]);
  if (!name) fail(`${names.join(" or ")} is missing from ${file}`);
  let url;
  try {
    url = new URL(vars[name]);
  } catch {
    fail(`${name} in ${file} is not a valid URL`);
  }
  const isLocal = LOCAL_HOSTS.includes(url.hostname);
  const conn = {
    host: url.hostname,
    port: url.port || "5432",
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    sslmode: url.searchParams.get("sslmode") || (isLocal ? "disable" : "require"),
    isLocal,
  };
  if (!conn.host || !conn.user || !conn.database) fail(`${name} in ${file} needs a host, user and database`);
  if (!/^\w+$/.test(conn.database)) fail(`unexpected database name in ${file}`);
  return conn;
}

const REMOTE = ["DATABASE_URL_UNPOOLED", "DATABASE_URL"];
const prod = connection(".env.prod", REMOTE);
const dest = target === "local" ? connection(".env.local", ["DATABASE_URL"]) : connection(".env.staging", REMOTE);
const same = (a, b) => a.host === b.host && a.port === b.port && a.database === b.database;

// Guards against a swapped or edited env file.
if (prod.isLocal) fail(".env.prod points at this machine; it must be the production database");
if (same(prod, dest)) fail("the source and the target are the same database");
if (target === "local" && !dest.isLocal) fail(`DATABASE_URL in .env.local must be the local Docker database, not ${dest.host}`);
if (target === "staging" && dest.isLocal) fail(".env.staging points at this machine; use db:pull-prod for the local database");

const where = (c) => `${c.database} on ${c.host}`;
console.log(`Copy ${where(prod)}  →  ${where(dest)}`);
console.log(`Everything in ${where(dest)} will be replaced.`);
if (target === "staging" && !confirmed) {
  console.log("\nNothing was changed. To go ahead: npm run staging:refresh -- --yes");
  process.exit(0);
}

const env = (c) => ({ PGHOST: c.host, PGPORT: c.port, PGUSER: c.user, PGPASSWORD: c.password, PGDATABASE: c.database, PGSSLMODE: c.sslmode });
const prodEnv = env(prod);
// Inside the container the local database is on the default socket, not the published host port.
const destEnv =
  dest.isLocal && !hostTools ? { PGUSER: dest.user, PGPASSWORD: dest.password, PGDATABASE: dest.database } : env(dest);
const quiet = { PGOPTIONS: "-c client_min_messages=warning" };

/** Run a Postgres tool. Passwords go through the environment, never argv. */
function run(args, vars, { check = true } = {}) {
  const result = hostTools
    ? spawnSync(args[0], args.slice(1), { cwd: root, env: { PATH: process.env.PATH, ...vars }, stdio: ["ignore", "inherit", "inherit"] })
    : spawnSync("docker", ["compose", "exec", "-T", ...Object.keys(vars).flatMap((k) => ["-e", k]), "db", ...args], {
        cwd: root,
        env: { ...process.env, ...vars },
        stdio: ["ignore", "inherit", "inherit"],
      });
  if (result.error) throw new Error(`${hostTools ? args[0] : "docker"} could not be run: ${result.error.message}`);
  if (check && result.status !== 0) throw new Error(`${args[0]} failed`);
}
const psql = (sql) => run(["psql", "-q", "-v", "ON_ERROR_STOP=1", "-c", sql], { ...destEnv, ...quiet });

try {
  // Dump first: if production can't be read, the target is left untouched.
  console.log("Dumping production...");
  run(
    ["pg_dump", "--format=custom", "--no-owner", "--no-privileges",
      "--exclude-table-data=public.session", "--exclude-table-data=public.verification", `--file=${DUMP}`],
    prodEnv,
  );

  console.log(`Replacing ${where(dest)}...`);
  psql("drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;");
  run(["pg_restore", "--no-owner", "--no-privileges", "--exit-on-error", "--dbname", dest.database, DUMP], { ...destEnv, ...quiet });
  psql("update account set access_token = null, refresh_token = null, id_token = null");

  console.log(`Done: ${where(dest)} is now a copy of production.`);
  console.log(
    target === "local"
      ? "If this checkout has migrations production doesn't, run: npm run db:migrate"
      : "If staging's code has migrations production doesn't, apply them: npm run staging:migrate",
  );
} catch (error) {
  process.exitCode = 1;
  console.error(`db-copy-prod: ${error.message}`);
  console.error("If the target was already emptied, fix the problem and run this again.");
} finally {
  run(["rm", "-f", DUMP], {}, { check: false });
}
