import type { Metadata, Viewport } from "next";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/red-hat-text";
import "./globals.css";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { JsonLd } from "@/components/ui/json-ld";
import { WhatsappIcon } from "@/components/ui/icons";
import { getCategories } from "@/lib/categories";
import { getAnnouncement, getContact, getGeneral, getNavigation } from "@/lib/content";
import { organizationJsonLd, pageMetadata, siteUrl } from "@/lib/seo";
import { messages, whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { metadataBase: new URL(siteUrl()), ...pageMetadata({ path: "/" }) };
export const viewport: Viewport = { themeColor: "#052c74" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const general = getGeneral();
  const navigation = getNavigation();
  const whatsapp = whatsappLink(getContact().whatsapp, messages.general(general.businessName));

  return (
    <html lang="en-GH">
      <body>
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-orange px-5 py-3 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <AnnouncementBar announcement={getAnnouncement()} />
        <Header
          businessName={general.businessName}
          logoMark={general.logoMark}
          menu={navigation.menu}
          quoteLabel={navigation.quoteLabel}
          whatsapp={whatsapp}
          categories={getCategories().map(({ name, slug, image, shortDescription }) => ({
            name,
            slug,
            image,
            shortDescription,
          }))}
        />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            className="fixed bottom-4 right-4 z-30 grid size-14 place-items-center rounded-full bg-whatsapp text-white shadow-lg shadow-navy-deep/25 hover:bg-[#0b6437] sm:bottom-6 sm:right-6"
          >
            <WhatsappIcon className="size-7" />
          </a>
        )}
        <JsonLd data={organizationJsonLd()} />
      </body>
    </html>
  );
}
