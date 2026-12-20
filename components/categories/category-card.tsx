import Link from "next/link";
import { Picture } from "@/components/ui/picture";
import type { CategoryWithCount } from "@/lib/categories";

export function CategoryCard({ category }: { category: CategoryWithCount }) {
  return (
    <Link href={`/categories/${category.slug}`} className="group block h-full overflow-hidden rounded-tile bg-tile">
      <span className="relative block aspect-[4/3] overflow-hidden">
        <Picture
          src={category.image}
          alt={category.imageAlt}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
      </span>
      <span className="block p-5 sm:p-6">
        <span className="flex items-baseline justify-between gap-4">
          <span className="font-display text-xl font-bold tracking-tight group-hover:text-blue">{category.name}</span>
          <span className="shrink-0 text-sm text-muted">
            {category.count} {category.count === 1 ? "product" : "products"}
          </span>
        </span>
        <span className="mt-1.5 block text-muted">{category.shortDescription}</span>
        <span className="mt-4 inline-block font-semibold text-blue underline-offset-4 group-hover:underline">
          View category
        </span>
      </span>
    </Link>
  );
}
