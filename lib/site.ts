export const site = {
  name: "Morel",
  legalName: "Atelier Morel",
  tagline: "Atelier d’architecture · Annecy",
  description:
    "Atelier de trois architectes à Annecy. Maisons et réhabilitations en bois et en pierre, pensées pour la pente, la neige et la lumière du lac.",
  locale: "fr_FR",
  email: "contact@atelier-morel.example",
  address: ["18 faubourg Sainte-Claire", "74000 Annecy", "France"],
  founded: 2016,
} as const;

export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/$/, "");
}
