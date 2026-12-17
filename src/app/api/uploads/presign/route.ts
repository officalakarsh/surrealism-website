/** POST { filename, contentType, size } -> { key, uploadUrl, headers } */
import { presignCustomerUpload, presignInput, UploadError } from "@/server/uploads";

export async function POST(req: Request) {
  const parsed = presignInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid upload request." }, { status: 400 });
  try {
    return Response.json(await presignCustomerUpload(parsed.data));
  } catch (err) {
    if (err instanceof UploadError) return Response.json({ error: err.message }, { status: 400 });
    console.error("[uploads] presign failed", err);
    return Response.json({ error: "Uploads are temporarily unavailable." }, { status: 500 });
  }
}
