import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Prose } from "@/components/prose";
import { SiteFrame } from "@/components/site-frame";
import { getJournalPost, getJournalPosts } from "@/lib/content";
import { formatLongDate } from "@/lib/format";

type RouteParams = { slug: string };

export async function generateStaticParams(): Promise<RouteParams[]> {
  const posts = await getJournalPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<RouteParams> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getJournalPost(slug);
  if (!post) return { title: "Journal" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/journal/${post.slug}` },
  };
}

export default async function JournalArticlePage({ params }: { params: Promise<RouteParams> }) {
  const { slug } = await params;
  const post = await getJournalPost(slug);
  if (!post) notFound();

  return (
    <SiteFrame>
      <article className="px-5 pt-6 pb-16 md:px-14 md:pt-10">
        <p className="text-[13px] text-muted">
          <Link href="/journal" className="underline-offset-4 hover:underline">
            Journal
          </Link>
          <span aria-hidden="true"> / </span>
          <time dateTime={post.date}>{formatLongDate(post.date)}</time>
        </p>
        <h1 className="mt-4 max-w-3xl font-serif text-[40px] font-light leading-[1.05] md:text-[56px]">{post.title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">{post.excerpt}</p>
        <div className="mt-10">
          <Prose source={post.body} />
        </div>
      </article>
    </SiteFrame>
  );
}
