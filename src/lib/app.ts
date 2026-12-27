/** NEW APP: the name shown in the header, page title and sign-in email. */
export const APP_NAME = "App Template";

/** NEW APP: who runs the app and how to reach them, as named on the public pages. */
export const OPERATOR = "Example Operator";
export const CONTACT_EMAIL = "contact@example.com";

/**
 * True only on the production deployment. APP_ENV is the portable switch (set it on Cloud Run
 * or any container host); VERCEL_ENV is honored so Vercel needs no extra variable.
 * Never use NODE_ENV for this: it is "production" in every built deployment, staging included.
 */
export function isProduction(): boolean {
  return process.env.APP_ENV === "production" || process.env.VERCEL_ENV === "production";
}
