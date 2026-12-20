import Link from "next/link";
import { AddToCart } from "@/components/cart/add-to-cart";
import { buttonClass } from "@/components/ui/button";
import { Picture } from "@/components/ui/picture";
import { formatRange } from "@/lib/format";
import { conditionLabel, needsChoice, priceRange } from "@/lib/options";
import type { ProductSummary } from "@/lib/types";

/** The grid that product cards sit in, outside the catalogue. */
export const productGrid = "grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3 sm:gap-x-3 lg:grid-cols-4 xl:grid-cols-5";

export function ProductCard({ product: p }: { product: ProductSummary }) {
  const href = `/products/${p.slug}`;
  const soldOut = p.availability === "out-of-stock";
  return (
    <article className="card-lift flex h-full flex-col rounded-tile bg-white p-1.5 pb-3 text-center">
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
      {conditionLabel(p.condition) && <p className="text-sm text-muted">{conditionLabel(p.condition)}</p>}
      <p className="text-sm font-semibold">{formatRange(priceRange(p))}</p>
      {p.colours.length > 0 && (
        <ul aria-label="Colours" className="mt-1.5 flex justify-center gap-1.5">
          {p.colours.slice(0, 6).map((c) => (
            <li key={c.name} title={c.name} className="size-3.5 rounded-full border border-ink/25" style={{ background: c.swatch }}>
              <span className="sr-only">{c.name}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-2.5">
        {needsChoice(p) && !soldOut ? (
          <Link href={href} aria-label={`Choose options for ${p.name}`} className={buttonClass("outline", "w-full px-3 text-sm")}>
            Choose options
          </Link>
        ) : (
          <AddToCart product={p} soldOut={soldOut} />
        )}
      </div>
    </article>
  );
}
