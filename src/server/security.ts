/**
 * Small crypto helpers: random tokens, hashing and HMAC signatures.
 * Node runtime only.
 */
import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env";

/** URL-safe random token (default 32 bytes = 256 bits). */
export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

function signingSecret(): string {
  const secret = serverEnv().AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is not set. Generate one with `npx auth secret`.");
  }
  return secret;
}

/** HMAC-SHA256 signature of a payload with AUTH_SECRET. */
export function sign(payload: string): string {
  return createHmac("sha256", signingSecret()).update(payload).digest("base64url");
}

export function verifySignature(payload: string, signature: string): boolean {
  return safeEqual(sign(payload), signature);
}

const ORDER_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // no 0/O/1/I/L

/** Human-friendly order reference, e.g. "SOM-7K3F9Q". */
export function generateOrderNumber(prefix: string): string {
  const bytes = randomBytes(6);
  let code = "";
  for (const b of bytes) code += ORDER_ALPHABET[b % ORDER_ALPHABET.length];
  return `${prefix}-${code}`;
}
