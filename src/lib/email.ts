import "server-only";

import { Resend } from "resend";

import { env } from "~/env";

let _resend: Resend | null = null;

/**
 * [spine] Transactional email via Resend (house standard).
 * `sendEmail` logs-and-skips when RESEND_API_KEY is unset so flows that email
 * (invitations, receipts) degrade gracefully in dev.
 */
export function getResend(): Resend {
  if (!env.RESEND_API_KEY) {
    throw new Error("Resend is not configured. Set RESEND_API_KEY in .env.");
  }
  _resend ??= new Resend(env.RESEND_API_KEY);
  return _resend;
}

export async function sendEmail(opts: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!env.RESEND_API_KEY) {
    console.warn(
      `[email] RESEND_API_KEY unset — skipped "${opts.subject}" to ${opts.to}`,
    );
    return { skipped: true as const };
  }
  const from = env.EMAIL_FROM ?? "onboarding@resend.dev";
  return getResend().emails.send({ from, ...opts });
}
