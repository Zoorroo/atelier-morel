import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { tokensMatch } from "@/lib/secrets";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const secret = url.searchParams.get("secret");
  const slug = url.searchParams.get("slug") || "/";
  if (!tokensMatch(secret, process.env.SANITY_PREVIEW_SECRET)) {
    return new Response("Aperçu refusé", { status: 401 });
  }
  const draft = await draftMode();
  draft.enable();
  redirect(slug.startsWith("/") ? slug : "/");
}
