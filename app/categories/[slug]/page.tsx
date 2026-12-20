import { notFound } from "next/navigation";
import { CategoryCard } from "@/components/categories/category-card";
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
      <header className="shell pt-6 sm:pt-8">
        <Breadcrumbs items={[{ label: "Categories", href: "/categories" }, { label: category.name }]} />
        <div className="mb-10 mt-6 grid overflow-hidden rounded-tile bg-tile md:grid-cols-2 sm:mb-12">
          <div className="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-14">
            <h1 className="h-page">{category.name}</h1>
            <p className="mb-7 mt-4 max-w-md text-lg text-muted">{category.description}</p>
            <WhatsappButton href={whatsapp}>Ask what is available</WhatsappButton>
          </div>
          <div className="relative order-first aspect-[4/3] md:order-none md:aspect-auto md:min-h-[400px]">
            <Picture src={category.image} alt={category.imageAlt} sizes="(min-width: 768px) 50vw, 100vw" eager />
          </div>
        </div>
      </header>
      <Catalogue products={summarise(getProducts().filter((p) => p.category === slug))} />
      {related.length > 0 && (
        <section className="shell pb-14">
          <SectionHeading heading="Other categories" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {related.map((c) => (
              <li key={c.slug}>
                <CategoryCard category={c} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
