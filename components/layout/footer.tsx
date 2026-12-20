import Image from "next/image";
import Link from "next/link";
import { SocialLinks } from "@/components/ui/icons";
import { getCategories } from "@/lib/categories";
import { getContact, getGeneral, getNavigation, getSocialLinks } from "@/lib/content";
import { formatPhone } from "@/lib/format";
import { messages, whatsappLink } from "@/lib/whatsapp";

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-base font-bold tracking-normal">{title}</h2>
      <ul className="mt-3 text-white/80 [&_a]:inline-block text-sm [&_a]:py-1.5 [&_a:hover]:text-white [&_a:hover]:underline">
        {children}
      </ul>
    </div>
  );
}

export function Footer() {
  const general = getGeneral();
  const contact = getContact();
  const navigation = getNavigation();
  const whatsapp = whatsappLink(contact.whatsapp, messages.general(general.businessName));
  const year = new Date().getFullYear();

  return (
    <footer className="pb-24 pt-6 sm:pb-8">
      <div className="px-2 sm:px-4">
        <div className="mx-auto max-w-[1260px] rounded-tile bg-navy-deep px-5 py-8 text-white sm:px-8 lg:py-10">
          <div className="grid gap-7 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
            <div className="sm:col-span-3 lg:col-span-1">
              {general.logoLight ? (
                <Image src={general.logoLight} alt={general.businessName} width={1180} height={716} className="h-20 w-auto" />
              ) : (
                <p className="font-display text-2xl font-extrabold">{general.businessName}</p>
              )}
              <p className="mt-4 max-w-sm text-sm text-white/80">{general.description}</p>
              <SocialLinks links={getSocialLinks()} className="mt-5" />
            </div>
            <Column title="Quick links">
              {navigation.footerLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </Column>
            <Column title="Products">
              {getCategories().map((c) => (
                <li key={c.slug}>
                  <Link href={`/categories/${c.slug}`}>{c.name}</Link>
                </li>
              ))}
            </Column>
            <Column title="Contact">
              {[contact.primaryPhone, contact.secondaryPhone].filter(Boolean).map((phone) => (
                <li key={phone}>
                  <a href={`tel:${phone}`}>{formatPhone(phone)}</a>
                </li>
              ))}
              {whatsapp && (
                <li>
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                </li>
              )}
              {contact.email && (
                <li>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </li>
              )}
              {contact.address && <li className="py-1.5">{contact.address}</li>}
            </Column>
          </div>
        </div>
      </div>
      <div className="shell flex flex-wrap gap-x-6 gap-y-1 pt-5 text-sm text-muted">
        <p className="py-1.5">
          © {year} {general.copyright}
        </p>
        {navigation.legalLinks.map((l) => (
          <Link key={l.href} href={l.href} className="py-1.5 hover:text-ink hover:underline">
            {l.label}
          </Link>
        ))}
      </div>
    </footer>
  );
}
