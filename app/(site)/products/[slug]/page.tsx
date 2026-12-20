import { notFound } from "next/navigation";
import { AddToCart } from "@/components/cart/add-to-cart";
import { Gallery } from "@/components/products/gallery";
import { ProductCard, productGrid } from "@/components/products/product-card";
import { WhatsappButton } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { Breadcrumbs } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCategories } from "@/lib/categories";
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
  const related = summarise(getRelatedProducts(product, 5));

  return (
    <>
      <div className="shell pt-4">
        <Breadcrumbs
          items={[
            { label: "Products", href: "/products" },
            { label: category.name, href: `/categories/${category.slug}` },
            { label: product.name },
          ]}
        />
        <div className="grid gap-x-12 gap-y-6 py-4 md:grid-cols-[minmax(0,440px)_1fr] lg:py-5">
          <Gallery images={[product.image, ...product.gallery]} alt={product.imageAlt} label={product.label} />
          <div>
            <h1 className="h-page">{product.name}</h1>
            <p className="mt-1.5 text-muted">{product.shortDescription}</p>
            <p className="mt-4 font-display text-xl font-bold">
              {product.price !== null ? formatPrice(product.price) : "Price on request"}
            </p>
            <p className="mt-1 text-muted">{availability[product.availability] ?? availability.ask}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <AddToCart product={product} withQuantity />
              <WhatsappButton href={productWhatsappLink(product)} variant="outline">
                Ask a question
              </WhatsappButton>
            </div>
            <div
              className="prose mt-6 border-t border-line pt-5"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(product.description) }}
            />
            {product.specifications.length > 0 && (
              <section className="mt-6">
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
              <section className="mt-6">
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
        <section className="shell py-8">
          <SectionHeading heading="Related products" linkLabel="View all products" href="/products" />
          <ul className={productGrid}>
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
