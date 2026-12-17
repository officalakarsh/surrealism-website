/**
 * Customer photo uploads.
 *
 * 1. presign: validate type and size, return a direct-to-storage PUT URL. The
 *    key is namespaced by an httpOnly "upload session" cookie.
 * 2. The browser PUTs the file straight to storage.
 * 3. complete: re-read the stored file, check it is a real image (sharp, or a
 *    HEIC header check), and return a signed receipt. No minimum resolution.
 * 4. createOrder accepts only receipts signed by us for the same upload session.
 */
import "server-only";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import sharp from "sharp";
import { z } from "zod";
import { businessRules } from "@/config/site";
import { randomToken, sign, verifySignature } from "@/server/security";
import { deleteObject, extensionFor, getObject, getUploadUrl } from "@/server/storage";

const COOKIE = "upload_session";
const rules = businessRules.uploads;

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadError";
  }
}

/** Read, or create, this browser's upload session id. */
export async function uploadSessionId(create: boolean): Promise<string | null> {
  const jar = await cookies();
  const existing = jar.get(COOKIE)?.value;
  if (existing && /^[A-Za-z0-9_-]{20,64}$/.test(existing)) return existing;
  if (!create) return null;
  const id = randomToken(18);
  jar.set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return id;
}

export const presignInput = z.object({
  filename: z.string().min(1).max(200),
  contentType: z.string(),
  size: z.number().int().positive(),
});

export async function presignCustomerUpload(input: z.infer<typeof presignInput>) {
  if (!(rules.acceptedMimeTypes as readonly string[]).includes(input.contentType)) {
    throw new UploadError("Please upload a photo (JPEG, PNG, HEIC, WebP…).");
  }
  if (input.size > rules.maxBytes) {
    throw new UploadError(`Each photo must be under ${Math.round(rules.maxBytes / 1024 / 1024)} MB.`);
  }
  const session = (await uploadSessionId(true))!;
  const key = `uploads/${session}/${randomUUID()}.${extensionFor(input.contentType)}`;
  const uploadUrl = await getUploadUrl("private", key, input.contentType);
  return { key, uploadUrl, headers: { "Content-Type": input.contentType } };
}

export interface UploadReceipt {
  key: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  widthPx: number;
  heightPx: number;
}

function encodeReceipt(r: UploadReceipt): string {
  const payload = Buffer.from(JSON.stringify(r)).toString("base64url");
  return `${payload}.${sign(`receipt:${payload}`)}`;
}

/** Verify a receipt and that it belongs to the current upload session. */
export async function readReceipt(token: string): Promise<UploadReceipt> {
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !verifySignature(`receipt:${payload}`, sig)) {
    throw new UploadError("A photo upload could not be verified. Please upload it again.");
  }
  const receipt = JSON.parse(Buffer.from(payload, "base64url").toString()) as UploadReceipt;
  const session = await uploadSessionId(false);
  if (!session || !receipt.key.startsWith(`uploads/${session}/`)) {
    throw new UploadError("A photo belongs to a different session. Please upload it again.");
  }
  return receipt;
}

/** HEIC/HEIF files start with an ISO-BMFF "ftyp" box with a HEIF brand. */
function looksLikeHeic(body: Buffer): boolean {
  if (body.length < 12 || body.toString("ascii", 4, 8) !== "ftyp") return false;
  const brand = body.toString("ascii", 8, 12);
  return ["heic", "heix", "hevc", "hevx", "heim", "heis", "mif1", "msf1"].includes(brand);
}

export async function completeCustomerUpload(key: string, filename: string) {
  const session = await uploadSessionId(false);
  if (!session || !key.startsWith(`uploads/${session}/`)) {
    throw new UploadError("Upload not found. Please try again.");
  }
  const file = await getObject("private", key);
  if (!file) throw new UploadError("Upload not found. Please try again.");
  if (file.body.length > rules.maxBytes) {
    await deleteObject("private", key);
    throw new UploadError("That photo is too large.");
  }

  // There is deliberately no minimum resolution: every real photo is accepted
  // and the artist follows up if one is too blurry. We only check the file is
  // an image, and read its size for the artist's reference.
  let mimeType: string;
  let widthPx = 0;
  let heightPx = 0;
  try {
    const meta = await sharp(file.body).metadata();
    const formats: Record<string, string> = {
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
      gif: "image/gif",
      tiff: "image/tiff",
      // sharp reports both HEIC and AVIF as "heif".
      heif: meta.compression === "av1" ? "image/avif" : "image/heic",
    };
    const detected = formats[String(meta.format ?? "")];
    if (!detected) throw new Error(`unsupported format ${meta.format}`);
    mimeType = detected;
    // EXIF orientation 5-8 means the image is rotated 90°.
    const rotated = (meta.orientation ?? 1) >= 5;
    widthPx = (rotated ? meta.height : meta.width) ?? 0;
    heightPx = (rotated ? meta.width : meta.height) ?? 0;
  } catch {
    // The prebuilt sharp cannot always read iPhone HEIC photos. Accept them when
    // the file header says HEIC/HEIF ("ftyp" box); the size stays unknown (0).
    if (!looksLikeHeic(file.body)) {
      await deleteObject("private", key);
      throw new UploadError("That file isn't a readable photo. Please try a different one.");
    }
    mimeType = "image/heic";
  }

  const receipt: UploadReceipt = {
    key,
    filename: filename.slice(0, 200),
    mimeType,
    sizeBytes: file.body.length,
    widthPx,
    heightPx,
  };
  return { receipt: encodeReceipt(receipt), widthPx, heightPx };
}
