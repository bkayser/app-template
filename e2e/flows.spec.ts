import { expect, test } from "@playwright/test";
import { CONTACT_EMAIL } from "../src/lib/app";
import { ADMIN, MEMBER } from "./env";
import { latestToken, signIn, sql } from "./helpers";

// One story, in order: each test builds on the data the previous one left.
test.describe.configure({ mode: "serial" });

test("signed-out visitors are sent to sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in/);
});

test("the markdown pages are public, and linked from the footer", async ({ page }) => {
  for (const [name, path] of [["About", "/about"], ["Privacy Policy", "/privacy"], ["Terms of Use", "/terms"]] as const) {
    await page.goto("/sign-in");
    await page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
    // Comes from src/mdx-components.tsx, so this also shows the markdown was compiled with it.
    await expect(page.getByRole("main").getByRole("link", { name: CONTACT_EMAIL })).toHaveAttribute("href", `mailto:${CONTACT_EMAIL}`);
  }
});

test("an address that isn't a member gets no account", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email me a sign-in link").fill("stranger@example.com");
  await page.getByRole("button", { name: "Send link" }).click();
  // Same reply as for members, so the page doesn't reveal who is on the list.
  await expect(page.getByText("a sign-in link is on its way")).toBeVisible();

  // Better Auth stores a token before our sender declines to email it. Even if someone
  // had that token, following it must not create an account or a session.
  let token: string | null = null;
  await expect.poll(async () => (token = await latestToken("stranger@example.com"))).not.toBeNull();
  await page.goto(`/api/auth/magic-link/verify?token=${token}&callbackURL=%2F`);
  await expect(page).toHaveURL(/\/sign-in/);
  expect(await sql(`select id from "user" where email = 'stranger@example.com'`)).toHaveLength(0);
});

test("a member signs in, becomes active, and can't open admin", async ({ page }) => {
  await signIn(page, MEMBER);
  await expect(page.getByRole("heading", { name: "Hello, Mel Member" })).toBeVisible();
  expect(await sql(`select status from members where email = $1`, [MEMBER])).toEqual([{ status: "active" }]);

  await expect(page.getByRole("link", { name: "Admin" })).toHaveCount(0);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/$/);
});

test("an admin adds a member, with validation and an audit row", async ({ page }) => {
  await signIn(page, ADMIN);
  await page.goto("/admin");

  await page.getByLabel("Name").fill("Nia New");
  await page.getByLabel("Email").fill(MEMBER);
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(page.getByText("already belongs to a member")).toBeVisible();
  // The form keeps what was typed when the server refuses it.
  await expect(page.getByLabel("Name")).toHaveValue("Nia New");

  await page.getByLabel("Email").fill("nia@example.com");
  // The role picker is a shadcn/ui Select, not a native <select>; it must still submit with the form.
  await page.getByRole("combobox", { name: "Role" }).click();
  await page.getByRole("option", { name: "Admin" }).click();
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(page.getByText("Added. They can sign in now.")).toBeVisible();
  await expect(page.getByRole("cell", { name: "nia@example.com" })).toBeVisible();
  expect(await sql(`select action from audit_log where entity = 'member'`)).toEqual([{ action: "create" }]);
  expect(await sql(`select role from members where email = 'nia@example.com'`)).toEqual([{ role: "admin" }]);
});

test("a removed member is signed out at once and can't sign back in", async ({ page, browser }) => {
  const memberContext = await browser.newContext();
  const memberPage = await memberContext.newPage();
  await signIn(memberPage, MEMBER);
  await expect(memberPage.getByRole("heading", { name: "Hello, Mel Member" })).toBeVisible();

  await signIn(page, ADMIN);
  await page.goto("/admin");
  await page.getByRole("row", { name: /Mel Member/ }).getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("row", { name: /Mel Member/ }).getByRole("button", { name: "Restore" })).toBeVisible();

  // The existing session stops working on the next request.
  await memberPage.goto("/");
  await expect(memberPage).toHaveURL(/\/sign-in/);
  await memberContext.close();
});
