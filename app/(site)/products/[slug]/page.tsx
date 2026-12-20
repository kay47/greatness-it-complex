import { notFound } from "next/navigation";
import { Gallery } from "@/components/products/gallery";
import { ProductCard } from "@/components/products/product-card";
import { Button, WhatsappButton } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { Breadcrumbs } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCategories } from "@/lib/categories";
import { getNavigation } from "@/lib/content";
import { formatPrice } from "@/lib/format";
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

const availability = {
  ask: "Ask us whether this is in stock today.",
  "in-stock": "In stock",
  "out-of-stock": "Out of stock",
  "pre-order": "Available to pre-order",
};

export default async function ProductPage(props: Props) {
  const product = await find(props);
  if (!product) notFound();
  const category = getCategories().find((c) => c.slug === product.category)!;
  const related = summarise(getRelatedProducts(product));

  return (
    <>
      <div className="shell pt-6 sm:pt-8">
        <Breadcrumbs
          items={[
            { label: "Products", href: "/products" },
            { label: category.name, href: `/categories/${category.slug}` },
            { label: product.name },
          ]}
        />
        <div className="grid gap-x-14 gap-y-8 py-7 lg:grid-cols-[1.1fr_1fr] lg:py-10">
          <Gallery images={[product.image, ...product.gallery]} alt={product.imageAlt} label={product.label} />
          <div className="lg:py-4">
            <h1 className="h-page">{product.name}</h1>
            <p className="mt-3 text-lg text-muted">{product.shortDescription}</p>
            <p className="mt-6 font-display text-2xl font-bold">
              {product.price !== null ? formatPrice(product.price) : "Price on request"}
            </p>
            <p className="mt-1 text-muted">{availability[product.availability] ?? availability.ask}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={`/quote?product=${product.slug}`}>{getNavigation().quoteLabel}</Button>
              <WhatsappButton href={productWhatsappLink(product)}>Ask on WhatsApp</WhatsappButton>
            </div>
            <div
              className="prose mt-9 border-t border-line pt-7"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(product.description) }}
            />
            {product.specifications.length > 0 && (
              <section className="mt-9">
                <h2 className="text-xl font-bold">Specifications</h2>
                <dl className="mt-3 divide-y divide-line border-y border-line">
                  {product.specifications.map((s, i) => (
                    <div key={i} className="grid grid-cols-[2fr_3fr] gap-4 py-3">
                      <dt className="text-muted">{s.name}</dt>
                      <dd className="font-medium">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {product.packaging.length > 0 && (
              <section className="mt-9">
                <h2 className="text-xl font-bold">Available packaging</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {product.packaging.map((item) => (
                    <li key={item} className="rounded-field bg-tile px-4 py-2">
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="shell py-10 sm:py-14">
          <SectionHeading heading="Related products" linkLabel="View all products" href="/products" />
          <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
            {related.map((p) => (
              <li key={p.slug}>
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
