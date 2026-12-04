import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { tokensMatch } from "@/lib/secrets";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const expected = process.env.SANITY_REVALIDATE_SECRET;
  const given = request.headers.get("x-sanity-secret") ?? new URL(request.url).searchParams.get("secret");
  if (!tokensMatch(given, expected)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  revalidateTag("content", "max");
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, revalidated: true });
}
