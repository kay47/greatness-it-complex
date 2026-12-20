import { CategoryCard } from "@/components/categories/category-card";
import { PageHeader } from "@/components/ui/page-header";
import { getCategoriesWithCounts } from "@/lib/categories";
import { getListings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  const page = getListings().categories;
  return pageMetadata({ title: page.title, description: page.seoDescription, path: "/categories" });
}

export default function CategoriesPage() {
  const page = getListings().categories;
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} crumbs={[{ label: "Categories" }]} />
      <ul className="shell grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {getCategoriesWithCounts().map((c) => (
          <li key={c.slug}>
            <CategoryCard category={c} />
          </li>
        ))}
      </ul>
    </>
  );
}
