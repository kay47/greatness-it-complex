import { notFound } from "next/navigation";
import { ProductCard } from "@/components/products/product-card";
import { ProductDetail } from "@/components/products/product-detail";
import { JsonLd } from "@/components/ui/json-ld";
import { Breadcrumbs } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCategories } from "@/lib/categories";
import { renderMarkdown } from "@/lib/markdown";
import { getProducts, getRelatedProducts, productWhatsappLink, summarise } from "@/lib/products";
import { pageMetadata, productJsonLd } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => getProducts().map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => {
  const { slug } = await params;
  return getProducts().find((p) => p.slug === slug);
};

export async function generateMetadata(props: Props) {
  const p = await find(props);
  if (!p) return {};
  return pageMetadata({
    title: p.seoTitle || p.name,
    description: p.seoDescription || p.shortDescription,
    path: `/products/${p.slug}`,
    image: p.image,
  });
}

export default async function ProductPage(props: Props) {
  const product = await find(props);
  if (!product) notFound();
  const category = getCategories().find((c) => c.slug === product.category)!;
  const related = summarise(getRelatedProducts(product));

  return (
    <>
      <div className="shell">
        <ProductDetail
          product={product}
          descriptionHtml={renderMarkdown(product.description)}
          whatsapp={productWhatsappLink(product)}
          breadcrumbs={
            <Breadcrumbs
              items={[
                { label: category.name, href: `/categories/${category.slug}` },
                { label: product.name },
              ]}
            />
          }
        />
      </div>
      {related.length > 0 && (
        <section className="shell pb-6 pt-12">
          <SectionHeading heading="You may also like" linkLabel="View all products" href="/products" />
          <ul className="grid grid-cols-2 gap-x-2 gap-y-4 sm:gap-x-3 md:grid-cols-4">
            {related.map((p) => (
              <li key={p.slug} data-reveal="">
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <JsonLd data={productJsonLd(product, category.name)} />
    </>
  );
}
