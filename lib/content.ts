import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { withBlur } from "./picture-src";
import type {
  AboutPage,
  Announcement,
  Article,
  Contact,
  ContactPage,
  Feature,
  Forms,
  GalleryItem,
  General,
  HeroSlide,
  ListingsPage,
  Navigation,
  QuotePage,
  Section,
  Seo,
  Service,
  ServicesPage,
  Social,
  Testimonial,
  TextPage,
  Tile,
} from "./types";

// Everything in this file runs while the site is being built. Pages are fully
// static, so no content file is read when a visitor opens the site.

const CONTENT = path.join(process.cwd(), "content");
const PUBLIC = path.join(process.cwd(), "public");
export const PLACEHOLDER = "/media/general/placeholder.webp";

type Raw = Record<string, unknown>;

function warn(message: string) {
  console.warn(`[content] ${message}`);
}

export function toSlug(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Returns the image address when the file exists, otherwise "". The address ends
 * in a code made from the picture itself, so replacing a picture under the same
 * file name gives it a new address and browsers stop showing their saved copy.
 */
function pictureAddress(src: unknown): string {
  if (typeof src !== "string" || !src.trim()) return "";
  const clean = "/" + src.trim().replace(/^\/?(public\/)?/, "");
  const file = path.join(PUBLIC, clean);
  if (fs.existsSync(file)) {
    const version = createHash("sha256").update(fs.readFileSync(file)).digest("hex").slice(0, 8);
    return `${clean}?v=${version}`;
  }
  warn(`image not found: ${src}`);
  return "";
}
/** Made by scripts/make-blurs.mjs. Without it, pictures simply load with no blur. */
function readBlurs(): Record<string, string> {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), ".blurs.json"), "utf8")) as Record<string, string>;
  } catch {
    return {};
  }
}
let blurs: Record<string, string> | undefined;

/** A picture address with its blurred copy attached, for the Picture component. */
export function optionalImage(src: unknown): string {
  const address = pictureAddress(src);
  if (!blurs || process.env.NODE_ENV !== "production") blurs = readBlurs();
  return withBlur(address, blurs[address.split("?v=")[1]]);
}
/** Same, but falls back to the shared placeholder picture. */
export const image = (src: unknown): string => optionalImage(src) || PLACEHOLDER;

/** Fills in fields the CMS left out, so components never see undefined. */
function withDefaults<T extends object>(raw: object, defaults: T): T {
  const out: Raw = { ...(defaults as Raw) };
  for (const [key, value] of Object.entries(raw)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(out[key]) && !Array.isArray(value)) continue;
    out[key] = value;
  }
  return out as T;
}

function readJson<T extends object>(file: string, defaults: T): T {
  const full = path.join(CONTENT, file);
  if (!fs.existsSync(full)) {
    warn(`missing file: ${file}`);
    return defaults;
  }
  return withDefaults(JSON.parse(fs.readFileSync(full, "utf8")) as Raw, defaults);
}

function listFiles(dir: string, ext: string): string[] {
  const full = path.join(CONTENT, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(ext))
    .map((f) => path.join(full, f))
    .sort();
}

/** Reads a folder of entries, drops hidden ones, and guarantees unique, valid slugs. */
export function readCollection<T extends { slug: string; visible: boolean }>(
  dir: string,
  ext: ".json" | ".md",
  defaults: T,
): T[] {
  const seen = new Set<string>();
  const entries: T[] = [];
  for (const file of listFiles(dir, ext)) {
    const text = fs.readFileSync(file, "utf8");
    let raw: Raw;
    if (ext === ".json") {
      raw = JSON.parse(text) as Raw;
    } else {
      const parsed = matter(text);
      raw = { ...parsed.data, body: parsed.content };
    }
    const entry = withDefaults(raw, defaults);
    if (entry.visible !== true) continue;
    entry.slug = toSlug(entry.slug || path.basename(file, ext));
    if (seen.has(entry.slug)) {
      warn(`duplicate slug "${entry.slug}" skipped: ${path.relative(CONTENT, file)}`);
      continue;
    }
    seen.add(entry.slug);
    entries.push(entry);
  }
  return entries;
}

const shown = <T extends { visible?: boolean }>(items: T[]) => items.filter((i) => i.visible !== false);

/** Reads a file shaped like { "items": [...] } and returns the visible items. */
function readItems<T extends { visible: boolean }>(file: string, defaults: T): T[] {
  const { items } = readJson<{ items: T[] }>(file, { items: [] });
  return shown(items).map((item) => withDefaults(item, defaults));
}

/* ---------- Site settings ---------- */

export function getGeneral(): General {
  const g = readJson<General>("site/general.json", {
    businessName: "",
    logo: "",
    logoLight: "",
    logoMark: "",
    tagline: "",
    description: "",
    copyright: "",
  });
  return {
    ...g,
    logo: pictureAddress(g.logo),
    logoLight: pictureAddress(g.logoLight),
    logoMark: pictureAddress(g.logoMark),
  };
}

export const getContact = () =>
  readJson<Contact>("site/contact.json", {
    primaryPhone: "",
    secondaryPhone: "",
    whatsapp: "",
    email: "",
    address: "",
    openingHours: [],
    mapUrl: "",
    mapEmbedUrl: "",
  });

export const getSocial = () =>
  readJson<Social>("site/social.json", {
    handle: "",
    tiktok: "",
    instagram: "",
    facebook: "",
    linkedin: "",
    other: [],
  });

export function getSocialLinks() {
  const s = getSocial();
  return [
    { label: "TikTok", href: s.tiktok },
    { label: "Instagram", href: s.instagram },
    { label: "Facebook", href: s.facebook },
    { label: "LinkedIn", href: s.linkedin },
    ...s.other,
  ].filter((l) => l.href);
}

export const getSeo = () =>
  readJson<Seo>("site/seo.json", { defaultTitle: "", defaultDescription: "", shareImage: "", siteUrl: "" });

export function getForms(): Forms {
  const f = readJson<Forms>("site/forms.json", { quoteEndpoint: "", newsletterEndpoint: "", customerTypes: [] });
  return {
    ...f,
    quoteEndpoint: f.quoteEndpoint || process.env.NEXT_PUBLIC_QUOTE_FORM_ACTION || "",
    newsletterEndpoint: f.newsletterEndpoint || process.env.NEXT_PUBLIC_NEWSLETTER_FORM_ACTION || "",
  };
}

export function getNavigation(): Navigation {
  const n = readJson<Navigation>("site/navigation.json", { quoteLabel: "", menu: [], footerLinks: [], legalLinks: [] });
  return { ...n, menu: shown(n.menu), footerLinks: shown(n.footerLinks), legalLinks: shown(n.legalLinks) };
}

/* ---------- Homepage ---------- */

export const getAnnouncement = () =>
  readJson<Announcement>("homepage/announcement.json", { visible: false, text: "", href: "" });

export function getHeroSlides(): HeroSlide[] {
  const defaults: HeroSlide = {
    visible: true,
    headline: "",
    description: "",
    primaryLabel: "",
    primaryHref: "",
    secondaryLabel: "",
    secondaryHref: "",
    image: "",
    mobileImage: "",
    imageAlt: "",
    layout: "circle",
    theme: "navy",
    align: "left",
    overlay: 50,
  };
  const { slides } = readJson<{ slides: HeroSlide[] }>("homepage/hero.json", { slides: [] });
  return shown(slides)
    .map((s) => withDefaults(s, defaults))
    .filter((s) => s.headline)
    .map((s) => ({ ...s, image: image(s.image), mobileImage: optionalImage(s.mobileImage) }));
}

const TILE: Tile = { visible: true, title: "", description: "", linkLabel: "", href: "", image: "", imageAlt: "" };
const getTiles = (file: string) => readItems<Tile>(file, TILE).map((t) => ({ ...t, image: optionalImage(t.image) }));
export const getPromos = () => getTiles("homepage/promos.json");
export const getAudiences = () => getTiles("homepage/audiences.json");
export const getFeatures = () =>
  readItems<Feature>("homepage/features.json", { visible: true, title: "", description: "", icon: "" });
export const getFeaturedSlugs = () =>
  readJson<{ products: string[] }>("homepage/featured.json", { products: [] }).products;

export function getSections(): Section[] {
  const { sections } = readJson<{ sections: Section[] }>("homepage/sections.json", { sections: [] });
  return shown(sections).map((s) =>
    withDefaults<Section>(s, { type: s.type, visible: true, heading: "", text: "", linkLabel: "", href: "" }),
  );
}

/* ---------- Services ---------- */

export const getServices = () =>
  readItems<Service>("services/services.json", {
    visible: true,
    title: "",
    slug: "",
    description: "",
    examples: [],
    image: "",
    imageAlt: "",
  }).map((s) => ({ ...s, slug: toSlug(s.slug || s.title), image: image(s.image) }));

export const getGallery = () =>
  readItems<GalleryItem>("services/gallery.json", { visible: true, image: "", caption: "" })
    .map((g) => ({ ...g, image: optionalImage(g.image) }))
    .filter((g) => g.image);

/* ---------- Testimonials and news ---------- */

export const getTestimonials = () =>
  readCollection<Testimonial>("testimonials", ".json", {
    slug: "",
    name: "",
    company: "",
    quote: "",
    rating: null,
    product: "",
    image: "",
    order: 99,
    visible: false,
  })
    .filter((t) => t.name && t.quote)
    .map((t) => ({
      ...t,
      rating: typeof t.rating === "number" && t.rating >= 1 ? Math.min(5, Math.round(t.rating)) : null,
      image: optionalImage(t.image),
    }))
    .sort((a, b) => a.order - b.order);

export const getArticles = () =>
  readCollection<Article>("news", ".md", {
    title: "",
    slug: "",
    date: "",
    category: "",
    author: "",
    image: "",
    imageAlt: "",
    summary: "",
    visible: false,
    seoTitle: "",
    seoDescription: "",
    body: "",
  })
    .filter((a) => a.title)
    // YAML turns an unquoted date into a Date object, so store every date as YYYY-MM-DD.
    .map((a) => ({ ...a, date: new Date(a.date || 0).toISOString().slice(0, 10), image: image(a.image) }))
    .sort((a, b) => b.date.localeCompare(a.date));

/* ---------- Pages ---------- */

const PAGE = { title: "", intro: "", seoTitle: "", seoDescription: "" };
const CTA = { ctaHeading: "", ctaText: "" };

export function getAboutPage(): AboutPage {
  const page = readJson<AboutPage>("pages/about.json", {
    ...PAGE,
    ...CTA,
    image: "",
    imageAlt: "",
    backgroundHeading: "",
    background: "",
    mission: "",
    vision: "",
    valuesHeading: "",
    values: [],
    capabilitiesHeading: "",
    capabilities: [],
    whyHeading: "",
    why: "",
  });
  return { ...page, image: optionalImage(page.image) };
}

export function getServicesPage(): ServicesPage {
  const page = readJson<ServicesPage>("pages/services.json", {
    ...PAGE,
    ...CTA,
    image: "",
    imageAlt: "",
    processHeading: "",
    process: [],
    galleryHeading: "",
  });
  return { ...page, image: optionalImage(page.image) };
}

export const getContactPage = () =>
  readJson<ContactPage>("pages/contact.json", {
    ...PAGE,
    ...CTA,
    faqHeading: "",
    faqs: [],
    wholesaleHeading: "",
    wholesaleText: "",
  });
export const getQuotePage = () => readJson<QuotePage>("pages/quote.json", PAGE);
export function getListings(): ListingsPage {
  const blank = { title: "", intro: "", seoDescription: "" };
  return readJson<ListingsPage>("pages/listings.json", { products: blank, categories: blank, news: blank });
}
export const getTextPages = () =>
  readCollection<TextPage>("pages/legal", ".md", {
    title: "",
    slug: "",
    visible: false,
    seoDescription: "",
    body: "",
  });
