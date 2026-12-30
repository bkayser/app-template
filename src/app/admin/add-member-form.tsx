"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectItem } from "@/components/ui/select";
import { keepFormOnSubmit } from "@/lib/use-keep-form";
import { addMemberAction, type AddMemberState } from "./actions";

export function AddMemberForm() {
  const [state, formAction, pending] = useActionState<AddMemberState, FormData>(addMemberAction, {});
  // The Select is controlled; its `name` makes it submit with the form like a native <select>.
  const [role, setRole] = useState("member");
  const err = state.errors ?? {};

  return (
    // Keyed on success so the text fields clear after a member is added, and only then.
    <form key={state.ok ? "added" : "editing"} action={formAction} onSubmit={keepFormOnSubmit(formAction)} className="grid gap-4 sm:grid-cols-3">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" defaultValue={state.values?.name} aria-invalid={!!err.name} aria-describedby={err.name ? "name-error" : undefined} />
        {err.name && (
          <p id="name-error" className="mt-1 text-sm text-destructive">
            {err.name}
          </p>
        )}
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" defaultValue={state.values?.email} aria-invalid={!!err.email} aria-describedby={err.email ? "email-error" : undefined} />
        {err.email && (
          <p id="email-error" className="mt-1 text-sm text-destructive">
            {err.email}
          </p>
        )}
      </div>
      <div>
        <Label id="role-label">Role</Label>
        <Select name="role" value={role} onValueChange={(v) => setRole(v ?? "member")} className="h-9 w-full" ariaLabelledBy="role-label">
          <SelectItem value="member">Member</SelectItem>
          <SelectItem value="admin">Admin</SelectItem>
        </Select>
      </div>
      <div className="flex items-center gap-3 sm:col-span-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Adding…" : "Add member"}
        </Button>
        {state.ok && <p className="text-sm text-success-foreground">Added. They can sign in now.</p>}
        {err.form && <p className="text-sm text-destructive">{err.form}</p>}
      </div>
    </form>
  );
}
