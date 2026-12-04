import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { ProjectCard } from "@/components/project-card";
import { SceneFrame } from "@/components/scene-frame";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { featuredProjects, getProjects } from "@/lib/content";
import { homeHero } from "@/lib/scene";
import { site, siteUrl } from "@/lib/site";

export default async function HomePage() {
  const projects = await getProjects();
  const featured = featuredProjects(projects);

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.legalName,
    url: siteUrl(),
    description: site.description,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address[0],
      postalCode: "74000",
      addressLocality: "Annecy",
      addressCountry: "FR",
    },
    areaServed: ["Haute-Savoie", "Savoie"],
    foundingDate: String(site.founded),
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-[1360px] pb-24">
      <JsonLd data={organization} />
      <SiteHeader />
      <main id="contenu">
        <section className="grid items-end gap-6 px-5 pt-4 pb-12 md:grid-cols-[5fr_7fr] md:gap-12 md:px-14 md:pt-10 md:pb-16">
          <div className="order-2 md:order-1">
            <p className="flex flex-wrap gap-x-7 gap-y-2 text-[11px] uppercase tracking-[0.14em] text-muted md:text-xs">
              <span>Maisons</span>
              <span>Rénovations</span>
              <span>Haute-Savoie</span>
            </p>
            <h1 className="mt-7 font-serif text-[44px] leading-[1.02] font-light tracking-[-0.02em] md:text-[76px]">
              Des maisons qui tiennent au paysage.
            </h1>
            <p className="mt-5 max-w-[440px] text-base leading-relaxed text-muted md:mt-7 md:text-lg md:leading-[1.6]">
              Atelier de trois architectes. Nous dessinons des maisons sobres, en bois et en pierre, pensées pour la pente, la neige et la lumière du lac.
            </p>
            <Link href="/projets" className="mt-6 inline-flex min-h-11 items-center bg-ink px-5 text-[13px] text-bg md:mt-9">
              Voir les projets →
            </Link>
          </div>
          <SceneFrame
            scene={homeHero}
            uid="home-hero"
            label="Maison basse en mélèze devant les montagnes, au bord d’un lac"
            className="order-1 h-[300px] md:order-2 md:h-[560px]"
          />
        </section>

        <section className="border-t border-line px-5 py-12 md:px-14 md:py-18">
          <div className="mb-9 flex items-baseline justify-between gap-6">
            <h2 className="font-serif text-[32px] font-light md:text-[44px]">Projets récents</h2>
            <Link href="/projets" className="text-sm text-accent-text">
              Tous les projets ({projects.length}) →
            </Link>
          </div>
          <div className="grid gap-7 md:grid-cols-3">
            {featured.map((project, index) => (
              <ProjectCard key={project.slug} project={project} delay={index * 80} />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
