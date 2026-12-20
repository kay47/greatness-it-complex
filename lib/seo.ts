import type { Metadata } from "next";
import { getContact, getGeneral, getSeo, getSocialLinks, optionalImage } from "./content";
import { readPicture } from "./picture-src";
import { priceRange } from "./options";
import type { Article, Product } from "./types";

/** CMS setting first, then the environment variable, then the address the host provides. */
export function siteUrl(): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url =
    getSeo().siteUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.URL ||
    (vercel ? "https://" + vercel : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}
const absolute = (path: string) => siteUrl() + readPicture(path).src;

export function pageMetadata(opts: {
  title?: string;
  description?: string;
  path: string;
  image?: string;
  article?: Article;
}): Metadata {
  const seo = getSeo();
  const business = getGeneral().businessName;
  const title = !opts.title
    ? seo.defaultTitle
    : opts.title.includes(business)
      ? opts.title
      : opts.title + " | " + business;
  const description = opts.description || seo.defaultDescription;
  const share = readPicture(opts.image || optionalImage(seo.shareImage)).src;
  const images = share ? [{ url: share, alt: opts.title || business }] : [];
  const shared = { title, description, url: opts.path, siteName: business, locale: "en_GH", images };
  return {
    title,
    description,
    alternates: { canonical: opts.path },
    openGraph: opts.article
      ? { ...shared, type: "article", publishedTime: opts.article.date, authors: [opts.article.author] }
      : { ...shared, type: "website" },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}

export function organizationJsonLd() {
  const g = getGeneral();
  const c = getContact();
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ElectronicsStore"],
    name: g.businessName,
    slogan: g.tagline,
    description: g.description,
    url: siteUrl(),
    ...(g.logo && { logo: absolute(g.logo), image: absolute(g.logo) }),
    ...(c.primaryPhone && { telephone: c.primaryPhone }),
    ...(c.email && { email: c.email }),
    ...(c.address && { address: { "@type": "PostalAddress", streetAddress: c.address, addressCountry: "GH" } }),
    sameAs: getSocialLinks()
      .map((l) => l.href)
      .filter((href) => !href.includes("/search/")),
  };
}

const CONDITION = { new: "NewCondition", "uk-used": "UsedCondition", refurbished: "RefurbishedCondition" } as const;
const STOCK = { "in-stock": "InStock", "out-of-stock": "OutOfStock", "pre-order": "PreOrder" } as const;

export function productJsonLd(p: Product, categoryName: string) {
  const url = absolute("/products/" + p.slug);
  const range = priceRange(p);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.shortDescription,
    category: categoryName,
    image: [p.image, ...p.gallery].map(absolute),
    url,
    // An offer is only published when the owner has entered a real price.
    ...(p.sku && { sku: p.sku }),
    ...(p.condition && CONDITION[p.condition] && { itemCondition: "https://schema.org/" + CONDITION[p.condition] }),
    ...(range && {
      offers: {
        ...(range.from === range.to
          ? { "@type": "Offer", price: range.from }
          : { "@type": "AggregateOffer", lowPrice: range.from, highPrice: range.to, offerCount: p.versions.length }),
        priceCurrency: "GHS",
        url,
        ...(p.availability !== "ask" && { availability: "https://schema.org/" + STOCK[p.availability] }),
      },
    }),
  };
}

export function articleJsonLd(a: Article) {
  const business = getGeneral().businessName;
  const author = a.author || business;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.summary,
    datePublished: a.date,
    image: [absolute(a.image)],
    mainEntityOfPage: absolute("/news/" + a.slug),
    author: { "@type": author === business ? "Organization" : "Person", name: author },
    publisher: { "@type": "Organization", name: business },
  };
}
