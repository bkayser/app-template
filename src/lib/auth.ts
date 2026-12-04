import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins";
import { db, schema } from "@/db";
import { APP_NAME } from "./app";
import { sendEmail } from "./email";
import { isSignInAllowed } from "./members";

/** Google sign-in is offered only when its client is configured; the emailed link always works. */
export const googleEnabled = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

/**
 * Better Auth runs inside this app and keeps its tables in this database, so there is no
 * auth vendor to migrate away from. Sessions are database rows (revocable), not JWTs.
 */
export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification },
  }),
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          prompt: "select_account",
        },
      }
    : {},
  account: {
    // Someone who signs in with Google and later with an emailed link (same address) gets one user.
    accountLinking: { enabled: true, trustedProviders: ["google"] },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24,
  },
  databaseHooks: {
    // Invite-only: Better Auth's own user rows are created only for addresses on a member record.
    user: {
      create: {
        before: async (user) => {
          if (!(await isSignInAllowed(user.email))) return false;
        },
      },
    },
    // Also checked on every new session, so a removed member can't sign back in.
    session: {
      create: {
        before: async (session, ctx) => {
          const u = await ctx?.context.internalAdapter.findUserById(session.userId);
          if (!u || !(await isSignInAllowed(u.email))) return false;
        },
      },
    },
  },
  plugins: [
    magicLink({
      expiresIn: 60 * 15,
      sendMagicLink: async ({ email, url }) => {
        // Don't reveal whether an address is a member: unknown addresses silently get nothing.
        if (!(await isSignInAllowed(email))) return;
        await sendEmail({
          to: email,
          subject: `Your sign-in link for ${APP_NAME}`,
          text: `Use this link to sign in. It expires in 15 minutes and works once.\n\n${url}\n\nIf you didn't ask for this, ignore this email.`,
          html: `<p>Use this link to sign in. It expires in 15 minutes and works once.</p><p><a href="${url}">Sign in to ${APP_NAME}</a></p><p>If you didn't ask for this, ignore this email.</p>`,
        });
      },
    }),
    nextCookies(), // must be last
  ],
});
