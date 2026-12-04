import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle className="text-xl">
          <h1>Sign in to {APP_NAME}</h1>
        </CardTitle>
        <CardDescription>Invitation only. Use the email address you were invited at.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {message && <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">{message}</p>}
        <SignInForm googleEnabled={googleEnabled} />
      </CardContent>
    </Card>
  );
}
