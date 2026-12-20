import { Check } from "lucide-react";
import { Button, WhatsappButton } from "@/components/ui/button";
import { CtaBand } from "@/components/ui/cta-band";
import { Breadcrumbs } from "@/components/ui/page-header";
import { Picture } from "@/components/ui/picture";
import { SectionHeading } from "@/components/ui/section-heading";
import { getContact, getGallery, getGeneral, getNavigation, getServices, getServicesPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { messages, whatsappLink } from "@/lib/whatsapp";

export function generateMetadata() {
  const page = getServicesPage();
  return pageMetadata({ title: page.seoTitle || page.title, description: page.seoDescription, path: "/services", image: page.image });
}

export default function ServicesPage() {
  const page = getServicesPage();
  const services = getServices();
  const gallery = getGallery();
  const business = getGeneral().businessName;
  const number = getContact().whatsapp;
  const quoteLabel = getNavigation().quoteLabel;

  return (
    <>
      <header className="shell pt-6 sm:pt-8">
        <Breadcrumbs items={[{ label: "Services" }]} />
        <div className="mt-6 grid overflow-hidden rounded-tile bg-navy text-white lg:grid-cols-2">
          <div className="p-6 sm:p-10 lg:p-14">
            <h1 className="h-page">{page.title}</h1>
            <p className="mt-4 max-w-md text-lg text-white/85">{page.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/quote">{quoteLabel}</Button>
              <WhatsappButton href={whatsappLink(number, messages.service(business, "my device"))} variant="ghost">
                Describe the problem
              </WhatsappButton>
            </div>
          </div>
          {page.image && (
            <div className="relative order-first aspect-[16/9] lg:order-none lg:aspect-auto">
              <Picture src={page.image} alt={page.imageAlt} sizes="(min-width: 1024px) 50vw, 100vw" eager />
            </div>
          )}
        </div>
      </header>

      <div className="shell pt-14 sm:pt-20">
        {services.map((s) => (
          <section
            key={s.slug}
            id={s.slug}
            className="grid gap-x-14 gap-y-6 border-t border-line py-9 first:border-t-0 first:pt-0 md:grid-cols-[1fr_1.4fr]"
          >
            <div className="relative aspect-[16/10] overflow-hidden rounded-tile bg-tile">
              <Picture src={s.image} alt={s.imageAlt} sizes="(min-width: 768px) 40vw, 100vw" />
            </div>
            <div>
              <h2 className="h-section">{s.title}</h2>
              <p className="mt-3 max-w-xl text-lg text-muted">{s.description}</p>
              {s.examples.length > 0 && (
                <ul className="mt-5 space-y-2">
                  {s.examples.map((e) => (
                    <li key={e} className="flex gap-3">
                      <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-blue" />
                      {e}
                    </li>
                  ))}
                </ul>
              )}
              <WhatsappButton href={whatsappLink(number, messages.service(business, s.title.toLowerCase()))} className="mt-6">
                Ask about {s.title.toLowerCase()}
              </WhatsappButton>
            </div>
          </section>
        ))}
      </div>

      {page.process.length > 0 && (
        <section className="shell py-10 sm:py-14">
          <SectionHeading heading={page.processHeading} />
          <ol className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {page.process.map((step, i) => (
              <li key={i} className="border-t-4 border-navy pt-4">
                <span aria-hidden="true" className="font-display text-3xl font-extrabold text-orange">
                  {i + 1}
                </span>
                <h3 className="mt-2 text-lg font-bold">{step.title}</h3>
                <p className="mt-1.5 text-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="shell pt-6 sm:pt-8">
          <SectionHeading heading={page.galleryHeading} />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((g, i) => (
              <li key={i}>
                <figure>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-tile bg-tile">
                    <Picture src={g.image} alt={g.caption} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                  </div>
                  {g.caption && <figcaption className="mt-2.5 text-muted">{g.caption}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      <CtaBand
        heading={page.ctaHeading}
        text={page.ctaText}
        quoteLabel={quoteLabel}
        whatsapp={whatsappLink(number, messages.service(business, "my device"))}
      />
    </>
  );
}
