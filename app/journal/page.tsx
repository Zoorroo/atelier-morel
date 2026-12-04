import type { Metadata } from "next";
import Link from "next/link";
import { SiteFrame } from "@/components/site-frame";
import { getJournalPosts } from "@/lib/content";
import { formatLongDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes de l’atelier Morel sur le paysage, les plans et le budget de travaux.",
  alternates: { canonical: "/journal" },
};

export default async function JournalPage() {
  const posts = await getJournalPosts();
  return (
    <SiteFrame>
      <section className="px-5 pt-6 pb-16 md:px-14 md:pt-10">
        <h1 className="font-serif text-[44px] font-light leading-none md:text-[64px]">Journal</h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
          Quelques notes. Pas un magazine : ce que l’atelier répète aux maîtres d’ouvrage avant de dessiner.
        </p>
        <ul className="mt-12 divide-y divide-line border-y border-line">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={`/journal/${post.slug}`} className="block py-8">
                <time dateTime={post.date} className="text-[13px] uppercase tracking-[0.12em] text-muted">
                  {formatLongDate(post.date)}
                </time>
                <h2 className="mt-3 font-serif text-3xl font-light md:text-4xl">{post.title}</h2>
                <p className="mt-3 max-w-2xl text-base leading-7 text-body">{post.excerpt}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </SiteFrame>
  );
}
