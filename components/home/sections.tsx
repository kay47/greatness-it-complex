import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Cpu,
  Download,
  Headset,
  type LucideIcon,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import { CategoryCard } from "@/components/categories/category-card";
import { NewsletterForm } from "@/components/home/newsletter-form";
import { ArticleCard } from "@/components/news/article-card";
import { ProductCard } from "@/components/products/product-card";
import { Button, WhatsappButton } from "@/components/ui/button";
import { SocialLinks } from "@/components/ui/icons";
import { Picture } from "@/components/ui/picture";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCategoriesWithCounts } from "@/lib/categories";
import {
  getArticles,
  getAudiences,
  getContact,
  getFeatures,
  getForms,
  getGeneral,
  getPromos,
  getServices,
  getSocial,
  getSocialLinks,
  getTestimonials,
} from "@/lib/content";
import { formatPhone } from "@/lib/format";
import { getFeaturedProducts, summarise } from "@/lib/products";
import type { Section, SectionType, Tile } from "@/lib/types";
import { messages, whatsappLink } from "@/lib/whatsapp";

const wrap = "shell pb-14 sm:pb-20";

/** Names offered in the CMS for a benefit's icon. */
const icons: Record<string, LucideIcon> = {
  package: Package,
  wrench: Wrench,
  cpu: Cpu,
  download: Download,
  shield: ShieldCheck,
  truck: Truck,
  headset: Headset,
  clock: Clock,
  check: BadgeCheck,
  chat: MessageCircle,
};

function Categories(section: Section) {
  const categories = getCategoriesWithCounts();
  if (!categories.length) return null;
  return (
    <section className={wrap}>
      <SectionHeading {...section} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {categories.map((c) => (
          <li key={c.slug}>
            <CategoryCard category={c} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function PromoTile({ tile, large }: { tile: Tile; large: boolean }) {
  return (
    <Link
      href={tile.href}
      className={`group grid h-full overflow-hidden rounded-tile bg-navy text-white ${large ? "grid-rows-[minmax(220px,1fr)_auto]" : "grid-rows-[180px_auto] sm:grid-cols-2 sm:grid-rows-1"}`}
    >
      <span className={`relative block overflow-hidden ${large ? "" : "sm:order-2 sm:min-h-[230px]"}`}>
        {tile.image && <Picture src={tile.image} alt={tile.imageAlt} sizes={large ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"} />}
      </span>
      <span className="flex flex-col items-start p-6 sm:p-7">
        <span className={`font-display font-bold leading-tight tracking-tight ${large ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"}`}>
          {tile.title}
        </span>
        <span className="mt-2 text-white/85">{tile.description}</span>
        {tile.linkLabel && (
          <span className="mt-auto inline-flex items-center gap-1.5 pt-5 font-semibold underline decoration-orange decoration-2 underline-offset-[6px] group-hover:decoration-white">
            {tile.linkLabel}
          </span>
        )}
      </span>
    </Link>
  );
}

function Promos(section: Section) {
  const tiles = getPromos();
  if (!tiles.length) return null;
  const [lead, ...others] = tiles;
  return (
    <section className={wrap}>
      <SectionHeading {...section} />
      <div className={`grid gap-4 lg:gap-5 ${others.length ? "lg:grid-cols-2" : ""}`}>
        <PromoTile tile={lead} large />
        {others.length > 0 && (
          <div className="grid gap-4 lg:gap-5">
            {others.map((tile, i) => (
              <PromoTile key={i} tile={tile} large={false} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Featured(section: Section) {
  const products = summarise(getFeaturedProducts().slice(0, 8));
  if (!products.length) return null;
  return (
    <section className={wrap}>
      <SectionHeading {...section} />
      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => (
          <li key={p.slug}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Features(section: Section) {
  const features = getFeatures();
  if (!features.length) return null;
  return (
    <section className={wrap}>
      <div className="rounded-tile bg-tile px-6 py-9 sm:px-10 sm:py-11">
        <SectionHeading {...section} />
        <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => {
            const Icon = icons[f.icon] ?? BadgeCheck;
            return (
              <li key={i}>
                <Icon aria-hidden="true" className="size-7 text-blue" strokeWidth={1.75} />
                <h3 className="mt-3 text-lg font-bold">{f.title}</h3>
                <p className="mt-1.5 text-muted">{f.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Services(section: Section) {
  const services = getServices();
  if (!services.length) return null;
  return (
    <section className={wrap}>
      <div className="grid gap-x-16 gap-y-10 border-t-4 border-navy pt-9 lg:grid-cols-2 lg:pt-12">
        <div>
          <h2 className="h-section">{section.heading}</h2>
          <p className="mt-4 max-w-lg text-lg text-muted">{section.text}</p>
          {section.linkLabel && section.href && (
            <Button href={section.href} variant="navy" className="mt-7">
              {section.linkLabel}
            </Button>
          )}
        </div>
        <ul>
          {services.map((s) => (
            <li key={s.slug} className="border-b border-line first:border-t lg:first:border-t-0">
              <Link href={`/services#${s.slug}`} className="group flex items-start justify-between gap-6 py-6 lg:group-first:pt-0">
                <span>
                  <span className="block font-display text-[clamp(1.5rem,1.2rem+1.5vw,2.5rem)] font-semibold leading-tight tracking-tight text-navy group-hover:text-blue">
                    {s.title}
                  </span>
                  <span className="mt-2 block max-w-md text-muted">{s.description}</span>
                </span>
                <ArrowUpRight aria-hidden="true" className="mt-1 size-8 shrink-0 text-orange" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Audiences(section: Section) {
  const items = getAudiences();
  if (!items.length) return null;
  return (
    <section className={wrap}>
      <SectionHeading {...section} />
      <ul className="grid gap-4 md:grid-cols-2 lg:gap-5">
        {items.map((item, i) => (
          <li key={i} className={`flex flex-col overflow-hidden rounded-tile ${i % 2 ? "bg-orange" : "bg-tile"}`}>
            {item.image && (
              <div className="relative aspect-[16/8]">
                <Picture src={item.image} alt={item.imageAlt} sizes="(min-width: 768px) 50vw, 100vw" />
              </div>
            )}
            <div className="flex flex-1 flex-col items-start p-7 sm:p-10">
              <h3 className="text-2xl font-bold sm:text-3xl">{item.title}</h3>
              <p className="mb-7 mt-3 max-w-md">{item.description}</p>
              {item.linkLabel && item.href && (
                <Button href={item.href} variant={i % 2 ? "light" : "navy"} className={`mt-auto ${i % 2 ? "hover:bg-tile" : ""}`}>
                  {item.linkLabel}
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Testimonials(section: Section) {
  const testimonials = getTestimonials();
  if (!testimonials.length) return null;
  return (
    <section className={wrap}>
      <SectionHeading {...section} />
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((t) => (
          <li key={t.slug}>
            <figure className="flex h-full flex-col justify-between gap-6 rounded-tile bg-tile p-7">
              <blockquote className="text-lg">“{t.quote}”</blockquote>
              <figcaption className="flex items-center gap-3">
                {t.image && (
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-full">
                    <Picture src={t.image} alt="" sizes="48px" />
                  </span>
                )}
                <span>
                  <span className="block font-semibold">{t.name}</span>
                  {t.company && <span className="block text-sm text-muted">{t.company}</span>}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

function News(section: Section) {
  const articles = getArticles().slice(0, 3);
  if (!articles.length) return null;
  return (
    <section className={wrap}>
      <SectionHeading {...section} />
      <ul className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => (
          <li key={a.slug}>
            <ArticleCard article={a} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Shows a sign-up form only when a form service is connected; otherwise the social pages. */
function Newsletter(section: Section) {
  const endpoint = getForms().newsletterEndpoint;
  const links = getSocialLinks();
  const { handle } = getSocial();
  if (!endpoint && !links.length) return null;
  return (
    <section className={wrap}>
      <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 border-y border-line py-9">
        <div>
          <h2 className="h-section">{section.heading}</h2>
          <p className="mt-2 text-muted">
            {section.text}
            {!endpoint && handle && <span className="block font-semibold text-ink">{handle}</span>}
          </p>
        </div>
        {endpoint ? <NewsletterForm endpoint={endpoint} /> : <SocialLinks links={links} className="text-navy" />}
      </div>
    </section>
  );
}

function Visit(section: Section) {
  const contact = getContact();
  const phones = [contact.primaryPhone, contact.secondaryPhone].filter(Boolean);
  const whatsapp = whatsappLink(contact.whatsapp, messages.general(getGeneral().businessName));
  if (!contact.address && !phones.length) return null;
  return (
    <section className={wrap}>
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_1fr]">
        <div>
          <h2 className="h-section">{section.heading}</h2>
          {section.text && <p className="mt-3 max-w-md text-muted">{section.text}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            {contact.mapUrl && (
              <Button href={contact.mapUrl} variant="navy">
                {section.linkLabel || "Get directions"}
              </Button>
            )}
            <WhatsappButton href={whatsapp}>Chat on WhatsApp</WhatsappButton>
          </div>
        </div>
        <dl className="divide-y divide-line border-y border-line">
          {contact.address && (
            <div className="flex gap-4 py-5">
              <dt>
                <MapPin aria-hidden="true" className="mt-0.5 size-6 text-blue" />
                <span className="sr-only">Address</span>
              </dt>
              <dd className="text-lg font-medium">{contact.address}</dd>
            </div>
          )}
          {phones.length > 0 && (
            <div className="flex gap-4 py-5">
              <dt>
                <Phone aria-hidden="true" className="mt-0.5 size-6 text-blue" />
                <span className="sr-only">Telephone</span>
              </dt>
              <dd className="flex flex-wrap gap-x-8 gap-y-2 text-lg font-medium">
                {phones.map((p) => (
                  <a key={p} href={`tel:${p}`} className="hover:text-blue hover:underline">
                    {formatPhone(p)}
                  </a>
                ))}
              </dd>
            </div>
          )}
          {contact.openingHours.length > 0 && (
            <div className="flex gap-4 py-5">
              <dt>
                <Clock aria-hidden="true" className="mt-0.5 size-6 text-blue" />
                <span className="sr-only">Opening hours</span>
              </dt>
              <dd>
                {contact.openingHours.map((h, i) => (
                  <p key={i}>
                    <span className="font-medium">{h.days}</span> {h.hours}
                  </p>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </section>
  );
}

export const homeSections: Record<SectionType, (section: Section) => React.ReactNode> = {
  categories: Categories,
  promos: Promos,
  featured: Featured,
  features: Features,
  services: Services,
  audiences: Audiences,
  testimonials: Testimonials,
  news: News,
  newsletter: Newsletter,
  visit: Visit,
};
