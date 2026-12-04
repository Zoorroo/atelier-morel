import type { Metadata } from "next";
import Link from "next/link";
import { SiteFrame } from "@/components/site-frame";
import { getApproach } from "@/lib/content";

export const metadata: Metadata = {
  title: "Démarche",
  description: "Quatre temps : la rencontre, l’esquisse, le projet, le chantier.",
  alternates: { canonical: "/demarche" },
};

export default async function ApproachPage() {
  const approach = await getApproach();
  return (
    <SiteFrame>
      <article className="px-5 pt-6 pb-16 md:px-14 md:pt-10">
        <h1 className="font-serif text-[44px] font-light leading-none md:text-[64px]">{approach.title}</h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-muted">{approach.lead}</p>
        <ol className="mt-14 divide-y divide-line border-y border-line">
          {approach.steps.map((step) => (
            <li key={step.number} className="grid gap-4 py-10 md:grid-cols-[8rem_1fr_12rem] md:gap-10">
              <p className="font-serif text-4xl font-light text-accent">{step.number}</p>
              <div>
                <h2 className="font-serif text-3xl font-light">{step.title}</h2>
                <p className="mt-4 max-w-xl text-base leading-7 text-body">{step.text}</p>
              </div>
              <p className="text-[13px] uppercase tracking-[0.12em] text-muted md:pt-3">{step.duration}</p>
            </li>
          ))}
        </ol>
        <p className="mt-12">
          <Link href="/contact" className="inline-flex min-h-11 items-center bg-ink px-5 text-[13px] text-bg">
            Parler de votre projet
          </Link>
        </p>
      </article>
    </SiteFrame>
  );
}
