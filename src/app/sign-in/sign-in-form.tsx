"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignInForm({ googleEnabled }: { googleEnabled: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  return (
    <div className="space-y-6">
      {googleEnabled && (
        <>
          <button
            type="button"
            className="btn w-full"
            onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/", errorCallbackURL: "/sign-in" })}
          >
            Continue with Google
          </button>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <div className="h-px flex-1 bg-slate-200" />
            or, if your address isn&apos;t a Google account
            <div className="h-px flex-1 bg-slate-200" />
          </div>
        </>
      )}

      {state === "sent" ? (
        <p className="rounded-md bg-green-50 p-3 text-sm text-green-900">
          If <strong>{email}</strong> is on the member list, a sign-in link is on its way. It expires in 15 minutes.
        </p>
      ) : (
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setState("sending");
            const { error } = await authClient.signIn.magicLink({ email, callbackURL: "/", errorCallbackURL: "/sign-in" });
            setState(error ? "error" : "sent");
          }}
        >
          <label className="label" htmlFor="email">
            Email me a sign-in link
          </label>
          <input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" className={`${googleEnabled ? "btn-secondary" : "btn"} w-full`} disabled={state === "sending"}>
            {state === "sending" ? "Sending…" : "Send link"}
          </button>
          {state === "error" && <p className="text-sm text-red-700">Something went wrong. Try again in a minute.</p>}
        </form>
      )}
    </div>
  );
}
