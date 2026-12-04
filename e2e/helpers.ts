import { expect, type Page } from "@playwright/test";
import { Client } from "pg";
import { E2E_DB } from "./env";

export async function sql<T = Record<string, unknown>>(query: string, params: unknown[] = []): Promise<T[]> {
  const c = new Client({ connectionString: E2E_DB });
  await c.connect();
  try {
    return (await c.query(query, params)).rows as T[];
  } finally {
    await c.end();
  }
}

/** The newest unexpired magic-link token for an address, if one was issued. */
export async function latestToken(email: string): Promise<string | null> {
  const rows = await sql<{ identifier: string }>(
    `select identifier from verification where identifier like 'magic-link:%' and value::jsonb->>'email' = $1 and expires_at > now()
     order by created_at desc limit 1`,
    [email],
  );
  return rows[0]?.identifier.replace(/^magic-link:/, "") ?? null;
}

/** Signs in through the real magic-link flow: ask for a link on the sign-in page, then follow it. */
export async function signIn(page: Page, email: string, callback = "/") {
  await page.context().clearCookies();
  await page.goto("/sign-in");
  await page.getByLabel("Email me a sign-in link").fill(email);
  await page.getByRole("button", { name: "Send link" }).click();
  await expect(page.getByText("a sign-in link is on its way")).toBeVisible();
  let token: string | null = null;
  await expect.poll(async () => (token = await latestToken(email)), { timeout: 10_000 }).not.toBeNull();
  await page.goto(`/api/auth/magic-link/verify?token=${token}&callbackURL=${encodeURIComponent(callback)}`);
}
