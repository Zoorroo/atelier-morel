import { z } from "zod";
import {
  approachSchema,
  journalSchema,
  projectSchema,
  studioSchema,
  type ApproachContent,
  type JournalPost,
  type Project,
  type StudioContent,
} from "@/lib/content/schema";
import { approachQuery, journalQuery, projectsQuery, studioQuery } from "@/lib/content/queries";

const API_VERSION = "2026-01-01";

export function sanityConfigured(): boolean {
  return Boolean(process.env.SANITY_PROJECT_ID && process.env.SANITY_DATASET);
}

export function sanityQueryUrl(query: string, draft: boolean): string {
  const projectId = process.env.SANITY_PROJECT_ID ?? "";
  const dataset = process.env.SANITY_DATASET ?? "";
  if (!/^[a-z0-9-]+$/.test(projectId)) throw new Error("SANITY_PROJECT_ID invalide");
  if (!/^[a-z0-9-]+$/.test(dataset)) throw new Error("SANITY_DATASET invalide");
  const host = draft ? "api" : "apicdn";
  const url = new URL(`https://${projectId}.${host}.sanity.io/v${API_VERSION}/data/query/${dataset}`);
  url.searchParams.set("query", query);
  url.searchParams.set("perspective", draft ? "previewDrafts" : "published");
  return url.toString();
}

async function groq<T>(query: string, schema: z.ZodType<T>, draft: boolean): Promise<T> {
  const token = process.env.SANITY_API_READ_TOKEN;
  if (draft && !token) {
    throw new Error("SANITY_API_READ_TOKEN est requis pour l’aperçu des brouillons.");
  }
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(sanityQueryUrl(query, draft), {
    headers,
    next: draft ? { revalidate: 0 } : { tags: ["content"], revalidate: 3600 },
  });
  if (!response.ok) throw new Error(`Sanity a répondu ${response.status}`);
  const payload: unknown = await response.json();
  return z.object({ result: schema }).parse(payload).result;
}

export function fetchSanityProjects(draft: boolean): Promise<Project[]> {
  return groq(projectsQuery, z.array(projectSchema), draft);
}

export function fetchSanityJournal(draft: boolean): Promise<JournalPost[]> {
  return groq(journalQuery, z.array(journalSchema), draft);
}

export function fetchSanityStudio(draft: boolean): Promise<StudioContent> {
  return groq(studioQuery, studioSchema, draft);
}

export function fetchSanityApproach(draft: boolean): Promise<ApproachContent> {
  return groq(approachQuery, approachSchema, draft);
}
