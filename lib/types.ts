import type { Colour, Condition, Version } from "./options";

export type Link = { label: string; href: string; visible?: boolean };

/* ---------- Site settings ---------- */

export type General = {
  businessName: string;
  logo: string;
  logoLight: string;
  logoMark: string;
  tagline: string;
  description: string;
  copyright: string;
};
export type Contact = {
  primaryPhone: string;
  secondaryPhone: string;
  whatsapp: string;
  email: string;
  address: string;
  openingHours: { days: string; hours: string }[];
  mapUrl: string;
  mapEmbedUrl: string;
};
export type Social = {
  handle: string;
  tiktok: string;
  instagram: string;
  facebook: string;
  linkedin: string;
  other: { label: string; href: string }[];
};
export type Seo = { defaultTitle: string; defaultDescription: string; shareImage: string; siteUrl: string };
export type Forms = { quoteEndpoint: string; newsletterEndpoint: string; customerTypes: string[] };
export type Navigation = { quoteLabel: string; menu: Link[]; footerLinks: Link[]; legalLinks: Link[] };

/* ---------- Homepage ---------- */

export type Announcement = { visible: boolean; text: string; href: string };
export type HeroSlide = {
  visible: boolean;
  headline: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  image: string;
  mobileImage: string;
  imageAlt: string;
  layout: "circle" | "cutout" | "background";
  theme: "navy" | "light";
  align: "left" | "center" | "right";
  overlay: number;
};
export type Tile = {
  visible: boolean;
  title: string;
  description: string;
  linkLabel: string;
  href: string;
  image: string;
  imageAlt: string;
};
export type Feature = { visible: boolean; title: string; description: string; icon: string };
export type SectionType =
  | "categories"
  | "promos"
  | "featured"
  | "features"
  | "services"
  | "audiences"
  | "testimonials"
  | "news"
  | "newsletter"
  | "visit";
export type Section = {
  type: SectionType;
  visible: boolean;
  heading: string;
  text: string;
  linkLabel: string;
  href: string;
};

/* ---------- Catalogue ---------- */

export type Category = {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: string;
  imageAlt: string;
  order: number;
  visible: boolean;
};
export type Availability = "ask" | "in-stock" | "out-of-stock" | "pre-order";
export type Product = {
  name: string;
  slug: string;
  category: string;
  productType: string;
  shortDescription: string;
  description: string;
  image: string;
  imageAlt: string;
  gallery: string[];
  specifications: { name: string; value: string }[];
  packaging: string[];
  price: number | null;
  sku: string;
  /** What the sizes are called, such as Capacity. */
  versionLabel: string;
  versions: Version[];
  colours: Colour[];
  availability: Availability;
  condition: Condition | "";
  label: string;
  featured: boolean;
  visible: boolean;
  seoTitle: string;
  seoDescription: string;
};
/** The part of a product that is sent to the browser for cards and filtering. */
export type ProductSummary = Pick<
  Product,
  "name" | "slug" | "category" | "productType" | "shortDescription" | "image" | "imageAlt" | "price" | "sku" | "versions" | "colours" | "availability" | "condition" | "label" | "featured"
> & { categoryName: string };

/* ---------- Services, testimonials, news ---------- */

export type Service = {
  visible: boolean;
  title: string;
  slug: string;
  description: string;
  examples: string[];
  image: string;
  imageAlt: string;
};
export type GalleryItem = { visible: boolean; image: string; caption: string };
export type Testimonial = {
  slug: string;
  name: string;
  company: string;
  quote: string;
  /** 1 to 5 stars, or null when the customer gave none. */
  rating: number | null;
  /** The slug of the product they bought, or "". */
  product: string;
  image: string;
  order: number;
  visible: boolean;
};
export type Article = {
  title: string;
  slug: string;
  date: string;
  category: string;
  author: string;
  image: string;
  imageAlt: string;
  summary: string;
  visible: boolean;
  seoTitle: string;
  seoDescription: string;
  body: string;
};

/* ---------- Pages ---------- */

export type TextPage = { title: string; slug: string; visible: boolean; seoDescription: string; body: string };
type PageIntro = { title: string; intro: string };
type PageBase = PageIntro & { seoTitle: string; seoDescription: string };
type PageCta = { ctaHeading: string; ctaText: string };

export type AboutPage = PageBase &
  PageCta & {
    image: string;
    imageAlt: string;
    backgroundHeading: string;
    background: string;
    mission: string;
    vision: string;
    valuesHeading: string;
    values: { title: string; description: string }[];
    capabilitiesHeading: string;
    capabilities: { title: string; description: string; href: string }[];
    whyHeading: string;
    why: string;
  };
export type ServicesPage = PageBase &
  PageCta & {
    image: string;
    imageAlt: string;
    processHeading: string;
    process: { title: string; description: string }[];
    galleryHeading: string;
  };
export type ContactPage = PageBase &
  PageCta & {
    faqHeading: string;
    faqs: { question: string; answer: string }[];
    wholesaleHeading: string;
    wholesaleText: string;
  };
export type QuotePage = PageBase;
export type ListingsPage = Record<"products" | "categories" | "news", PageIntro & { seoDescription: string }>;
