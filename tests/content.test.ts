import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { featuredProjects, neighboringProjects, projectsByYear } from "@/lib/content";
import { loadJournalPosts, loadProjects, loadStudio } from "@/lib/content/local";
import { isCategory } from "@/lib/content/schema";
import { approachQuery, projectsQuery } from "@/lib/content/queries";
import { sanityQueryUrl } from "@/lib/content/sanity";
import { parseMarkdown } from "@/lib/content/markdown";
import { isPlanId } from "@/lib/plans";
import { renderScene } from "@/lib/scene";
import { contrastRatio, theme } from "@/lib/theme";

describe("contenu local", () => {
  it("charge huit projets distincts et leurs plans", () => {
    const projects = loadProjects();
    expect(projects).toHaveLength(8);
    expect(new Set(projects.map((project) => project.slug)).size).toBe(8);
    for (const project of projects) {
      expect(isPlanId(project.plan)).toBe(true);
      expect(project.paragraphs.length).toBeGreaterThan(0);
    }
    expect(featuredProjects(projects).map((project) => project.slug)).toEqual([
      "maison-des-quatre-vents",
      "grange-vuillet",
      "logements-du-paquier",
    ]);
  });

  it("filtre les catégories et enchaîne les projets", () => {
    const projects = loadProjects();
    expect(isCategory("rehabilitation")).toBe(true);
    expect(isCategory("chateau")).toBe(false);
    const rehabs = projects.filter((project) => project.category === "rehabilitation");
    expect(rehabs.map((project) => project.slug).sort()).toEqual(["fruitiere-de-seynod", "grange-vuillet"]);
    const ordered = projectsByYear(projects);
    const neighbors = neighboringProjects(ordered, ordered[0]?.slug ?? "");
    expect(neighbors.previous.slug).not.toBe("");
    expect(neighbors.next.slug).not.toBe("");
  });

  it("lit le journal MDX et l’atelier", () => {
    const posts = loadJournalPosts();
    expect(posts.length).toBeGreaterThanOrEqual(3);
    const latest = posts[0];
    const previous = posts[1];
    expect(latest).toBeDefined();
    expect(previous).toBeDefined();
    expect((latest?.date ?? "") >= (previous?.date ?? "")).toBe(true);
    const blocks = parseMarkdown(latest?.body ?? "");
    expect(blocks.some((block) => block.type === "h2" || block.type === "ul" || block.type === "p")).toBe(true);
    expect(loadStudio().team).toHaveLength(3);
  });
});

describe("rendu et contraste", () => {
  it("produit un svg stable sans identifiant aléatoire", () => {
    const project = loadProjects()[0];
    expect(project).toBeDefined();
    const first = renderScene(project!.hero, "a");
    const second = renderScene(project!.hero, "a");
    expect(first).toBe(second);
    expect(first.startsWith("<svg")).toBe(true);
    expect(first).not.toContain("<script");
  });

  it("garde les textes courants au-dessus du seuil AA", () => {
    expect(contrastRatio(theme.muted, theme.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(theme.accentText, theme.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(theme.accentText, theme.plan)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(theme.body, theme.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(theme.bg, theme.ink)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(theme.ink, theme.badge)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(theme.accent, theme.bg)).toBeGreaterThanOrEqual(3);
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toContain(`--color-muted: ${theme.muted}`);
    expect(css).toContain(`--color-accent-text: ${theme.accentText}`);
    expect(css).toContain("prefers-reduced-motion");
  });
});

describe("sanity", () => {
  it("expose des requêtes GROQ typées et une URL d’aperçu", () => {
    expect(projectsQuery).toContain("slug.current");
    expect(approachQuery).toContain("steps");
    process.env.SANITY_PROJECT_ID = "atelier-morel";
    process.env.SANITY_DATASET = "production";
    const published = sanityQueryUrl("*[]", false);
    const draft = sanityQueryUrl("*[]", true);
    expect(published).toContain("apicdn.sanity.io");
    expect(published).toContain("perspective=published");
    expect(draft).toContain("api.sanity.io");
    expect(draft).toContain("perspective=previewDrafts");
    delete process.env.SANITY_PROJECT_ID;
    delete process.env.SANITY_DATASET;
  });
});
