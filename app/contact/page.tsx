import type { Metadata } from "next";
import { ProjectForm } from "@/components/project-form";
import { SiteFrame } from "@/components/site-frame";

export const metadata: Metadata = {
  title: "Parler de votre projet",
  description:
    "Décrivez le type de projet, le budget de travaux, le calendrier, le lieu et le terrain. L’atelier répond aux demandes qui entrent dans son champ.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  const { erreur } = await searchParams;
  return (
    <SiteFrame>
      <section className="px-5 pt-6 pb-16 md:px-14 md:pt-10">
        <h1 className="max-w-3xl font-serif text-[44px] font-light leading-[1.05] md:text-[64px]">Parler de votre projet</h1>
        <p className="mt-6 max-w-xl text-base leading-7 text-body">
          Six questions, pour ne pas ouvrir une étude qui ne pourra pas aboutir. Le type, le budget de travaux, le calendrier, le lieu et le terrain suffisent à dire si la demande entre dans le champ de l’atelier.
        </p>
        <p className="mt-4 max-w-xl text-sm leading-6 text-muted">
          Démonstration : aucun message n’est transmis à un vrai atelier. La demande reste sur cette instance, et l’email est seulement journalisé tant qu’aucune clé Resend n’est configurée.
        </p>
        <div className="mt-12">
          <ProjectForm initialError={erreur === "1"} />
        </div>
      </section>
    </SiteFrame>
  );
}
