"use client";

import { useActionState } from "react";
import { keepFormOnSubmit } from "@/lib/use-keep-form";
import { addMemberAction, type AddMemberState } from "./actions";

export function AddMemberForm() {
  const [state, formAction, pending] = useActionState<AddMemberState, FormData>(addMemberAction, {});
  const err = state.errors ?? {};

  return (
    // Keyed on success so the fields clear after a member is added, and only then.
    <form key={state.ok ? "added" : "editing"} action={formAction} onSubmit={keepFormOnSubmit(formAction)} className="grid gap-4 sm:grid-cols-3">
      <div>
        <label className="label" htmlFor="name">
          Name
        </label>
        <input id="name" name="name" className="input" defaultValue={state.values?.name} aria-describedby={err.name ? "name-error" : undefined} />
        {err.name && (
          <p id="name-error" className="mt-1 text-sm text-red-700">
            {err.name}
          </p>
        )}
      </div>
      <div>
        <label className="label" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" className="input" defaultValue={state.values?.email} aria-describedby={err.email ? "email-error" : undefined} />
        {err.email && (
          <p id="email-error" className="mt-1 text-sm text-red-700">
            {err.email}
          </p>
        )}
      </div>
      <div>
        <label className="label" htmlFor="role">
          Role
        </label>
        <select id="role" name="role" className="input" defaultValue={state.values?.role ?? "member"}>
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <div className="flex items-center gap-3 sm:col-span-3">
        <button type="submit" className="btn" disabled={pending}>
          {pending ? "Adding…" : "Add member"}
        </button>
        {state.ok && <p className="text-sm text-green-800">Added. They can sign in now.</p>}
        {err.form && <p className="text-sm text-red-700">{err.form}</p>}
      </div>
    </form>
  );
}
