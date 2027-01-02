/** NEW APP: the name shown in the header, page title and sign-in email. */
export const APP_NAME = "App Template";
/** NEW APP: the name where the full one doesn't fit, such as a phone's header. Two words at most. */
export const APP_SHORT_NAME = "App Template";

/** NEW APP: who runs the app and how to reach them, as named on the public pages. */
export const OPERATOR = "Example Operator";
export const CONTACT_EMAIL = "contact@example.com";

/**
 * NEW APP: the look. Each theme is a file of CSS variables in src/app/themes; the components
 * are the same for all three. See docs/DESIGN.md.
 */
export const THEMES = ["drafting", "kraft", "blueprint"] as const;
export type Theme = (typeof THEMES)[number];
export const APP_THEME: Theme = "drafting";

/**
 * True only on the production deployment. APP_ENV is the portable switch (set it on Cloud Run
 * or any container host); VERCEL_ENV is honored so Vercel needs no extra variable.
 * Never use NODE_ENV for this: it is "production" in every built deployment, staging included.
 */
export function isProduction(): boolean {
  return process.env.APP_ENV === "production" || process.env.VERCEL_ENV === "production";
}
