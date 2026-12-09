/**
 * Transactional email.
 *
 * Uses Resend when RESEND_API_KEY and EMAIL_FROM are set. Otherwise, outside
 * production, each email is written to .storage/emails/<time>-<slug>.html and
 * logged, so the full flow can be tested without an email provider.
 *
 * Email failures are logged and reported but never thrown: a failed
 * notification must not roll back a payment or an order update.
 */
import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resend } from "resend";
import { serverEnv } from "@/lib/env";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

let resend: Resend | undefined;

export async function sendEmail(message: EmailMessage): Promise<{ ok: boolean; id?: string }> {
  const env = serverEnv();

  if (env.RESEND_API_KEY && env.EMAIL_FROM) {
    resend ??= new Resend(env.RESEND_API_KEY);
    try {
      const { data, error } = await resend.emails.send({
        from: env.EMAIL_FROM,
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
        replyTo: message.replyTo,
      });
      if (error) throw new Error(`${error.name}: ${error.message}`);
      return { ok: true, id: data?.id };
    } catch (err) {
      console.error("[email] Resend failed:", message.subject, err);
      return { ok: false };
    }
  }

  if (env.NODE_ENV === "production") {
    console.error("[email] RESEND_API_KEY / EMAIL_FROM not set; email not sent:", message.subject);
    return { ok: false };
  }

  // Development fallback: save the email so it can be opened in a browser.
  try {
    const dir = path.join(process.cwd(), ".storage", "emails");
    await mkdir(dir, { recursive: true });
    const slug = message.subject
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 50);
    const file = path.join(dir, `${Date.now()}-${slug}.html`);
    const header = `<!-- To: ${message.to} | Subject: ${message.subject} -->\n`;
    await writeFile(file, header + message.html);
    console.info(`[email:dev] To ${message.to}: "${message.subject}" saved to ${file}`);
    return { ok: true };
  } catch (err) {
    console.error("[email:dev] could not write email file", err);
    return { ok: false };
  }
}
