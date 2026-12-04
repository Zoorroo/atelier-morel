import Link from "next/link";

const links = [
  { href: "/projets", label: "Projets" },
  { href: "/atelier", label: "Atelier" },
  { href: "/demarche", label: "Démarche" },
  { href: "/journal", label: "Journal" },
];

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between gap-6 px-5 py-5 md:px-14 md:py-7">
      <Link href="/" className="font-serif text-2xl leading-none tracking-[0.02em]">
        Morel
        <small className="mt-1 hidden font-sans text-[10px] font-medium uppercase tracking-[0.24em] text-muted md:block">
          Atelier d’architecture · Annecy
        </small>
      </Link>
      <nav aria-label="Navigation principale" className="hidden items-center gap-9 text-sm md:flex">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center">
            {link.label}
          </Link>
        ))}
      </nav>
      <Link
        href="/contact"
        className="inline-flex min-h-11 items-center bg-ink px-3.5 py-2.5 text-xs text-bg md:px-5 md:text-[13px]"
      >
        Votre projet
      </Link>
    </header>
  );
}
