import type { LeadInput } from "@/lib/leads/schema";

export type Region = "haute-savoie" | "savoie" | "ain" | "autre";

const hauteSavoie =
  /haute[-\s]?savoie|\b74\b|annecy|talloires|th[oô]nes|seynod|faverges|doussard|clusaz|meythet|semnoz|aravis|bauges|rumilly|duingt|s[eé]vrier|sallanches|chamonix|meg[eè]ve|ugine|alby/;

const savoie = /savoie|\b73\b|chamb[eé]ry|aix-les-bains|albertville/;
const ain = /\bain\b|\b01\b|oyonnax|belley/;

export function detectRegion(location: string): Region {
  const value = location.toLowerCase();
  if (hauteSavoie.test(value)) return "haute-savoie";
  if (savoie.test(value)) return "savoie";
  if (ain.test(value)) return "ain";
  return "autre";
}

const typePoints = {
  maison: 30,
  rehabilitation: 28,
  collectif: 18,
  equipement: 14,
  autre: 0,
} as const;

const budgetPoints = {
  lt200: 2,
  "200-400": 14,
  "400-800": 22,
  "800-1500": 20,
  gt1500: 16,
  unknown: 0,
} as const;

const timelinePoints = {
  "0-6": 4,
  "6-12": 12,
  "12-24": 16,
  gt24: 10,
  unknown: 2,
} as const;

const regionPoints = {
  "haute-savoie": 25,
  savoie: 14,
  ain: 8,
  autre: 0,
} as const;

const plotPoints = {
  owner: 16,
  compromise: 14,
  na: 10,
  searching: 3,
} as const;

export type ScoreResult = {
  score: number;
  qualified: boolean;
  region: Region;
  reasons: string[];
};

export function scoreLead(input: Pick<LeadInput, "projectType" | "budget" | "timeline" | "location" | "plotStatus">): ScoreResult {
  const region = detectRegion(input.location);
  const reasons = [
    `Type de projet : ${input.projectType} (+${typePoints[input.projectType]})`,
    `Budget de travaux : ${input.budget} (+${budgetPoints[input.budget]})`,
    `Calendrier : ${input.timeline} (+${timelinePoints[input.timeline]})`,
    `Lieu : ${region} (+${regionPoints[region]})`,
    `Terrain : ${input.plotStatus} (+${plotPoints[input.plotStatus]})`,
  ];

  const score =
    typePoints[input.projectType] +
    budgetPoints[input.budget] +
    timelinePoints[input.timeline] +
    regionPoints[region] +
    plotPoints[input.plotStatus];

  const budgetDefined = input.budget !== "unknown" && input.budget !== "lt200";
  const inAlps = region === "haute-savoie" || region === "savoie";
  const coreType = input.projectType === "maison" || input.projectType === "rehabilitation" || input.projectType === "collectif";
  const largeEquipment =
    input.projectType === "equipement" &&
    region === "haute-savoie" &&
    (input.budget === "800-1500" || input.budget === "gt1500");

  if (!inAlps && !largeEquipment) reasons.push("Hors zone : l’atelier travaille en Haute-Savoie et en Savoie.");
  if (!budgetDefined) reasons.push("Budget trop bas ou non défini pour une mission complète.");
  if (input.projectType === "autre") reasons.push("Type hors champ de l’atelier.");
  if (input.projectType === "equipement" && !largeEquipment) {
    reasons.push("Équipement recevable en Haute-Savoie, au-dessus de 800\u00a0000\u00a0€.");
  }

  const qualified = (coreType && inAlps && budgetDefined && score >= 60) || (largeEquipment && score >= 70);

  return { score, qualified, region, reasons };
}
