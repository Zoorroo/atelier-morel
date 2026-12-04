import Link from "next/link";
import { SceneFrame } from "@/components/scene-frame";
import type { Project } from "@/lib/content/schema";

export function ProjectCard({ project, delay = 0 }: { project: Project; delay?: number }) {
  const scene = project.card ?? project.hero;
  return (
    <article
      className="rise"
      style={delay > 0 ? { animationDelay: `${delay}ms` } : undefined}
    >
      <Link href={`/projets/${project.slug}`} className="group block focus-visible:outline-offset-8">
        <SceneFrame scene={scene} uid={`${project.slug}-card`} className="h-[220px] md:h-[300px]" />
        <h2 className="mt-4 font-serif text-2xl font-normal group-hover:text-accent-text">{project.title}</h2>
        <p className="mt-1.5 text-[13px] uppercase tracking-[0.04em] text-muted">
          {project.kindLabel} · {project.location} · {project.year}
        </p>
      </Link>
    </article>
  );
}
