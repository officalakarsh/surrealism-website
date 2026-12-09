/**
 * Serves public-bucket files in local development (no R2). With R2 configured,
 * redirects to the public R2 URL instead.
 */
import { getObject, publicUrl, usingR2 } from "@/server/storage";

export async function GET(_req: Request, ctx: RouteContext<"/api/media/public/[...key]">) {
  const { key: parts } = await ctx.params;
  const key = parts.join("/");
  if (usingR2()) return Response.redirect(publicUrl(key), 308);
  try {
    const file = await getObject("public", key);
    if (!file) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(file.body), {
      headers: {
        "Content-Type": file.contentType,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
