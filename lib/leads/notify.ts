import { labelFor, budgets, plotStatuses, projectTypes, timelines } from "@/lib/leads/options";
import type { Lead } from "@/lib/leads/store";

export function leadMessage(lead: Lead): string {
  return [
    `Demande ${lead.qualified ? "qualifiée" : "hors cible"} — ${lead.score} points`,
    `Nom : ${lead.name}`,
    `Email : ${lead.email}`,
    `Téléphone : ${lead.phone || "—"}`,
    `Type : ${labelFor(projectTypes, lead.projectType)}`,
    `Budget : ${labelFor(budgets, lead.budget)}`,
    `Calendrier : ${labelFor(timelines, lead.timeline)}`,
    `Lieu : ${lead.location} (${lead.region})`,
    `Terrain : ${labelFor(plotStatuses, lead.plotStatus)}`,
    `Message : ${lead.message || "—"}`,
    "",
    ...lead.reasons,
  ].join("\n");
}

export async function notifyLead(lead: Lead): Promise<{ delivered: boolean; mode: "log" | "resend" }> {
  const text = leadMessage(lead);
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_NOTIFY_EMAIL;
  if (!apiKey || !to) {
    console.info(`[atelier-morel] notification (démo, non envoyée)\n${text}`);
    return { delivered: false, mode: "log" };
  }

  const from = process.env.LEAD_FROM_EMAIL || "Atelier Morel <onboarding@resend.dev>";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `${lead.qualified ? "Demande qualifiée" : "Demande hors cible"} — ${lead.name}`,
      text,
    }),
  });

  if (!response.ok) {
    console.error(`[atelier-morel] Resend a répondu ${response.status}`);
    return { delivered: false, mode: "resend" };
  }
  return { delivered: true, mode: "resend" };
}
