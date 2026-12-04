import type { Metadata } from "next";
import { SiteFrame } from "@/components/site-frame";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mentions",
  description: "Mentions du site de démonstration Atelier Morel.",
  alternates: { canonical: "/mentions" },
};

export default function MentionsPage() {
  return (
    <SiteFrame>
      <article className="px-5 pt-6 pb-16 md:px-14 md:pt-10">
        <h1 className="font-serif text-5xl font-light">Mentions</h1>
        <div className="mt-8 max-w-2xl space-y-5 text-base leading-7 text-body">
          <p>
            {site.legalName} est un client fictif. Le site est un projet de démonstration : les associés, les projets, les budgets et l’adresse électronique ne correspondent à aucune personne ni à aucune société réelle.
          </p>
          <p>
            Éditeur de la démonstration : Wayno. Contact affiché : {site.email}. Adresse fictive : {site.address.join(", ")}.
          </p>
          <p>
            Les vues de bâtiments et les plans sont des dessins générés pour le site. Ils ne documentent pas un chantier. Hébergement prévu : Vercel.
          </p>
          <p>
            Les demandes envoyées par le formulaire servent à montrer la qualification. En mode démonstration elles sont stockées localement et ne déclenchent pas d’email, sauf si Resend est configuré.
          </p>
        </div>
      </article>
    </SiteFrame>
  );
}
