import Link from "next/link";
import { WhatsappIcon } from "@/components/ui/icons";
import { Picture } from "@/components/ui/picture";
import { formatPrice } from "@/lib/format";
import type { ProductSummary } from "@/lib/types";

export function ProductCard({ product: p }: { product: ProductSummary }) {
  const href = `/products/${p.slug}`;
  return (
    <article className="flex h-full flex-col">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-square overflow-hidden rounded-tile bg-tile">
        <Picture src={p.image} alt="" sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" />
        {p.label && (
          <span className="absolute left-3 top-3 rounded-full bg-orange px-3 py-1 text-sm font-semibold">{p.label}</span>
        )}
      </Link>
      <p className="mt-4 text-sm text-muted">{p.categoryName}</p>
      <h3 className="mt-0.5 text-base font-bold sm:text-lg">
        <Link href={href} className="inline-block py-0.5 hover:text-blue">
          {p.name}
        </Link>
      </h3>
      <p className="mt-1 text-[0.95rem] leading-snug text-muted">{p.shortDescription}</p>
      <p className="mb-3 mt-1.5 font-semibold">
        {p.price !== null ? (
          formatPrice(p.price)
        ) : (
          <Link href={`/quote?product=${p.slug}`} className="inline-block py-1 text-blue underline-offset-4 hover:underline">
            Request a quote
          </Link>
        )}
      </p>
      <div className="mt-auto flex gap-2">
        <Link
          href={href}
          aria-label={`View details of ${p.name}`}
          className="grid min-h-11 flex-1 place-items-center rounded-full bg-tile px-3 text-[0.95rem] font-semibold transition-colors hover:bg-navy hover:text-white"
        >
          View details
        </Link>
        {p.whatsappHref && (
          <a
            href={p.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ask about ${p.name} on WhatsApp`}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-tile text-whatsapp transition-colors hover:bg-whatsapp hover:text-white"
          >
            <WhatsappIcon />
          </a>
        )}
      </div>
    </article>
  );
}
