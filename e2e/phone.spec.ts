import { expect, test, type Page } from "@playwright/test";
import { ADMIN } from "./env";
import { signIn } from "./helpers";

// Runs in the "phone" project (playwright.config.ts). It reads and signs in but changes no
// data, so it doesn't matter what flows.spec.ts left behind.

/** NEW APP: add each page. None may be wider than the phone; wide content scrolls in its own frame. */
const PUBLIC_PAGES = ["/sign-in", "/about", "/privacy", "/terms"];
const MEMBER_PAGES = ["/", "/admin", "/styleguide"];

async function expectFits(page: Page, path: string) {
  await page.goto(path);
  await expect(page).toHaveURL(new RegExp(`${path}$`));
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  // Against the device width, not innerWidth: a phone browser widens that to fit what overflows.
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width, `${path} is wider than the phone`).toBeLessThanOrEqual(page.viewportSize()!.width);
}

test("no page scrolls sideways", async ({ page }) => {
  for (const path of PUBLIC_PAGES) await expectFits(page, path);
  await signIn(page, ADMIN);
  for (const path of MEMBER_PAGES) await expectFits(page, path);
});

test("the menu opens the navigation, and closes when it is used", async ({ page }) => {
  await signIn(page, ADMIN);
  const nav = page.getByRole("navigation", { name: "Main" });
  const menu = page.getByRole("button", { name: "Menu" });
  await expect(menu).toBeVisible();
  await expect(nav).toBeHidden();

  await menu.click();
  await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: "Admin" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(nav).toBeHidden();

  // The link to the page you are on goes nowhere, but still closes the drawer.
  await menu.click();
  await nav.getByRole("link", { name: "Admin" }).click();
  await expect(nav).toBeHidden();

  await menu.click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(nav).toBeHidden();

  await menu.click();
  await expect(nav).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(nav).toBeHidden();
});

test("turning the phone sideways swaps the drawer for the sidebar", async ({ page }) => {
  await signIn(page, ADMIN);
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.setViewportSize({ width: 863, height: 360 });
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
});

test("signing out from the menu", async ({ page }) => {
  await signIn(page, ADMIN);
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in/);
  await expect(page.getByRole("button", { name: "Menu" })).toHaveCount(0);
});

test("fields don't make an iPhone zoom, and controls are big enough to tap", async ({ page }) => {
  // Safari zooms into a focused field whose text is under 16px.
  const fields = page.getByRole("main").locator("input:not([type=hidden]):not([aria-hidden=true]), [role=combobox]");
  const sizes = () => fields.evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).fontSize)));
  await page.goto("/sign-in");
  expect(await sizes()).toEqual([16]);
  await signIn(page, ADMIN);
  await page.goto("/admin");
  // Name, Email and the Role select.
  expect(await sizes()).toEqual([16, 16, 16]);

  // A touch screen gets 44px targets.
  expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
  for (const control of [page.getByRole("button", { name: "Add member" }), ...(await fields.all())]) {
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});

test("a window bar fits its window", async ({ page }) => {
  await signIn(page, ADMIN);
  for (const path of MEMBER_PAGES) {
    await page.goto(path);
    for (const bar of await page.locator("[data-slot=window-bar]").all()) expect(await bar.evaluate((el) => el.scrollWidth - el.clientWidth), path).toBe(0);
  }
});
