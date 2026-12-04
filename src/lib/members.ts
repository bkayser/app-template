import "server-only";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { audit } from "./audit";
import { canChangeMember, canSignIn, type MemberStatus } from "./rules";

const { members } = schema;

export type Member = typeof members.$inferSelect;

/** Finds the member an email address belongs to. Case-insensitive. Null for unknown addresses. */
export async function findMemberByEmail(email: string): Promise<Member | null> {
  const [m] = await db.select().from(members).where(eq(members.email, email.trim().toLowerCase())).limit(1);
  return m ?? null;
}

/** The invite-only gate: may this address sign in? */
export async function isSignInAllowed(email: string): Promise<boolean> {
  const m = await findMemberByEmail(email);
  return !!m && canSignIn(m);
}

/** First sign-in: pending becomes active. */
export async function markActive(memberId: number): Promise<void> {
  await db.update(members).set({ status: "active" }).where(eq(members.id, memberId));
}

export async function listMembers(): Promise<Member[]> {
  return db.select().from(members).orderBy(asc(members.name));
}

export const newMemberSchema = z.object({
  name: z.string().trim().min(1, "Enter a name."),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  role: z.enum(["member", "admin"]),
});

export type AddMemberResult = { ok: true; member: Member } | { ok: false; errors: Record<string, string> };

/**
 * Adds a member (who can then sign in). The caller has already established that `actor`
 * is an admin (`requireAdmin`); this validates, writes and audits.
 */
export async function addMember(actor: Member, input: unknown): Promise<AddMemberResult> {
  const parsed = newMemberSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0] ?? "form")] ??= issue.message;
    return { ok: false, errors };
  }
  if (await findMemberByEmail(parsed.data.email)) {
    return { ok: false, errors: { email: "That address already belongs to a member." } };
  }
  const [member] = await db.insert(members).values(parsed.data).returning();
  await audit(actor.id, "member", member.id, "create", parsed.data);
  return { ok: true, member };
}

/** Removes a member (sign-in is refused and existing sessions stop working on the next request) or restores one. */
export async function setMemberStatus(actor: Member, memberId: number, status: Extract<MemberStatus, "active" | "removed">): Promise<boolean> {
  if (!canChangeMember(actor, { id: memberId })) return false;
  const [updated] = await db.update(members).set({ status }).where(eq(members.id, memberId)).returning();
  if (!updated) return false;
  await audit(actor.id, "member", memberId, "status", { status });
  return true;
}
