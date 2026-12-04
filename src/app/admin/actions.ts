"use server";

import { revalidatePath } from "next/cache";
import { addMember, setMemberStatus } from "@/lib/members";
import { requireAdmin } from "@/lib/session";

export interface AddMemberState {
  ok?: boolean;
  errors?: Record<string, string>;
  values?: Record<string, string>;
}

/**
 * The shape of every server action: authorize through session.ts, hand the raw input to a
 * src/lib function that validates and writes, revalidate, return a state the form can render.
 */
export async function addMemberAction(_prev: AddMemberState, formData: FormData): Promise<AddMemberState> {
  const admin = await requireAdmin();
  const values = Object.fromEntries([...formData].filter(([, v]) => typeof v === "string")) as Record<string, string>;
  const result = await addMember(admin, values);
  if (!result.ok) return { errors: result.errors, values };
  revalidatePath("/admin");
  return { ok: true };
}

export async function setStatus(memberId: number, status: "active" | "removed"): Promise<void> {
  const admin = await requireAdmin();
  await setMemberStatus(admin, memberId, status);
  revalidatePath("/admin");
}
