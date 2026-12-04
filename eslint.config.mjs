import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// The portability rules from CLAUDE.md, enforced here so they don't depend on anyone reading it.
const LOCK_IN_PACKAGES = [
  { group: ["@supabase/*"], message: "No Supabase client: Postgres through src/db, auth through Better Auth. See docs/DECISIONS.md." },
  { group: ["@neondatabase/*"], message: "Use `pg`. Neon's driver ties the app to Neon and breaks local Docker Postgres." },
  { group: ["@vercel/kv", "@vercel/blob", "@vercel/postgres", "@vercel/edge-config", "botid", "botid/*"], message: "Vercel-only service. Put it behind an interface in src/lib and record the decision first." },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Server actions used with useActionState take an unused previous-state argument.
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-restricted-imports": ["error", { patterns: LOCK_IN_PACKAGES }],
      "no-restricted-syntax": [
        "error",
        {
          selector: "ExportNamedDeclaration > VariableDeclaration > VariableDeclarator[id.name='runtime'][init.value='edge']",
          message: "No edge runtime: the app must run as a plain Node server in a container.",
        },
      ],
    },
  },
  {
    // Pages, layouts, route handlers and actions never touch the database directly.
    // They call functions in src/lib, which is where authorization and queries live.
    files: ["src/app/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...LOCK_IN_PACKAGES,
            { group: ["@/db", "@/db/*", "drizzle-orm", "drizzle-orm/*", "pg"], message: "No database access from src/app. Add a function to src/lib and call that." },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".next-e2e/**",
    "test-results/**",
    "playwright-report/**",
    // Claude Code worktrees are whole checkouts, each with its own build output.
    ".claude/**",
  ]),
]);

export default eslintConfig;
