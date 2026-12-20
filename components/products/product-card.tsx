import Link from "next/link";
import { AddToCart } from "@/components/cart/add-to-cart";
import { Picture } from "@/components/ui/picture";
import { formatPrice } from "@/lib/format";
import type { ProductSummary } from "@/lib/types";

/** The grid that product cards sit in, outside the catalogue. */
export const productGrid = "grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 xl:grid-cols-5";

export function ProductCard({ product: p }: { product: ProductSummary }) {
  const href = `/products/${p.slug}`;
  return (
    <article className="group flex h-full flex-col text-center">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-square overflow-hidden rounded-tile bg-tile">
        <Picture src={p.image} alt="" sizes="(min-width: 1024px) 240px, (min-width: 640px) 33vw, 50vw" />
        {p.label && (
          <span className="absolute left-2 top-2 rounded-full bg-orange px-2.5 py-0.5 text-xs font-semibold">{p.label}</span>
        )}
      </Link>
      <h3 className="mt-2.5 font-sans text-[0.95rem] font-semibold tracking-normal">
        <Link href={href} className="inline-block py-0.5 hover:text-blue">
          {p.name}
        </Link>
      </h3>
      <p className="mb-2.5 text-sm text-muted">{p.price !== null ? formatPrice(p.price) : "Price on request"}</p>
      <div className="mt-auto">
        <AddToCart product={p} />
      </div>
    </article>
  );
}
