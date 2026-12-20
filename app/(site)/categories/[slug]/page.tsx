import { notFound } from "next/navigation";
import { CategoryCard, categoryGrid } from "@/components/categories/category-card";
import { Catalogue } from "@/components/products/catalogue";
import { WhatsappButton } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/page-header";
import { Picture } from "@/components/ui/picture";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCategories, getCategoriesWithCounts } from "@/lib/categories";
import { getContact, getGeneral } from "@/lib/content";
import { getProducts, summarise } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";
import { messages, whatsappLink } from "@/lib/whatsapp";

export const dynamicParams = false;
export const generateStaticParams = () => getCategories().map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const c = getCategories().find((x) => x.slug === slug);
  if (!c) return {};
  return pageMetadata({ title: c.name, description: c.description, path: `/categories/${c.slug}`, image: c.image });
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const all = getCategoriesWithCounts();
  const category = all.find((c) => c.slug === slug);
  if (!category) notFound();
  const related = all.filter((c) => c.slug !== slug).slice(0, 3);
  const whatsapp = whatsappLink(getContact().whatsapp, messages.category(getGeneral().businessName, category.name));

  return (
    <>
      <header className="shell pt-4">
        <Breadcrumbs items={[{ label: "Categories", href: "/categories" }, { label: category.name }]} />
        <div className="mb-5 mt-2 grid grid-cols-[1fr_38%] overflow-hidden rounded-tile bg-tile">
          <div className="flex flex-col items-start justify-center p-5 sm:px-8 sm:py-6">
            <h1 className="h-page">{category.name}</h1>
            <p className="mb-4 mt-1.5 max-w-lg text-muted">{category.description}</p>
            <WhatsappButton href={whatsapp}>Ask what is available</WhatsappButton>
          </div>
          <div className="relative my-3 mr-3 min-h-[130px] sm:my-4 sm:mr-8">
            <Picture src={category.image} alt={category.imageAlt} sizes="(min-width: 768px) 420px, 40vw" eager className="object-contain object-right" />
          </div>
        </div>
      </header>
      <Catalogue products={summarise(getProducts().filter((p) => p.category === slug))} />
      {related.length > 0 && (
        <section className="shell pb-14">
          <SectionHeading heading="Other categories" />
          <ul className={categoryGrid}>
            {related.map((c) => (
              <li key={c.slug} data-reveal="">
                <CategoryCard category={c} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
