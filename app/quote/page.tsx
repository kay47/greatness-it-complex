import { QuoteForm } from "@/components/contact/quote-form";
import { PageHeader } from "@/components/ui/page-header";
import { getContact, getForms, getGeneral, getQuotePage, getServices } from "@/lib/content";
import { formatPhone } from "@/lib/format";
import { getProducts } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";
import { normaliseNumber } from "@/lib/whatsapp";

export function generateMetadata() {
  const page = getQuotePage();
  return pageMetadata({ title: page.seoTitle || page.title, description: page.seoDescription, path: "/quote" });
}

export default function QuotePage() {
  const page = getQuotePage();
  const contact = getContact();
  const forms = getForms();
  const phones = [contact.primaryPhone, contact.secondaryPhone].filter(Boolean);
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} crumbs={[{ label: page.title }]} />
      <div className="shell grid gap-x-16 gap-y-12 pb-16 lg:grid-cols-[1fr_320px]">
        <QuoteForm
          business={getGeneral().businessName}
          endpoint={forms.quoteEndpoint}
          email={contact.email}
          whatsapp={normaliseNumber(contact.whatsapp)}
          customerTypes={forms.customerTypes}
          products={getProducts().map(({ name, slug }) => ({ name, slug }))}
          services={getServices().map((s) => s.title)}
        />
        {phones.length > 0 && (
          <aside className="self-start rounded-tile bg-tile p-7">
            <h2 className="text-xl font-bold">Prefer to call?</h2>
            <ul className="mt-3 text-lg font-medium">
              {phones.map((p) => (
                <li key={p}>
                  <a href={`tel:${p}`} className="inline-block py-1.5 hover:text-blue hover:underline">
                    {formatPhone(p)}
                  </a>
                </li>
              ))}
            </ul>
            {contact.address && <p className="mt-3 text-muted">{contact.address}</p>}
          </aside>
        )}
      </div>
    </>
  );
}
