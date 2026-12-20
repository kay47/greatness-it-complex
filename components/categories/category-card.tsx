import Link from "next/link";
import { Picture } from "@/components/ui/picture";
import type { CategoryWithCount } from "@/lib/categories";

export const categoryGrid = "grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3";

export function CategoryCard({ category }: { category: CategoryWithCount }) {
  return (
    <Link href={`/categories/${category.slug}`} className="card-lift group block h-full rounded-tile bg-white p-1.5 pb-3">
      <span className="relative block aspect-[3/2] overflow-hidden rounded-tile bg-linear-to-b from-tile to-[#d5dcec]">
        <span className="absolute inset-x-4 inset-y-3 sm:inset-x-6 sm:inset-y-4">
          <Picture src={category.image} alt="" sizes="(min-width: 640px) 360px, 50vw" className="object-contain" />
        </span>
      </span>
      <span className="block px-1 pt-2.5">
        <span className="block font-semibold leading-snug group-hover:text-blue">{category.name}</span>
        <span className="block text-sm text-muted">
          {category.count} {category.count === 1 ? "product" : "products"}
        </span>
      </span>
    </Link>
  );
}
