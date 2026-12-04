import { redirect } from "next/navigation";
import { APP_NAME } from "@/lib/app";
import { googleEnabled } from "@/lib/auth";
import { getCurrentMember } from "@/lib/session";
import { SignInForm } from "./sign-in-form";

const ERRORS: Record<string, string> = {
  // Better Auth redirects here with ?error=… when a sign-in is refused (e.g. not on the member list).
  default: "That account isn't on the member list. Sign in with the address you were invited at, or ask an admin to add it.",
  EXPIRED_TOKEN: "That sign-in link has expired. Request a new one below.",
  INVALID_TOKEN: "That sign-in link has already been used or isn't valid. Request a new one below.",
};

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  if (await getCurrentMember()) redirect("/");
  const { error } = await searchParams;
  const message = typeof error === "string" ? (ERRORS[error] ?? ERRORS.default) : null;

  return (
    <div className="mx-auto max-w-md">
      <div className="card space-y-6">
        <div>
          <h1 className="text-xl font-semibold">Sign in to {APP_NAME}</h1>
          <p className="mt-1 text-sm text-slate-600">Invitation only. Use the email address you were invited at.</p>
        </div>
        {message && <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">{message}</p>}
        <SignInForm googleEnabled={googleEnabled} />
      </div>
    </div>
  );
}
