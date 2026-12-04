"use client";

import { startTransition, type FormEvent } from "react";

/**
 * React 19 resets a <form action={...}> after the action finishes, which wipes what the
 * user typed when the server returns validation errors, and reverts <select>s (even
 * controlled ones) to their first option. Submitting via onSubmit + startTransition
 * calls the same action without the automatic reset.
 *
 * Usage: <form action={formAction} onSubmit={keepFormOnSubmit(formAction)}>
 * (keep `action` so the form still works before hydration).
 */
export function keepFormOnSubmit(formAction: (formData: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Include the clicked button's name/value, as a native submit would (e.g. intent=approve).
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const formData = new FormData(e.currentTarget, submitter);
    startTransition(() => formAction(formData));
  };
}
