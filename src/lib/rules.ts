/**
 * Business rules. Pure functions only: callers load the data, these decide.
 * No imports from the database or the framework, so everything here is unit-tested.
 */

export type MemberRole = "member" | "admin";
export type MemberStatus = "pending" | "active" | "removed";

/** May this member sign in? Anyone on the list who hasn't been removed. */
export function canSignIn(m: { status: MemberStatus }): boolean {
  return m.status !== "removed";
}

/** An admin can't demote or remove themselves, so the app is never left without an admin by accident. */
export function canChangeMember(actor: { id: number }, target: { id: number }): boolean {
  return actor.id !== target.id;
}
