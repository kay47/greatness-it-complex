import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { PageHeader } from "@/components/ui/page-header";
import { getContact, getGeneral } from "@/lib/content";
import { getProducts, summarise } from "@/lib/products";

export const generateMetadata = (): Metadata => ({
  title: `Your cart | ${getGeneral().businessName}`,
  robots: { index: false, follow: true },
});

export default function CartPage() {
  const contact = getContact();
  return (
    <>
      <PageHeader title="Your cart" crumbs={[{ label: "Cart" }]} />
      <div id="cart" className="shell pb-14">
        <CartView
          products={summarise(getProducts())}
          business={getGeneral().businessName}
          whatsapp={contact.whatsapp}
          address={contact.address}
        />
      </div>
    </>
  );
}
