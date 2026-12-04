import Link from "next/link";
import type { Project } from "@/lib/content/schema";

export function ProjectHeader({
  project,
  previous,
  next,
}: {
  project: Project;
  previous: Project;
  next: Project;
}) {
  return (
    <header className="grid items-center gap-3 px-5 py-5 md:grid-cols-3 md:px-14 md:py-7">
      <Link href="/" className="font-serif text-2xl leading-none">
        Morel
      </Link>
      <p className="text-[13px] text-muted md:text-center">
        <Link href="/projets" className="underline-offset-4 hover:underline">
          Projets
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{project.title}</span>
      </p>
      <p className="flex flex-wrap gap-x-2 text-[13px] text-muted md:justify-end">
        <Link href={`/projets/${previous.slug}`} className="inline-flex min-h-11 items-center hover:text-ink">
          ← Projet précédent
        </Link>
        <span aria-hidden="true" className="hidden md:inline">
          ·
        </span>
        <Link href={`/projets/${next.slug}`} className="inline-flex min-h-11 items-center hover:text-ink">
          Projet suivant →
        </Link>
      </p>
    </header>
  );
}
