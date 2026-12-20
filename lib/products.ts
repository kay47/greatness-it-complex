import { getCategories } from "./categories";
import { getContact, getFeaturedSlugs, getGeneral, image, optionalImage, readCollection } from "./content";
import { readColours, readPrice, readVersions } from "./options";
import { siteUrl } from "./seo";
import type { Product, ProductSummary } from "./types";
import { messages, whatsappLink } from "./whatsapp";

/** Published products whose category is also published. */
export function getProducts(): Product[] {
  const categories = new Set(getCategories().map((c) => c.slug));
  return readCollection<Product>("products", ".json", {
    name: "",
    slug: "",
    category: "",
    productType: "",
    shortDescription: "",
    description: "",
    image: "",
    imageAlt: "",
    gallery: [],
    specifications: [],
    packaging: [],
    price: null,
    sku: "",
    versionLabel: "",
    versions: [],
    colours: [],
    availability: "ask",
    condition: "",
    label: "",
    featured: false,
    visible: false,
    seoTitle: "",
    seoDescription: "",
  })
    .filter((p) => p.name && categories.has(p.category))
    .map((p) => ({
      ...p,
      price: readPrice(p.price),
      versions: readVersions(p.versions),
      colours: readColours(p.colours).map((c) => ({ ...c, image: optionalImage(c.image) })),
      image: image(p.image),
      imageAlt: p.imageAlt || p.name,
      gallery: p.gallery.map(optionalImage).filter(Boolean),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function productWhatsappLink(product: Product): string {
  const message = messages.product(getGeneral().businessName, product.name, siteUrl() + "/products/" + product.slug);
  return whatsappLink(getContact().whatsapp, message);
}

export function summarise(products: Product[]): ProductSummary[] {
  const names = new Map(getCategories().map((c) => [c.slug, c.name]));
  return products.map((p) => ({
    name: p.name,
    slug: p.slug,
    category: p.category,
    categoryName: names.get(p.category) ?? "",
    productType: p.productType,
    shortDescription: p.shortDescription,
    image: p.image,
    imageAlt: p.imageAlt,
    price: p.price,
    sku: p.sku,
    versions: p.versions,
    colours: p.colours,
    availability: p.availability,
    condition: p.condition,
    label: p.label,
    featured: p.featured,
  }));
}

/** Hand-picked products first; if none are picked, every product marked as featured. */
export function getFeaturedProducts(): Product[] {
  const products = getProducts();
  const picked = getFeaturedSlugs().flatMap((slug) => products.find((p) => p.slug === slug) ?? []);
  return picked.length ? picked : products.filter((p) => p.featured);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const others = getProducts().filter((p) => p.slug !== product.slug);
  return [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, limit);
}
