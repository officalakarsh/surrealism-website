/**
 * Small crypto helpers: random tokens, hashing and HMAC signatures.
 * Node runtime only.
 */
import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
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

// ---------------------------------------------------------------------------
// Reversible encryption (AES-256-GCM) for values we must read back later,
// such as the order magic-link token. The key is derived from AUTH_SECRET.
// ---------------------------------------------------------------------------

function encryptionKey(): Buffer {
  return createHash("sha256").update(`${signingSecret()}:encryption:v1`).digest();
}

/** Encrypt to "iv.tag.ciphertext" (base64url parts). */
export function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}

export function decrypt(payload: string): string {
  const [iv, tag, data] = payload.split(".").map((p) => Buffer.from(p, "base64url"));
  if (!iv || !tag || !data) throw new Error("Malformed encrypted value");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}
