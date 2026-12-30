"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function SignInForm({ googleEnabled }: { googleEnabled: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  return (
    <div className="space-y-6">
      {googleEnabled && (
        <>
          <Button
            className="w-full"
            size="lg"
            onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/", errorCallbackURL: "/sign-in" })}
          >
            Continue with Google
          </Button>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            or, if your address isn&apos;t a Google account
            <div className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

      {state === "sent" ? (
        <p className="rounded-md bg-success p-3 text-sm text-success-foreground">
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
          <div>
            <Label htmlFor="email">Email me a sign-in link</Label>
            <Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <Button type="submit" size="lg" variant={googleEnabled ? "outline" : "default"} className="w-full" disabled={state === "sending"}>
            {state === "sending" ? "Sending…" : "Send link"}
          </Button>
          {state === "error" && <p className="text-sm text-destructive">Something went wrong. Try again in a minute.</p>}
        </form>
      )}
    </div>
  );
}
