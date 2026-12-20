import type { MetadataRoute } from "next";
import { getCategories } from "@/lib/categories";
import { getArticles, getTextPages } from "@/lib/content";
import { getProducts } from "@/lib/products";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const fixed = ["", "/about", "/products", "/categories", "/services", "/news", "/contact", "/quote"];
  return [
    ...fixed.map((path) => ({ url: base + path })),
    ...getCategories().map((c) => ({ url: `${base}/categories/${c.slug}` })),
    ...getProducts().map((p) => ({ url: `${base}/products/${p.slug}` })),
    ...getArticles().map((a) => ({ url: `${base}/news/${a.slug}`, lastModified: a.date })),
    ...getTextPages().map((p) => ({ url: `${base}/${p.slug}` })),
  ];
}
