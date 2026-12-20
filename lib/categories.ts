import { image, readCollection } from "./content";
import { getProducts } from "./products";
import type { Category } from "./types";

export const getCategories = (): Category[] =>
  readCollection<Category>("categories", ".json", {
    name: "",
    slug: "",
    shortDescription: "",
    description: "",
    image: "",
    imageAlt: "",
    order: 99,
    visible: false,
  })
    .filter((c) => c.name)
    .map((c) => ({ ...c, image: image(c.image) }))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

export type CategoryWithCount = Category & { count: number };

export function getCategoriesWithCounts(): CategoryWithCount[] {
  const products = getProducts();
  return getCategories().map((c) => ({ ...c, count: products.filter((p) => p.category === c.slug).length }));
}
