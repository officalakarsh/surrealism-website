/**
 * Local-dev stand-in for an R2 presigned PUT URL. Accepts the raw file body
 * when the signature, expiry and content type match.
 */
import type { NextRequest } from "next/server";
import { putObject, usingR2, verifyLocalUpload } from "@/server/storage";

/** Generous cap for admin print files; customer limits are enforced at presign time. */
const MAX_BYTES = 200 * 1024 * 1024;

export async function PUT(req: NextRequest) {
  if (usingR2()) return new Response("Not found", { status: 404 });
  const target = verifyLocalUpload(req.nextUrl.searchParams);
  if (!target) return new Response("Upload link expired or invalid", { status: 403 });

  const contentType = req.headers.get("content-type")?.split(";")[0];
  if (contentType !== target.contentType) {
    return new Response("Content-Type does not match the signed upload", { status: 400 });
  }
  const body = Buffer.from(await req.arrayBuffer());
  if (body.length === 0 || body.length > MAX_BYTES) {
    return new Response("File is empty or too large", { status: 413 });
  }
  await putObject(target.bucket, target.key, body, target.contentType);
  return new Response(null, { status: 200 });
}
