import type { Metadata } from "next";
import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { SiteFrame } from "@/components/site-frame";
import { getProjects, isCategory, projectsByYear } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projets",
  description: "Maisons, réhabilitations et équipements dessinés par l’atelier Morel en Haute-Savoie.",
  alternates: { canonical: "/projets" },
};

const filters = [
  { href: "/projets", label: "Tous", value: undefined },
  { href: "/projets?type=logement", label: "Logement", value: "logement" },
  { href: "/projets?type=equipement", label: "Équipement", value: "equipement" },
  { href: "/projets?type=rehabilitation", label: "Réhabilitation", value: "rehabilitation" },
] as const;

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const active = isCategory(type) ? type : undefined;
  const projects = projectsByYear(await getProjects()).filter((project) => !active || project.category === active);

  return (
    <SiteFrame>
      <section className="px-5 pt-6 pb-16 md:px-14 md:pt-10">
        <h1 className="font-serif text-[44px] font-light leading-none md:text-[64px]">Projets</h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-muted">
          Huit études publiées. Le filtre suit le type de programme : logement, équipement, réhabilitation.
        </p>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {filters.map((filter) => {
            const selected = filter.value === active;
            return (
              <li key={filter.label}>
                <Link
                  href={filter.href}
                  aria-current={selected ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center ${selected ? "text-ink underline decoration-accent underline-offset-8" : "text-muted"}`}
                >
                  {filter.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 text-[13px] uppercase tracking-[0.12em] text-muted">
          {projects.length} projet{projects.length > 1 ? "s" : ""}
        </p>
        <div className="mt-6 grid gap-7 md:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>
    </SiteFrame>
  );
}
