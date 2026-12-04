import { randomUUID } from "node:crypto";
import { rateLimit } from "@/lib/leads/rate-limit";
import { leadSchema, readLeadPayload } from "@/lib/leads/schema";
import { notifyLead } from "@/lib/leads/notify";
import { scoreLead } from "@/lib/leads/score";
import { getLeadStore, type LeadStore } from "@/lib/leads/store";

export type SubmitBody =
  | { ok: true; qualified: boolean }
  | { ok: false; error: string };

export type SubmitResult = { status: 200 | 400 | 429; body: SubmitBody };

export async function submitLead(
  raw: unknown,
  context: { ip: string; now?: number; store?: LeadStore },
): Promise<SubmitResult> {
  const limit = rateLimit(context.ip, context.now);
  if (!limit.ok) {
    return {
      status: 429,
      body: { ok: false, error: "Trop de messages envoyés. Réessayez dans quelques minutes." },
    };
  }

  const parsed = leadSchema.safeParse(readLeadPayload(raw));
  if (!parsed.success) {
    return {
      status: 400,
      body: { ok: false, error: parsed.error.issues[0]?.message ?? "Le formulaire est incomplet." },
    };
  }

  if (parsed.data.company) {
    console.info("[atelier-morel] honeypot");
    return { status: 200, body: { ok: true, qualified: true } };
  }

  const scored = scoreLead(parsed.data);
  const lead = {
    ...parsed.data,
    company: "",
    id: randomUUID(),
    createdAt: new Date(context.now ?? Date.now()).toISOString(),
    score: scored.score,
    qualified: scored.qualified,
    region: scored.region,
    reasons: scored.reasons,
  };

  const store = context.store ?? getLeadStore();
  await store.insert(lead);
  await notifyLead(lead);
  return { status: 200, body: { ok: true, qualified: lead.qualified } };
}
