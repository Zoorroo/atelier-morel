import { z } from "zod";
import { planIds } from "@/lib/plans";
import { sceneTypes } from "@/lib/scene";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const sceneSchema = z.object({
  seed: z.number().int(),
  type: z.enum(sceneTypes),
  sky: z.tuple([hex, hex]),
  sunx: z.number().min(0).max(1).optional(),
  ground: hex.optional(),
  ground2: hex.optional(),
  m1: hex.optional(),
  m2: hex.optional(),
  mtn: z.boolean().optional(),
  wall: hex.optional(),
  wall2: hex.optional(),
  wood: hex.optional(),
  wood2: hex.optional(),
  h: z.number().positive().optional(),
});

export const categories = ["logement", "equipement", "rehabilitation"] as const;

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  category: z.enum(categories),
  kindLabel: z.string().min(1),
  location: z.string().min(1),
  department: z.string().min(1),
  year: z.number().int().min(1990).max(2100),
  surface: z.number().positive(),
  budgetRange: z.string().min(1),
  programme: z.string().min(1),
  mission: z.string().min(1),
  materials: z.string().min(1),
  energy: z.string().min(1),
  photosCredit: z.string().min(1),
  excerpt: z.string().min(1),
  paragraphs: z.array(z.string().min(1)).min(1),
  featured: z.boolean(),
  homeOrder: z.number().int().optional(),
  hero: sceneSchema,
  card: sceneSchema.optional(),
  gallery: z.array(sceneSchema).min(1),
  plan: z.enum(planIds),
});

export const teamMemberSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  bio: z.string().min(1),
  initial: z.string().min(1).max(3),
});

export const studioSchema = z.object({
  title: z.string().min(1),
  lead: z.string().min(1),
  manifesto: z.array(z.string().min(1)).min(1),
  address: z.array(z.string().min(1)).min(1),
  email: z.email(),
  zone: z.string().min(1),
  founded: z.number().int(),
  team: z.array(teamMemberSchema).min(1),
  refusals: z.array(z.object({ title: z.string(), text: z.string() })).min(1),
});

export const approachSchema = z.object({
  title: z.string().min(1),
  lead: z.string().min(1),
  steps: z
    .array(
      z.object({
        number: z.string(),
        title: z.string(),
        text: z.string(),
        duration: z.string(),
      }),
    )
    .length(4),
});

export const journalSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  date: z.iso.date(),
  excerpt: z.string().min(1),
  body: z.string().min(1),
});

export type Project = z.infer<typeof projectSchema>;
export type StudioContent = z.infer<typeof studioSchema>;
export type ApproachContent = z.infer<typeof approachSchema>;
export type JournalPost = z.infer<typeof journalSchema>;
export type Category = (typeof categories)[number];

export function isCategory(value: string | undefined): value is Category {
  return categories.some((category) => category === value);
}
