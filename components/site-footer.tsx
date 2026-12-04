import Link from "next/link";
import { site } from "@/lib/site";

const links = [
  { href: "/projets", label: "Projets" },
  { href: "/atelier", label: "Atelier" },
  { href: "/demarche", label: "Démarche" },
  { href: "/journal", label: "Journal" },
  { href: "/contact", label: "Votre projet" },
  { href: "/mentions", label: "Mentions" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line px-5 py-10 md:px-14">
      <div className="grid gap-8 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl">Morel</p>
          <address className="mt-3 text-sm not-italic leading-6 text-muted">
            {site.address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        </div>
        <nav aria-label="Pied de page" className="flex flex-col items-start text-sm">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center hover:text-accent-text">
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="max-w-sm text-sm leading-6 text-muted">
          Projet de démonstration. L’atelier, les personnes et les réalisations sont fictifs. Aucun résultat réel n’est revendiqué.
        </p>
      </div>
    </footer>
  );
}
