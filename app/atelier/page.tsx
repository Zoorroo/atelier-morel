import type { Metadata } from "next";
import { SiteFrame } from "@/components/site-frame";
import { getStudio } from "@/lib/content";

export const metadata: Metadata = {
  title: "Atelier",
  description: "Camille Morel, Inès Vallot et Marc Chenal, architectes à Annecy.",
  alternates: { canonical: "/atelier" },
};

export default async function StudioPage() {
  const studio = await getStudio();
  return (
    <SiteFrame>
      <article className="px-5 pt-6 pb-16 md:px-14 md:pt-10">
        <p className="text-xs uppercase tracking-[0.14em] text-muted">Depuis {studio.founded}</p>
        <h1 className="mt-4 max-w-3xl font-serif text-[44px] font-light leading-[1.05] md:text-[64px]">{studio.title}</h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-muted">{studio.lead}</p>
        <div className="mt-12 max-w-2xl space-y-6 text-base leading-7 text-body">
          {studio.manifesto.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="mt-8 max-w-2xl text-base leading-7 text-body">{studio.zone}</p>

        <h2 className="mt-16 font-serif text-4xl font-light">Les associés</h2>
        <ul className="mt-8 grid gap-10 md:grid-cols-3">
          {studio.team.map((member) => (
            <li key={member.name}>
              <p
                aria-hidden="true"
                className="flex h-16 w-16 items-center justify-center border border-line font-serif text-xl"
              >
                {member.initial}
              </p>
              <h3 className="mt-4 font-serif text-2xl font-normal">{member.name}</h3>
              <p className="mt-1 text-[13px] uppercase tracking-[0.08em] text-muted">{member.role}</p>
              <p className="mt-3 text-sm leading-6 text-body">{member.bio}</p>
            </li>
          ))}
        </ul>

        <h2 className="mt-16 font-serif text-4xl font-light">Ce que nous ne prenons pas</h2>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          {studio.refusals.map((item) => (
            <li key={item.title}>
              <h3 className="text-xs uppercase tracking-[0.14em] text-accent-text">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-body">{item.text}</p>
            </li>
          ))}
        </ul>

        <h2 className="mt-16 font-serif text-4xl font-light">Adresse</h2>
        <address className="mt-4 text-base not-italic leading-7">
          {studio.address.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
          <a className="mt-2 inline-flex min-h-11 items-center text-accent-text" href={`mailto:${studio.email}`}>
            {studio.email}
          </a>
        </address>
      </article>
    </SiteFrame>
  );
}
