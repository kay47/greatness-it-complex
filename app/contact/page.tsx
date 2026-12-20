import { Clock, Mail, MapPin, Phone, Plus } from "lucide-react";
import { Button, WhatsappButton } from "@/components/ui/button";
import { CtaBand } from "@/components/ui/cta-band";
import { SocialLinks, WhatsappIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";
import { getContact, getContactPage, getGeneral, getNavigation, getSocial, getSocialLinks } from "@/lib/content";
import { formatPhone } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { messages, normaliseNumber, whatsappLink } from "@/lib/whatsapp";

export function generateMetadata() {
  const page = getContactPage();
  return pageMetadata({ title: page.seoTitle || page.title, description: page.seoDescription, path: "/contact" });
}

function Row({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-5 py-6">
      <span aria-hidden="true" className="mt-0.5 text-blue">
        {icon}
      </span>
      <div>
        <h2 className="text-base font-bold tracking-normal">{title}</h2>
        <div className="mt-1 text-lg [&_a]:block [&_a]:py-1 [&_a:hover]:text-blue [&_a:hover]:underline">{children}</div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  const page = getContactPage();
  const contact = getContact();
  const social = getSocialLinks();
  const business = getGeneral().businessName;
  const whatsapp = whatsappLink(contact.whatsapp, messages.general(business));
  const phones = [contact.primaryPhone, contact.secondaryPhone].filter(Boolean);
  // Only Google's own embed address is put in a frame.
  const embed = contact.mapEmbedUrl.startsWith("https://www.google.com/maps/embed") ? contact.mapEmbedUrl : "";

  return (
    <>
      <PageHeader title={page.title} intro={page.intro} crumbs={[{ label: "Contact" }]} />
      <div className="shell grid gap-x-16 gap-y-12 lg:grid-cols-2">
        <div className="divide-y divide-line border-y border-line">
          {phones.length > 0 && (
            <Row icon={<Phone className="size-6" />} title="Telephone">
              {phones.map((p) => (
                <a key={p} href={`tel:${p}`}>
                  {formatPhone(p)}
                </a>
              ))}
            </Row>
          )}
          {whatsapp && (
            <Row icon={<WhatsappIcon className="size-6" />} title="WhatsApp">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                +{normaliseNumber(contact.whatsapp)}
              </a>
            </Row>
          )}
          {contact.email && (
            <Row icon={<Mail className="size-6" />} title="Email">
              <a href={`mailto:${contact.email}`} className="break-all">
                {contact.email}
              </a>
            </Row>
          )}
          {contact.address && (
            <Row icon={<MapPin className="size-6" />} title="Address">
              <p className="whitespace-pre-line">{contact.address}</p>
              {contact.mapUrl && (
                <a href={contact.mapUrl} target="_blank" rel="noopener noreferrer" className="text-base font-semibold text-blue">
                  Find us on Google Maps
                </a>
              )}
            </Row>
          )}
          {contact.openingHours.length > 0 && (
            <Row icon={<Clock className="size-6" />} title="Opening hours">
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
                {contact.openingHours.map((h, i) => (
                  <div key={i} className="contents">
                    <dt>{h.days}</dt>
                    <dd className="text-muted">{h.hours}</dd>
                  </div>
                ))}
              </dl>
            </Row>
          )}
        </div>

        <div className="space-y-8">
          <section className="rounded-tile bg-tile p-7 sm:p-10">
            <h2 className="h-section">{page.ctaHeading}</h2>
            <p className="mt-3 max-w-md text-muted">{page.ctaText}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/quote">{getNavigation().quoteLabel}</Button>
              <WhatsappButton href={whatsappLink(contact.whatsapp, messages.quote(business))}>Chat on WhatsApp</WhatsappButton>
            </div>
          </section>
          {social.length > 0 && (
            <section>
              <h2 className="text-xl font-bold">Follow us</h2>
              <p className="mt-1 text-muted">{getSocial().handle}</p>
              <SocialLinks links={social} className="mt-4 text-navy" />
            </section>
          )}
        </div>
      </div>

      {embed && (
        <div className="shell pt-14">
          <iframe
            src={embed}
            title={`Map showing ${business}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[420px] w-full rounded-tile border-0"
          />
        </div>
      )}

      {page.faqs.length > 0 && (
        <section className="shell pt-16 sm:pt-20">
          <h2 className="h-section">{page.faqHeading}</h2>
          <div className="mt-7 max-w-4xl space-y-2.5">
            {page.faqs.map((f, i) => (
              <details key={i} className="group rounded-field bg-tile">
                <summary className="flex list-none items-center justify-between gap-4 px-5 py-4 text-lg font-semibold sm:px-7 [&::-webkit-details-marker]:hidden">
                  {f.question}
                  <Plus aria-hidden="true" className="size-5 shrink-0 transition-transform group-open:rotate-45" />
                </summary>
                <p className="max-w-2xl px-5 pb-5 text-muted sm:px-7">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <CtaBand
        heading={page.wholesaleHeading}
        text={page.wholesaleText}
        quoteLabel={getNavigation().quoteLabel}
        whatsapp={whatsappLink(contact.whatsapp, messages.bulk(business))}
      />
    </>
  );
}
