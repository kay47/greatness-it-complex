import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { getTextPages } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { pageMetadata } from "@/lib/seo";

// Text pages added in the CMS, such as the privacy policy.
export const dynamicParams = false;
export const generateStaticParams = () => getTextPages().map(({ slug }) => ({ page: slug }));

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props) {
  const { page: slug } = await params;
  const page = getTextPages().find((p) => p.slug === slug);
  if (!page) return {};
  return pageMetadata({ title: page.title, description: page.seoDescription, path: `/${slug}` });
}

export default async function TextPage({ params }: Props) {
  const { page: slug } = await params;
  const page = getTextPages().find((p) => p.slug === slug);
  if (!page) notFound();
  return (
    <>
      <PageHeader title={page.title} crumbs={[{ label: page.title }]} />
      <div className="shell pb-16">
        <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(page.body) }} />
      </div>
    </>
  );
}
