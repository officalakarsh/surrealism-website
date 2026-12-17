/**
 * File storage with two backends:
 *
 * - Cloudflare R2 (S3 API) when the R2_* variables are set. Used in production.
 * - Local disk under ./.storage for development without R2. Reads and uploads
 *   go through HMAC-signed URLs served by /api/media and /api/uploads/local,
 *   so they behave like presigned R2 URLs.
 *
 * Two buckets:
 * - "private": customer photos, drafts, previews and print files. Only
 *   reachable through short-lived signed URLs. Never public.
 * - "public": gallery and style imagery, served from R2_PUBLIC_BASE_URL.
 */
import "server-only";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { serverEnv } from "@/lib/env";
import { sign, verifySignature } from "@/server/security";

export type Bucket = "private" | "public";

const LOCAL_ROOT = path.join(process.cwd(), ".storage");

export class StorageNotConfiguredError extends Error {
  constructor() {
    super("Cloudflare R2 is not configured. Set the R2_* variables in .env (see .env.example).");
    this.name = "StorageNotConfiguredError";
  }
}

function r2Config() {
  const env = serverEnv();
  if (
    env.R2_ACCOUNT_ID &&
    env.R2_ACCESS_KEY_ID &&
    env.R2_SECRET_ACCESS_KEY &&
    env.R2_PRIVATE_BUCKET &&
    env.R2_PUBLIC_BUCKET
  ) {
    return {
      accountId: env.R2_ACCOUNT_ID,
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
      buckets: { private: env.R2_PRIVATE_BUCKET, public: env.R2_PUBLIC_BUCKET },
      publicBaseUrl: env.R2_PUBLIC_BASE_URL,
    };
  }
  return null;
}

/** True when files go to R2; false when the local-disk dev fallback is used. */
export function usingR2(): boolean {
  return r2Config() !== null;
}

function assertLocalAllowed() {
  if (serverEnv().NODE_ENV === "production") throw new StorageNotConfiguredError();
}

let s3: S3Client | undefined;
function client() {
  const cfg = r2Config();
  if (!cfg) throw new StorageNotConfiguredError();
  s3 ??= new S3Client({
    region: "auto",
    endpoint: `https://${cfg.accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
  });
  return { s3, cfg };
}

/** Reject keys that could escape the storage root on local disk. */
export function assertSafeKey(key: string): void {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9/_.-]*$/.test(key) || key.includes("..")) {
    throw new Error(`Invalid storage key: ${key}`);
  }
}

function localPath(bucket: Bucket, key: string) {
  assertSafeKey(key);
  return path.join(LOCAL_ROOT, bucket, key);
}

const siteUrl = () => serverEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

// ---------------------------------------------------------------------------
// Writes
// ---------------------------------------------------------------------------

export async function putObject(
  bucket: Bucket,
  key: string,
  body: Buffer,
  contentType: string,
): Promise<void> {
  if (usingR2()) {
    const { s3, cfg } = client();
    await s3.send(
      new PutObjectCommand({
        Bucket: cfg.buckets[bucket],
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
    return;
  }
  assertLocalAllowed();
  const file = localPath(bucket, key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
  await writeFile(`${file}.meta.json`, JSON.stringify({ contentType }));
}

export async function deleteObject(bucket: Bucket, key: string): Promise<void> {
  if (usingR2()) {
    const { s3, cfg } = client();
    await s3.send(new DeleteObjectCommand({ Bucket: cfg.buckets[bucket], Key: key }));
    return;
  }
  assertLocalAllowed();
  const file = localPath(bucket, key);
  await rm(file, { force: true });
  await rm(`${file}.meta.json`, { force: true });
}

/**
 * Presigned URL the browser can PUT a file to directly (bypassing our server,
 * which matters on Vercel where request bodies are limited to 4.5 MB).
 */
export async function getUploadUrl(
  bucket: Bucket,
  key: string,
  contentType: string,
  expiresInSeconds = 15 * 60,
): Promise<string> {
  if (usingR2()) {
    const { s3, cfg } = client();
    return getSignedUrl(
      s3,
      new PutObjectCommand({ Bucket: cfg.buckets[bucket], Key: key, ContentType: contentType }),
      { expiresIn: expiresInSeconds },
    );
  }
  assertLocalAllowed();
  assertSafeKey(key);
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const payload = `put:${bucket}:${key}:${contentType}:${exp}`;
  const qs = new URLSearchParams({
    bucket,
    key,
    type: contentType,
    exp: String(exp),
    sig: sign(payload),
  });
  return `${siteUrl()}/api/uploads/local?${qs}`;
}

/** Verify a local-dev upload URL. Used by /api/uploads/local. */
export function verifyLocalUpload(
  params: URLSearchParams,
): { bucket: Bucket; key: string; contentType: string } | null {
  const bucket = params.get("bucket");
  const key = params.get("key");
  const contentType = params.get("type");
  const exp = Number(params.get("exp"));
  const sig = params.get("sig");
  if ((bucket !== "private" && bucket !== "public") || !key || !contentType || !sig) return null;
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return null;
  if (!verifySignature(`put:${bucket}:${key}:${contentType}:${exp}`, sig)) return null;
  return { bucket, key, contentType };
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

export async function getObject(
  bucket: Bucket,
  key: string,
): Promise<{ body: Buffer; contentType: string } | null> {
  if (usingR2()) {
    const { s3, cfg } = client();
    try {
      const res = await s3.send(new GetObjectCommand({ Bucket: cfg.buckets[bucket], Key: key }));
      if (!res.Body) return null;
      const bytes = await res.Body.transformToByteArray();
      return {
        body: Buffer.from(bytes),
        contentType: res.ContentType ?? "application/octet-stream",
      };
    } catch (err) {
      if ((err as { name?: string }).name === "NoSuchKey") return null;
      throw err;
    }
  }
  assertLocalAllowed();
  const file = localPath(bucket, key);
  try {
    const [body, meta] = await Promise.all([
      readFile(file),
      readFile(`${file}.meta.json`, "utf8").catch(() => "{}"),
    ]);
    const contentType = (JSON.parse(meta) as { contentType?: string }).contentType;
    return { body, contentType: contentType ?? "application/octet-stream" };
  } catch {
    return null;
  }
}

export async function objectExists(bucket: Bucket, key: string): Promise<boolean> {
  if (usingR2()) return (await getObject(bucket, key)) !== null;
  assertLocalAllowed();
  return stat(localPath(bucket, key)).then(
    () => true,
    () => false,
  );
}

/**
 * Short-lived URL for a private file. Never hand out private keys any other way.
 * @param download optional filename to force a download with
 */
export async function getSignedReadUrl(
  key: string,
  expiresInSeconds = 60 * 60,
  download?: string,
): Promise<string> {
  if (usingR2()) {
    const { s3, cfg } = client();
    return getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: cfg.buckets.private,
        Key: key,
        ResponseContentDisposition: download ? `attachment; filename="${download}"` : undefined,
      }),
      { expiresIn: expiresInSeconds },
    );
  }
  assertLocalAllowed();
  assertSafeKey(key);
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const qs = new URLSearchParams({ key, exp: String(exp), sig: sign(`get:${key}:${exp}`) });
  if (download) qs.set("download", download);
  return `${siteUrl()}/api/media/private?${qs}`;
}

/** Verify a local-dev private read URL. Used by /api/media/private. */
export function verifyLocalRead(params: URLSearchParams): string | null {
  const key = params.get("key");
  const exp = Number(params.get("exp"));
  const sig = params.get("sig");
  if (!key || !sig || !Number.isFinite(exp) || exp < Date.now() / 1000) return null;
  return verifySignature(`get:${key}:${exp}`, sig) ? key : null;
}

/** Public URL for gallery and style images. */
export function publicUrl(key: string): string {
  const cfg = r2Config();
  if (cfg?.publicBaseUrl) return `${cfg.publicBaseUrl.replace(/\/$/, "")}/${key}`;
  return `/api/media/public/${key}`;
}

/** File extension for an accepted image MIME type. */
export function extensionFor(mimeType: string): string {
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/tiff": "tif",
    "image/heic": "heic",
    "image/heif": "heif",
    "image/avif": "avif",
    "image/gif": "gif",
  };
  return map[mimeType] ?? "bin";
}
