import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FloorPlan } from "@/components/floor-plan";
import { Gallery, type GalleryItem } from "@/components/gallery";
import { JsonLd } from "@/components/json-ld";
import { ProjectHeader } from "@/components/project-header";
import { SceneFrame } from "@/components/scene-frame";
import { SiteFooter } from "@/components/site-footer";
import { getProject, getProjects, neighboringProjects } from "@/lib/content";
import { formatSurface } from "@/lib/format";
import { site, siteUrl } from "@/lib/site";

type RouteParams = { slug: string };

export async function generateStaticParams(): Promise<RouteParams[]> {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<RouteParams> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Projet" };
  return {
    title: project.title,
    description: project.excerpt,
    alternates: { canonical: `/projets/${project.slug}` },
    openGraph: { title: project.title, description: project.excerpt },
  };
}

export default async function ProjectPage({ params }: { params: Promise<RouteParams> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();
  const neighbors = neighboringProjects(await getProjects(), project.slug);

  const figures: [string, string][] = [
    ["Programme", project.programme],
    ["Surface", formatSurface(project.surface)],
    ["Budget", project.budgetRange],
    ["Année", String(project.year)],
    ["Lieu", `${project.location}, ${project.department}`],
    ["Mission", project.mission],
    ["Matériaux", project.materials],
    ["Énergie", project.energy],
    ["Photos", project.photosCredit],
  ];

  const gallery: GalleryItem[] = [
    ...project.gallery.map((scene, index) => ({
      kind: "scene" as const,
      scene,
      uid: `${project.slug}-g${index}`,
      label: `Vue ${index + 1}`,
    })),
    { kind: "plan" as const, plan: project.plan, label: "Plan" },
  ];

  const creativeWork = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.excerpt,
    dateCreated: String(project.year),
    contentLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: project.location,
        addressRegion: project.department,
        addressCountry: "FR",
      },
    },
    creator: { "@type": "Organization", name: site.legalName, url: siteUrl() },
    url: `${siteUrl()}/projets/${project.slug}`,
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-[1360px] pb-24">
      <JsonLd data={creativeWork} />
      <ProjectHeader project={project} previous={neighbors.previous} next={neighbors.next} />
      <main id="contenu">
        <SceneFrame
          scene={project.hero}
          uid={`${project.slug}-hero`}
          label={`Représentation de ${project.title} à ${project.location}`}
          className="mx-5 h-[240px] md:mx-14 md:h-[520px]"
        />
        <div className="grid gap-10 px-5 py-12 md:grid-cols-[4fr_5fr_3fr] md:gap-14 md:px-14 md:py-14">
          <div>
            <h1 className="font-serif text-[40px] leading-[1.05] font-light md:text-[56px]">{project.title}</h1>
            <p className="mt-5 text-muted">
              {project.location} · {project.year} · {formatSurface(project.surface)}
            </p>
          </div>
          <div>
            {project.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mb-4 text-base leading-[1.7] text-body">
                {paragraph}
              </p>
            ))}
            <FloorPlan id={project.plan} label={`Plan de ${project.title}`} />
          </div>
          <dl className="grid grid-cols-[auto_1fr] content-start gap-x-5 gap-y-3 text-[13px]">
            {figures.map(([term, detail]) => (
              <div key={term} className="contents">
                <dt className="pt-0.5 text-[11px] uppercase tracking-[0.12em] text-muted">{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
        <section className="border-t border-line px-5 py-12 md:px-14" aria-labelledby="galerie">
          <h2 id="galerie" className="mb-6 font-serif text-3xl font-light">
            Images et plan
          </h2>
          <Gallery items={gallery} />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
