import type { Metadata } from "next";
import Link from "next/link";
import { SiteFrame } from "@/components/site-frame";

export const metadata: Metadata = {
  title: "Message reçu",
  robots: { index: false, follow: false },
};

export default async function ThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ qualifie?: string }>;
}) {
  const { qualifie } = await searchParams;
  const qualified = qualifie === "1";
  return (
    <SiteFrame>
      <section className="px-5 pt-10 pb-16 md:px-14">
        <h1 className="font-serif text-5xl font-light">Merci.</h1>
        <p className="mt-6 max-w-xl text-base leading-7 text-body" role="status">
          {qualified
            ? "Votre demande entre dans le champ de l’atelier. Nous lisons chaque message et répondons sous quelques jours."
            : "Votre demande s’éloigne du champ actuel de l’atelier. Nous ne pourrons pas y donner suite."}
        </p>
        <Link href="/" className="mt-8 inline-flex min-h-11 items-center text-sm text-accent-text">
          Retour à l’accueil
        </Link>
      </section>
    </SiteFrame>
  );
}
