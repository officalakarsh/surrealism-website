/**
 * Email templates as plain functions returning { subject, html, text }.
 * Inline styles only, because email clients ignore <style> blocks. Every
 * dynamic value goes through esc().
 */
import { siteConfig } from "@/config/site";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export function esc(value: string | number | null | undefined): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const C = {
  bg: "#07060b",
  card: "#15121f",
  gold: "#e2bd65",
  text: "#f3ede0",
  muted: "#aca28e",
  line: "#2c2740",
};

function button(href: string, label: string) {
  return `<a href="${esc(href)}" style="display:inline-block;background:${C.gold};color:${C.bg};text-decoration:none;font-weight:600;padding:14px 28px;border-radius:999px;font-family:Arial,sans-serif;font-size:15px">${esc(label)}</a>`;
}

function layout(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${C.bg};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.card};border:1px solid ${C.line};border-radius:8px;">
<tr><td style="padding:32px 36px 8px;font-family:Georgia,'Times New Roman',serif;color:${C.gold};font-size:13px;letter-spacing:4px;text-transform:uppercase;">${esc(siteConfig.name)}</td></tr>
<tr><td style="padding:8px 36px 36px;font-family:Arial,sans-serif;color:${C.text};font-size:15px;line-height:1.65;">
<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:28px;line-height:1.2;color:#fbf8f1;margin:12px 0 20px;">${esc(title)}</h1>
${bodyHtml}
</td></tr>
</table>
<p style="font-family:Arial,sans-serif;color:${C.muted};font-size:12px;margin:20px 0 0;">${esc(siteConfig.name)} · ${esc(siteConfig.tagline)}</p>
</td></tr></table></body></html>`;
}

const p = (html: string) => `<p style="margin:0 0 16px;">${html}</p>`;
const small = (html: string) =>
  `<p style="margin:20px 0 0;color:${C.muted};font-size:13px;">${html}</p>`;

function rows(items: [string, string][]): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;border-top:1px solid ${C.line};">${items
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 0;color:${C.muted};border-bottom:1px solid ${C.line};">${esc(k)}</td><td align="right" style="padding:10px 0;border-bottom:1px solid ${C.line};">${esc(v)}</td></tr>`,
    )
    .join("")}</table>`;
}

const keepLink = "Keep this email: the button above is your private link to your order.";

// ---------------------------------------------------------------------------
// Customer emails
// ---------------------------------------------------------------------------

export function orderConfirmationEmail(d: {
  customerName: string;
  orderNumber: string;
  petName: string;
  styleName: string;
  productLabel: string;
  total: string;
  estimate: string;
  orderUrl: string;
}): RenderedEmail {
  const subject = `Order ${d.orderNumber} confirmed: ${d.petName}'s portrait is in the queue`;
  const html = layout(
    `Thank you, ${d.customerName}`,
    p(
      `We've received your order and payment. ${esc(d.petName)}'s journey into the dream-world begins now.`,
    ) +
      rows([
        ["Order", d.orderNumber],
        ["Style", d.styleName],
        ["Product", d.productLabel],
        ["Total paid", d.total],
        ["Estimated delivery", d.estimate],
      ]) +
      p(
        "<strong>What happens next:</strong> we create your artwork and email you a watermarked preview to approve. You get 2 free revisions. Nothing is printed until you approve.",
      ) +
      `<p style="margin:28px 0;">${button(d.orderUrl, "View your order")}</p>` +
      small(keepLink),
  );
  const text = `Thank you, ${d.customerName}.

Order ${d.orderNumber} is confirmed.
Style: ${d.styleName}
Product: ${d.productLabel}
Total paid: ${d.total}
Estimated delivery: ${d.estimate}

We'll email a watermarked preview for your approval. You get 2 free revisions, and nothing is printed until you approve.

Your order page: ${d.orderUrl}
${keepLink}`;
  return { subject, html, text };
}

export function previewReadyEmail(d: {
  petName: string;
  orderNumber: string;
  orderUrl: string;
  freeRevisionsLeft: number;
  isRevision: boolean;
}): RenderedEmail {
  const subject = d.isRevision
    ? `Your revised preview of ${d.petName} is ready`
    : `${d.petName}'s surreal portrait is ready to preview`;
  const revisionLine =
    d.freeRevisionsLeft > 0
      ? `You have ${d.freeRevisionsLeft} free revision${d.freeRevisionsLeft === 1 ? "" : "s"} left.`
      : "You've used your free revisions; further revisions have a small fee.";
  const html = layout(
    d.isRevision ? "Your revised preview is ready" : "Your preview is ready",
    p(
      `Take a look at ${esc(d.petName)}'s portrait (order ${esc(d.orderNumber)}). The preview is watermarked; the printed piece will not be.`,
    ) +
      p(`Approve it to send it to print, or tell us what to change. ${esc(revisionLine)}`) +
      `<p style="margin:28px 0;">${button(d.orderUrl, "See the preview")}</p>` +
      small(keepLink),
  );
  const text = `${subject}

Order ${d.orderNumber}. The preview is watermarked; the printed piece will not be.
Approve it to send it to print, or request changes. ${revisionLine}

${d.orderUrl}`;
  return { subject, html, text };
}

export function approvalConfirmationEmail(d: {
  petName: string;
  orderNumber: string;
  orderUrl: string;
  estimate: string;
}): RenderedEmail {
  const subject = `Approved! ${d.petName}'s portrait is heading to print`;
  const html = layout(
    "Off to the print studio",
    p(
      `Thank you for approving ${esc(d.petName)}'s artwork. We're preparing the high-resolution print file and sending it to our fine-art printer.`,
    ) +
      rows([
        ["Order", d.orderNumber],
        ["Estimated delivery", d.estimate],
      ]) +
      p("We'll email tracking details as soon as it ships.") +
      `<p style="margin:28px 0;">${button(d.orderUrl, "Track your order")}</p>`,
  );
  const text = `${subject}

We're preparing the print file. Estimated delivery: ${d.estimate}.
We'll email tracking as soon as it ships.

${d.orderUrl}`;
  return { subject, html, text };
}

export function shippedEmail(d: {
  petName: string;
  orderNumber: string;
  orderUrl: string;
  carrier?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
}): RenderedEmail {
  const subject = `${d.petName}'s portrait has shipped`;
  const tracking: [string, string][] = [["Order", d.orderNumber]];
  if (d.carrier) tracking.push(["Carrier", d.carrier]);
  if (d.trackingNumber) tracking.push(["Tracking number", d.trackingNumber]);
  const html = layout(
    "It's on its way",
    p(`${esc(d.petName)}'s framed portrait has left the print studio.`) +
      rows(tracking) +
      `<p style="margin:28px 0;">${button(d.trackingUrl ?? d.orderUrl, d.trackingUrl ? "Track the parcel" : "View your order")}</p>` +
      small(
        "If anything arrives damaged, reply to this email with a photo and we'll reprint it free of charge.",
      ),
  );
  const text = `${subject}

Order ${d.orderNumber}
${d.carrier ? `Carrier: ${d.carrier}\n` : ""}${d.trackingNumber ? `Tracking: ${d.trackingNumber}\n` : ""}${d.trackingUrl ?? d.orderUrl}

If anything arrives damaged, reply with a photo and we'll reprint it free.`;
  return { subject, html, text };
}

export function deliveredEmail(d: { petName: string; orderUrl: string }): RenderedEmail {
  const subject = `Did ${d.petName}'s portrait arrive safely?`;
  const html = layout(
    "Delivered",
    p(
      `We hope ${esc(d.petName)}'s portrait already has pride of place. We'd love to hear what you think: reviews help other pet lovers find us.`,
    ) +
      `<p style="margin:28px 0;">${button(d.orderUrl, "Leave a review")}</p>` +
      small("Arrived damaged? Reply with a photo and we'll reprint it free of charge."),
  );
  const text = `${subject}

We'd love a review: ${d.orderUrl}
Arrived damaged? Reply with a photo and we'll reprint it free of charge.`;
  return { subject, html, text };
}

export function orderLinkEmail(d: { orderNumber: string; orderUrl: string }): RenderedEmail {
  const subject = `Your link to order ${d.orderNumber}`;
  const html = layout(
    "Here's your order link",
    p(`You asked for a new link to order ${esc(d.orderNumber)}. Any older links no longer work.`) +
      `<p style="margin:28px 0;">${button(d.orderUrl, "Open your order")}</p>` +
      small("If you didn't request this, you can ignore this email."),
  );
  const text = `${subject}\n\nOlder links no longer work.\n${d.orderUrl}\n\nIf you didn't request this, ignore this email.`;
  return { subject, html, text };
}

export function revisionPaymentEmail(d: {
  petName: string;
  orderNumber: string;
  orderUrl: string;
}): RenderedEmail {
  const subject = `Revision received for ${d.petName}`;
  const html = layout(
    "We're on it",
    p(
      `Thanks! We've received your revision notes for order ${esc(d.orderNumber)} and will send an updated preview soon.`,
    ) + `<p style="margin:28px 0;">${button(d.orderUrl, "View your order")}</p>`,
  );
  return {
    subject,
    html,
    text: `${subject}\n\nWe'll send an updated preview soon.\n${d.orderUrl}`,
  };
}

// ---------------------------------------------------------------------------
// Owner notifications
// ---------------------------------------------------------------------------

export function ownerNotificationEmail(d: {
  headline: string;
  orderNumber: string;
  details: [string, string][];
  note?: string | null;
  adminUrl: string;
}): RenderedEmail {
  const subject = `[${siteConfig.shortName}] ${d.headline}: ${d.orderNumber}`;
  const html = layout(
    d.headline,
    rows([["Order", d.orderNumber], ...d.details]) +
      (d.note
        ? `<blockquote style="margin:0 0 24px;padding:12px 16px;border-left:3px solid ${C.gold};color:${C.text};white-space:pre-wrap;">${esc(d.note)}</blockquote>`
        : "") +
      `<p style="margin:28px 0;">${button(d.adminUrl, "Open in admin")}</p>`,
  );
  const text = `${d.headline}: ${d.orderNumber}
${d.details.map(([k, v]) => `${k}: ${v}`).join("\n")}
${d.note ? `\n${d.note}\n` : ""}
${d.adminUrl}`;
  return { subject, html, text };
}

export function contactMessageEmail(d: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): RenderedEmail {
  const subject = `[${siteConfig.shortName}] Contact: ${d.topic} from ${d.name}`;
  const html = layout(
    "New contact message",
    rows([
      ["Name", d.name],
      ["Email", d.email],
      ["Topic", d.topic],
    ]) + `<p style="white-space:pre-wrap;margin:0;">${esc(d.message)}</p>`,
  );
  const text = `From ${d.name} <${d.email}>\nTopic: ${d.topic}\n\n${d.message}`;
  return { subject, html, text };
}
