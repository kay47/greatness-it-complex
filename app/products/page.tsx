import { Catalogue } from "@/components/products/catalogue";
import { PageHeader } from "@/components/ui/page-header";
import { getCategories } from "@/lib/categories";
import { getListings } from "@/lib/content";
import { getProducts, summarise } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  const page = getListings().products;
  return pageMetadata({ title: page.title, description: page.seoDescription, path: "/products" });
}

export default function ProductsPage() {
  const page = getListings().products;
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} crumbs={[{ label: page.title }]} />
      <Catalogue
        products={summarise(getProducts())}
        categories={getCategories().map((c) => ({ value: c.slug, label: c.name }))}
      />
    </>
  );
}
