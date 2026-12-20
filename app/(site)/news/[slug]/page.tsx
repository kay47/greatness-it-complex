import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ArticleCard } from "@/components/news/article-card";
import { buttonClass } from "@/components/ui/button";
import { WhatsappIcon } from "@/components/ui/icons";
import { JsonLd } from "@/components/ui/json-ld";
import { Picture } from "@/components/ui/picture";
import { SectionHeading } from "@/components/ui/section-heading";
import { getArticles } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { articleJsonLd, pageMetadata, siteUrl } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => getArticles().map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const a = getArticles().find((x) => x.slug === slug);
  if (!a) return {};
  return pageMetadata({
    title: a.seoTitle || a.title,
    description: a.seoDescription || a.summary,
    path: `/news/${a.slug}`,
    image: a.image,
    article: a,
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const articles = getArticles();
  const article = articles.find((a) => a.slug === slug);
  if (!article) notFound();
  const others = articles.filter((a) => a.slug !== slug);
  const related = [
    ...others.filter((a) => a.category === article.category),
    ...others.filter((a) => a.category !== article.category),
  ].slice(0, 3);
  const share = `https://wa.me/?text=${encodeURIComponent(`${article.title}\n${siteUrl()}/news/${slug}`)}`;

  return (
    <>
      <article className="mx-auto max-w-[860px] px-4 pb-12 pt-6 sm:px-8 sm:pt-8">
        <Link href="/news" className="inline-flex min-h-11 items-center gap-2 font-semibold text-blue hover:underline">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to news
        </Link>
        <h1 className="mt-5 text-[clamp(1.9rem,1.3rem+2.6vw,3.1rem)] font-bold">{article.title}</h1>
        <p className="mt-4 flex flex-wrap gap-x-6 text-muted">
          <time dateTime={article.date}>{formatDate(article.date)}</time>
          {article.author && <span>By {article.author}</span>}
          {article.category && <span>{article.category}</span>}
        </p>
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-tile bg-tile">
          <Picture src={article.image} alt={article.imageAlt} sizes="(min-width: 860px) 800px, 100vw" eager />
        </div>
        <div className="prose mt-9 text-[1.125rem]" dangerouslySetInnerHTML={{ __html: renderMarkdown(article.body) }} />
        <a href={share} target="_blank" rel="noopener noreferrer" className={buttonClass("whatsapp", "mt-10")}>
          <WhatsappIcon /> Share on WhatsApp
        </a>
      </article>
      {related.length > 0 && (
        <section className="shell border-t border-line py-12 sm:py-16">
          <SectionHeading heading="More to read" linkLabel="All articles" href="/news" />
          <ul className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((a) => (
              <li key={a.slug}>
                <ArticleCard article={a} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <JsonLd data={articleJsonLd(article)} />
    </>
  );
}
