export const projectTypes = [
  { value: "maison", label: "Maison individuelle", hint: "Une maison neuve, sur un terrain." },
  { value: "rehabilitation", label: "Réhabilitation", hint: "Une grange, une maison, un bâtiment déjà là." },
  { value: "collectif", label: "Petit collectif", hint: "Quelques logements, une cour, une adresse." },
  { value: "equipement", label: "Équipement", hint: "Une école, une salle, un petit équipement public." },
  { value: "autre", label: "Autre", hint: "Un programme qui ne rentre pas dans les cas précédents." },
] as const;

export const budgets = [
  { value: "lt200", label: "Moins de 200\u00a0000\u00a0€" },
  { value: "200-400", label: "200\u00a0000 à 400\u00a0000\u00a0€" },
  { value: "400-800", label: "400\u00a0000 à 800\u00a0000\u00a0€" },
  { value: "800-1500", label: "800\u00a0000 à 1,5\u00a0million\u00a0€" },
  { value: "gt1500", label: "Plus de 1,5\u00a0million\u00a0€" },
  { value: "unknown", label: "Pas encore défini" },
] as const;

export const timelines = [
  { value: "0-6", label: "Dans les 6 mois" },
  { value: "6-12", label: "Sous 6 à 12 mois" },
  { value: "12-24", label: "Sous 12 à 24 mois" },
  { value: "gt24", label: "Au-delà de 24 mois" },
  { value: "unknown", label: "Pas encore défini" },
] as const;

export const plotStatuses = [
  { value: "owner", label: "Nous sommes propriétaires" },
  { value: "compromise", label: "Compromis ou promesse signés" },
  { value: "searching", label: "Terrain ou bâtiment encore en recherche" },
  { value: "na", label: "Sans objet, le bâtiment est déjà occupé" },
] as const;

export type ProjectType = (typeof projectTypes)[number]["value"];
export type Budget = (typeof budgets)[number]["value"];
export type Timeline = (typeof timelines)[number]["value"];
export type PlotStatus = (typeof plotStatuses)[number]["value"];

export function labelFor<T extends { value: string; label: string }>(options: readonly T[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? value;
}
