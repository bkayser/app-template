import "server-only";
import { Resend } from "resend";
import { APP_NAME, isProduction } from "./app";

export interface OutgoingEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  headers?: Record<string, string>;
}

/**
 * The only place that sends email, and the only file that knows about Resend: swapping
 * providers means rewriting the last few lines here.
 *
 * Outside production every message is redirected to DEV_EMAIL_OVERRIDE, and without
 * RESEND_API_KEY the message is printed to the server console instead of sent.
 */
export async function sendEmail(msg: OutgoingEmail): Promise<void> {
  const isProd = isProduction();
  let to = msg.to;
  let subject = msg.subject;

  if (!isProd) {
    const override = process.env.DEV_EMAIL_OVERRIDE;
    subject = `[dev → ${msg.to}] ${subject}`;
    if (!override) {
      console.log(`\n--- email (not sent: DEV_EMAIL_OVERRIDE unset) ---\nTo: ${msg.to}\nSubject: ${msg.subject}\n\n${msg.text}\n---\n`);
      return;
    }
    to = override;
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (isProd) throw new Error("RESEND_API_KEY is not set");
    console.log(`\n--- email (not sent: RESEND_API_KEY unset) ---\nTo: ${to}\nSubject: ${subject}\n\n${msg.text}\n---\n`);
    return;
  }

  const from = process.env.EMAIL_FROM;
  if (!from) throw new Error("EMAIL_FROM is not set");

  const { error } = await new Resend(key).emails.send({
    from: from.includes("<") ? from : `${APP_NAME} <${from}>`,
    replyTo: msg.replyTo ?? process.env.EMAIL_REPLY_TO ?? undefined,
    to,
    subject,
    html: msg.html,
    text: msg.text,
    ...(msg.headers ? { headers: msg.headers } : {}),
  });
  if (error) throw new Error(`Resend: ${error.message}`);
}
