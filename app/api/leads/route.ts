import { NextResponse } from "next/server";
import { clientIp } from "@/lib/leads/rate-limit";
import { submitLead } from "@/lib/leads/submit";

export const runtime = "nodejs";

function wantsJson(request: Request): boolean {
  return (request.headers.get("accept") ?? "").includes("application/json");
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  const raw = contentType.includes("application/json") ? await request.json() : await request.formData();
  const result = await submitLead(raw, { ip: clientIp(request) });

  if (wantsJson(request)) {
    return NextResponse.json(result.body, { status: result.status });
  }

  if (result.status === 200 && result.body.ok) {
    const url = new URL("/contact/merci", request.url);
    url.searchParams.set("qualifie", result.body.qualified ? "1" : "0");
    return NextResponse.redirect(url, 303);
  }

  const back = new URL("/contact", request.url);
  back.searchParams.set("erreur", "1");
  return NextResponse.redirect(back, 303);
}
