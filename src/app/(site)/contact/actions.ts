"use server";

import { z } from "zod";
import { siteConfig } from "@/config/site";
import { serverEnv } from "@/lib/env";
import { sendEmail } from "@/server/email/send";
import { contactMessageEmail } from "@/server/email/templates";

const schema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.email("Please enter a valid email").max(200),
  topic: z.enum([
    "Question before ordering",
    "My order",
    "Damaged item",
    "Press or partnership",
    "Other",
  ]),
  message: z.string().trim().min(10, "Please write a little more").max(5000),
  /** Honeypot: real people leave it empty. */
  website: z.string().max(0).optional(),
});

export interface ContactState {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "email" | "topic" | "message", string>>;
}

export async function sendContactMessage(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    // A filled honeypot means a bot: pretend success.
    if (formData.get("website"))
      return { status: "success", message: "Thanks! We'll be in touch soon." };
    const errors: ContactState["errors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<ContactState["errors"]>;
      errors[key] ??= issue.message;
    }
    return { status: "error", message: "Please check the highlighted fields.", errors };
  }

  const { name, email, topic, message } = parsed.data;
  const to = serverEnv().OWNER_NOTIFICATION_EMAIL ?? siteConfig.contactEmail;
  const result = await sendEmail({
    to,
    replyTo: email,
    ...contactMessageEmail({ name, email, topic, message }),
  });
  if (!result.ok) {
    return {
      status: "error",
      message: `Sorry, your message couldn't be sent. Please email ${siteConfig.contactEmail}.`,
    };
  }
  return {
    status: "success",
    message: "Thanks! Your message is on its way. We usually reply within one business day.",
  };
}
