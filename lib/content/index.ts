import {
  loadApproach,
  loadJournalPost,
  loadJournalPosts,
  loadProject,
  loadProjects,
  loadStudio,
} from "@/lib/content/local";
import type { ApproachContent, JournalPost, Project, StudioContent } from "@/lib/content/schema";
import {
  fetchSanityApproach,
  fetchSanityJournal,
  fetchSanityProjects,
  fetchSanityStudio,
  sanityConfigured,
} from "@/lib/content/sanity";

export type { ApproachContent, Category, JournalPost, Project, StudioContent } from "@/lib/content/schema";
export { isCategory } from "@/lib/content/schema";

async function drafting(): Promise<boolean> {
  if (!sanityConfigured()) return false;
  try {
    const { draftMode } = await import("next/headers");
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

export async function getProjects(): Promise<Project[]> {
  if (!sanityConfigured()) return loadProjects();
  return fetchSanityProjects(await drafting());
}

export async function getProject(slug: string): Promise<Project | null> {
  if (!sanityConfigured()) return loadProject(slug);
  const projects = await fetchSanityProjects(await drafting());
  return projects.find((project) => project.slug === slug) ?? null;
}

export async function getJournalPosts(): Promise<JournalPost[]> {
  if (!sanityConfigured()) return loadJournalPosts();
  return fetchSanityJournal(await drafting());
}

export async function getJournalPost(slug: string): Promise<JournalPost | null> {
  if (!sanityConfigured()) return loadJournalPost(slug);
  const posts = await fetchSanityJournal(await drafting());
  return posts.find((post) => post.slug === slug) ?? null;
}

export async function getStudio(): Promise<StudioContent> {
  if (!sanityConfigured()) return loadStudio();
  return fetchSanityStudio(await drafting());
}

export async function getApproach(): Promise<ApproachContent> {
  if (!sanityConfigured()) return loadApproach();
  return fetchSanityApproach(await drafting());
}

export function featuredProjects(projects: Project[]): Project[] {
  return projects
    .filter((project) => project.featured)
    .sort((a, b) => (a.homeOrder ?? 99) - (b.homeOrder ?? 99));
}

export function projectsByYear(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, "fr"));
}

export function neighboringProjects(projects: Project[], slug: string): { previous: Project; next: Project } {
  const ordered = projectsByYear(projects);
  const index = Math.max(0, ordered.findIndex((project) => project.slug === slug));
  const previous = ordered[(index - 1 + ordered.length) % ordered.length] ?? ordered[0];
  const next = ordered[(index + 1) % ordered.length] ?? ordered[0];
  if (!previous || !next) throw new Error("Aucun projet");
  return { previous, next };
}
