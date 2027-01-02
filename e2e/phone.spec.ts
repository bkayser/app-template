import { expect, test, type Page } from "@playwright/test";
import { ADMIN } from "./env";
import { signIn, sql } from "./helpers";

// The app on a phone. Every other file runs at desktop size, which is how we know desktop didn't move.
const PHONE = { width: 390, height: 844 };

// Its own member: the flows remove the shared one.
const MEMBER = "phone-member@example.com";

test.use({ viewport: PHONE, hasTouch: true });

test.beforeAll(async () => {
  await sql(`insert into members (name, email, role) values ('Pat Phone', $1, 'member') on conflict do nothing`, [MEMBER]);
});

const bar = (page: Page) => page.getByRole("navigation", { name: "Main" });

test("the sidebar's links are a bar at the bottom, and the header is one row", async ({ page }) => {
  await signIn(page, ADMIN);
  await expect(bar(page).getByRole("link")).toHaveText(["Home", "Admin", "Style guide"]);
  // Three links fit, so there is no More.
  await expect(bar(page).getByRole("button")).toHaveCount(0);
  await expect(bar(page).locator("[aria-current]")).toHaveText(["Home"]);
  expect((await page.getByRole("banner").boundingBox())!.height).toBeLessThan(64);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(PHONE.width);

  await bar(page).getByRole("link", { name: "Style guide" }).click();
  await expect(page).toHaveURL(/\/styleguide$/);
  await expect(bar(page).locator("[aria-current]")).toHaveText(["Style guide"]);
  // The bar's bottom edge is the screen's, wherever the page is scrolled to.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const box = (await bar(page).boundingBox())!;
  expect(Math.round(box.y + box.height)).toBe(PHONE.height);
  // Nothing is left under the bar: the footer's links end above it.
  const footer = (await page.getByRole("navigation", { name: "Footer" }).boundingBox())!;
  expect(footer.y + footer.height).toBeLessThanOrEqual(box.y);
});

test("a member's bar has no admin links", async ({ page }) => {
  await signIn(page, MEMBER);
  await expect(bar(page).getByRole("link")).toHaveText(["Home"]);
});

test("fields don't make an iPhone zoom, and controls are big enough to tap", async ({ page }) => {
  // Safari zooms into a focused field whose text is under 16px.
  const sizes = () => page.locator("input:not([type=hidden]), [role=combobox]").evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).fontSize)));
  await page.goto("/sign-in");
  expect(await sizes()).toEqual([16]);
  await signIn(page, ADMIN);
  await page.goto("/admin");
  const found = await sizes();
  expect(found.length).toBeGreaterThan(1);
  expect(Math.min(...found)).toBe(16);

  // A touch screen gets 44px targets.
  expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
  for (const control of [page.getByRole("button", { name: "Sign out" }), ...(await page.getByRole("main").locator("input:not([type=hidden]):not([aria-hidden=true]), [role=combobox]").all())]) {
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});

test("a window bar fits its window", async ({ page }) => {
  await signIn(page, ADMIN);
  for (const path of ["/", "/admin", "/styleguide"]) {
    await page.goto(path);
    for (const el of await page.locator("[data-slot=window-bar]").all()) expect(await el.evaluate((e) => e.scrollWidth - e.clientWidth), path).toBe(0);
  }
});

test("at desktop size the links are in the sidebar and there is no bar", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await signIn(page, ADMIN);
  // The bottom bar is hidden, so the one navigation is the sidebar.
  await expect(bar(page)).toHaveCount(1);
  await expect(bar(page).getByRole("link")).toHaveText(["Home", "Admin", "Style guide"]);
  expect((await bar(page).boundingBox())!.y).toBeLessThan(400);
});
