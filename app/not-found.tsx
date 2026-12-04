import Link from "next/link";
import { SiteFrame } from "@/components/site-frame";

export default function NotFound() {
  return (
    <SiteFrame>
      <section className="px-5 py-16 md:px-14">
        <h1 className="font-serif text-5xl font-light">Page introuvable</h1>
        <p className="mt-4 max-w-md text-base leading-7 text-muted">Cette adresse ne correspond à aucune page de l’atelier.</p>
        <Link href="/" className="mt-8 inline-flex min-h-11 items-center bg-ink px-5 text-[13px] text-bg">
          Retour à l’accueil
        </Link>
      </section>
    </SiteFrame>
  );
}
