/** POST { key, filename } -> { receipt, widthPx, heightPx } after server-side validation. */
import { z } from "zod";
import { completeCustomerUpload, UploadError } from "@/server/uploads";

const input = z.object({ key: z.string().min(1).max(300), filename: z.string().max(200) });

export async function POST(req: Request) {
  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  try {
    return Response.json(await completeCustomerUpload(parsed.data.key, parsed.data.filename));
  } catch (err) {
    if (err instanceof UploadError) return Response.json({ error: err.message }, { status: 400 });
    console.error("[uploads] complete failed", err);
    return Response.json({ error: "We couldn't check that photo. Please try again." }, { status: 500 });
  }
}
