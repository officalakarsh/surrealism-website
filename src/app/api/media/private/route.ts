/**
 * Serves private files in local development through HMAC-signed, expiring
 * URLs (the local stand-in for R2 presigned URLs). Rejects anything unsigned.
 */
import type { NextRequest } from "next/server";
import { getObject, usingR2, verifyLocalRead } from "@/server/storage";

export async function GET(req: NextRequest) {
  if (usingR2()) return new Response("Not found", { status: 404 });
  const key = verifyLocalRead(req.nextUrl.searchParams);
  if (!key) return new Response("Link expired or invalid", { status: 403 });

  const file = await getObject("private", key).catch(() => null);
  if (!file) return new Response("Not found", { status: 404 });

  const download = req.nextUrl.searchParams.get("download");
  return new Response(new Uint8Array(file.body), {
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "private, no-store",
      ...(download
        ? { "Content-Disposition": `attachment; filename="${download.replace(/[^\w.-]/g, "_")}"` }
        : {}),
    },
  });
}
