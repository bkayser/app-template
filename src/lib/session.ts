import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { findMemberByEmail, markActive, type Member } from "./members";
import { canSignIn } from "./rules";

/**
 * The authorization layer. Every page, server action and route handler that needs the
 * current member goes through here; never trust a member id or role sent from the client.
 *
 * Role and status are read from the `members` row on every request (cached per request),
 * so removing someone or changing their role takes effect immediately, not at next sign-in.
 */
const getAuthSession = cache(async () => auth.api.getSession({ headers: await headers() }));

export const getCurrentMember = cache(async (): Promise<Member | null> => {
  const session = await getAuthSession();
  if (!session) return null;

  const member = await findMemberByEmail(session.user.email);
  if (!member || !canSignIn(member)) return null;

  if (member.status === "pending") {
    await markActive(member.id);
    member.status = "active";
  }
  return member;
});

/** Signed-in member; otherwise redirects to sign-in. */
export async function requireMember(): Promise<Member> {
  const m = await getCurrentMember();
  if (!m) redirect("/sign-in");
  return m;
}

/** Admin pages and actions. */
export async function requireAdmin(): Promise<Member> {
  const m = await requireMember();
  if (m.role !== "admin") redirect("/");
  return m;
}
