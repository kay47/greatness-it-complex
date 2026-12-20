import { ArticleCard } from "@/components/news/article-card";
import { PageHeader } from "@/components/ui/page-header";
import { getArticles, getListings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  const page = getListings().news;
  return pageMetadata({ title: page.title, description: page.seoDescription, path: "/news" });
}

export default function NewsPage() {
  const page = getListings().news;
  const articles = getArticles();
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} crumbs={[{ label: "News" }]} />
      {articles.length > 0 ? (
        <ul className="shell grid gap-x-5 gap-y-12 pb-20 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <li key={a.slug}>
              <ArticleCard article={a} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="shell pb-20 text-lg">No articles have been published yet.</p>
      )}
    </>
  );
}
