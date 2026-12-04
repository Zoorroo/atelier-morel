import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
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

const contentRoot = path.join(process.cwd(), "content");

function readJson(relativePath: string): unknown {
  return JSON.parse(readFileSync(path.join(contentRoot, relativePath), "utf8")) as unknown;
}

export function loadProjects(): Project[] {
  const directory = path.join(contentRoot, "projects");
  const files = readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .sort();
  const projects = files.map((file) => projectSchema.parse(readJson(path.join("projects", file))));
  const slugs = new Set<string>();
  for (const project of projects) {
    if (slugs.has(project.slug)) throw new Error(`Slug dupliqué : ${project.slug}`);
    slugs.add(project.slug);
  }
  return projects;
}

export function loadProject(slug: string): Project | null {
  return loadProjects().find((project) => project.slug === slug) ?? null;
}

export function loadStudio(): StudioContent {
  return studioSchema.parse(readJson("studio.json"));
}

export function loadApproach(): ApproachContent {
  return approachSchema.parse(readJson("approach.json"));
}

function parseFrontmatter(source: string): { data: Record<string, string>; body: string } {
  const match = source.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match?.[1]) throw new Error("Frontmatter MDX manquant");
  const data: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const separator = line.indexOf(":");
    if (separator === -1) continue;
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }
  return { data, body: (match[2] ?? "").trim() };
}

export function loadJournalPosts(): JournalPost[] {
  const directory = path.join(contentRoot, "journal");
  const files = readdirSync(directory)
    .filter((file) => file.endsWith(".mdx"))
    .sort();
  const posts = files.map((file) => {
    const raw = readFileSync(path.join(directory, file), "utf8");
    const { data, body } = parseFrontmatter(raw);
    const slug = file.replace(/\.mdx$/, "");
    return journalSchema.parse({ ...data, slug, body });
  });
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export function loadJournalPost(slug: string): JournalPost | null {
  return loadJournalPosts().find((post) => post.slug === slug) ?? null;
}
