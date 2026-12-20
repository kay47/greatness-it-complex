import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CtaBand } from "@/components/ui/cta-band";
import { PageHeader } from "@/components/ui/page-header";
import { Picture } from "@/components/ui/picture";
import { SectionHeading } from "@/components/ui/section-heading";
import { getAboutPage, getAudiences, getContact, getGeneral, getNavigation } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { pageMetadata } from "@/lib/seo";
import { messages, whatsappLink } from "@/lib/whatsapp";

export function generateMetadata() {
  const page = getAboutPage();
  return pageMetadata({ title: page.seoTitle || page.title, description: page.seoDescription, path: "/about" });
}

export default function AboutPage() {
  const page = getAboutPage();
  const audiences = getAudiences();
  const aims = [
    { title: "Our mission", text: page.mission },
    { title: "Our vision", text: page.vision },
  ].filter((a) => a.text);

  return (
    <>
      <PageHeader title={page.title} intro={page.intro} crumbs={[{ label: "About us" }]} />
      <div className="shell grid items-center gap-x-16 gap-y-10 pb-14 sm:pb-20 lg:grid-cols-[1.15fr_1fr]">
        {page.image && (
          <div className="relative aspect-[2/1] overflow-hidden rounded-tile bg-tile">
            <Picture src={page.image} alt={page.imageAlt} sizes="(min-width: 1024px) 55vw, 100vw" eager />
          </div>
        )}
        {page.background && (
          <section>
            <h2 className="h-section">{page.backgroundHeading}</h2>
            <div className="prose mt-4" dangerouslySetInnerHTML={{ __html: renderMarkdown(page.background) }} />
          </section>
        )}
      </div>

      {aims.length > 0 && (
        <div className="shell grid gap-5 pb-14 sm:pb-20 md:grid-cols-2">
          {aims.map((a) => (
            <section key={a.title} className="rounded-tile bg-navy p-8 text-white sm:p-10">
              <h2 className="text-2xl font-bold">{a.title}</h2>
              <p className="mt-3 text-lg text-white/85">{a.text}</p>
            </section>
          ))}
        </div>
      )}

      {page.values.length > 0 && (
        <section className="shell pb-14 sm:pb-20">
          <SectionHeading heading={page.valuesHeading} />
          <ul className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {page.values.map((v, i) => (
              <li key={i} className="border-t-4 border-orange pt-4">
                <h3 className="text-lg font-bold">{v.title}</h3>
                <p className="mt-1.5 text-muted">{v.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {page.capabilities.length > 0 && (
        <section className="shell pb-14 sm:pb-20">
          <SectionHeading heading={page.capabilitiesHeading} />
          <ul className="grid border-t border-line md:grid-cols-2 md:gap-x-12">
            {page.capabilities.map((c, i) => (
              <li key={i} className="border-b border-line">
                <Link href={c.href || "/products"} className="group flex items-start justify-between gap-4 py-6">
                  <span>
                    <span className="block font-display text-xl font-bold tracking-tight group-hover:text-blue">{c.title}</span>
                    <span className="mt-1 block text-muted">{c.description}</span>
                  </span>
                  <ArrowUpRight aria-hidden="true" className="size-6 shrink-0 text-orange" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(page.why || audiences.length > 0) && (
        <div className="shell grid gap-x-16 gap-y-10 lg:grid-cols-2">
          {page.why && (
            <section>
              <h2 className="h-section">{page.whyHeading}</h2>
              <p className="mt-4 max-w-lg text-lg text-muted">{page.why}</p>
            </section>
          )}
          {audiences.length > 0 && (
            <section>
              <h2 className="h-section">Who we serve</h2>
              <ul className="mt-4 space-y-5">
                {audiences.map((a, i) => (
                  <li key={i}>
                    <h3 className="text-lg font-bold">{a.title}</h3>
                    <p className="mt-1 max-w-lg text-muted">{a.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      <CtaBand
        heading={page.ctaHeading}
        text={page.ctaText}
        quoteLabel={getNavigation().quoteLabel}
        whatsapp={whatsappLink(getContact().whatsapp, messages.general(getGeneral().businessName))}
      />
    </>
  );
}
