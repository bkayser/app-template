import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// ENV_FILE picks another environment, e.g. `npm run staging:migrate` reads .env.staging.
config({ path: process.env.ENV_FILE || ".env.local" });

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  // Migrations want a direct connection. Hosts with a pooler (Neon, Supabase) provide both;
  // on plain Postgres only DATABASE_URL is set.
  dbCredentials: { url: (process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL)! },
  strict: true,
});
