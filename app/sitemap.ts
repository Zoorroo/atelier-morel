import type { MetadataRoute } from "next";
import { getJournalPosts, getProjects } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const projects = await getProjects();
  const posts = await getJournalPosts();
  const staticRoutes = ["", "/projets", "/atelier", "/demarche", "/journal", "/contact", "/mentions"].map((path) => ({
    url: `${base}${path || "/"}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  return [
    ...staticRoutes,
    ...projects.map((project) => ({
      url: `${base}/projets/${project.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
    ...posts.map((post) => ({
      url: `${base}/journal/${post.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
