import { z } from "zod";

export const leadSchema = z.object({
  projectType: z.enum(["maison", "rehabilitation", "collectif", "equipement", "autre"], {
    error: "Indiquez le type de projet.",
  }),
  budget: z.enum(["lt200", "200-400", "400-800", "800-1500", "gt1500", "unknown"], {
    error: "Indiquez un budget de travaux.",
  }),
  timeline: z.enum(["0-6", "6-12", "12-24", "gt24", "unknown"], {
    error: "Indiquez un horizon de chantier.",
  }),
  location: z.string().trim().min(2, { error: "Indiquez la commune du projet." }).max(120),
  plotStatus: z.enum(["owner", "compromise", "searching", "na"], {
    error: "Indiquez où en est le terrain ou le bâtiment.",
  }),
  name: z.string().trim().min(2, { error: "Indiquez votre nom." }).max(80),
  email: z.email({ error: "Indiquez une adresse électronique valide." }),
  phone: z.string().trim().max(30).default(""),
  message: z.string().trim().max(2000).default(""),
  company: z.string().trim().max(200).default(""),
});

export type LeadInput = z.infer<typeof leadSchema>;

export function readLeadPayload(raw: unknown): unknown {
  if (raw instanceof FormData) {
    return Object.fromEntries(raw.entries());
  }
  if (typeof raw === "object" && raw !== null) {
    return raw;
  }
  return {};
}
