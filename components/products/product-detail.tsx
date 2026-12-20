"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { AddToCart } from "@/components/cart/add-to-cart";
import { WhatsappIcon } from "@/components/ui/icons";
import { Picture } from "@/components/ui/picture";
import { formatPrice, formatRange } from "@/lib/format";
import { conditionLabel, priceRange, resolveChoice } from "@/lib/options";
import type { Product } from "@/lib/types";

const availability = {
  ask: "Ask us whether this is in stock today.",
  "in-stock": "In stock",
  "out-of-stock": "Out of stock",
  "pre-order": "Available to pre-order",
};

type Props = {
  product: Product;
  /** Shown above the name. */
  breadcrumbs: React.ReactNode;
  descriptionHtml: string;
  whatsapp: string;
};

export function ProductDetail({ product, breadcrumbs, descriptionHtml, whatsapp }: Props) {
  const { versions, colours } = product;
  const images = [...new Set([product.image, ...product.gallery, ...colours.map((c) => c.image).filter(Boolean)])];
  const [shown, setShown] = useState(0);
  const [version, setVersion] = useState((versions.find((v) => v.available) ?? versions[0])?.name);
  const [colour, setColour] = useState((colours.find((c) => c.available) ?? colours[0])?.name);

  const choice = { version, colour };
  const result = resolveChoice(product, choice);
  const price = result?.price ?? null;
  const arrow = "absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white shadow-md hover:bg-tile";

  return (
    <div className="grid gap-x-12 gap-y-5 pt-4 md:grid-cols-2 lg:gap-x-[72px]">
      <section aria-label="Pictures" className="min-w-0">
        <div className="relative aspect-square overflow-hidden rounded-tile bg-tile">
          <Picture src={images[shown]} alt={product.imageAlt} sizes="(min-width: 1220px) 560px, (min-width: 768px) 50vw, 100vw" eager />
          {product.label && (
            <span className="absolute left-3 top-3 rounded-full bg-orange px-3 py-1 text-sm font-semibold">{product.label}</span>
          )}
          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous picture"
                onClick={() => setShown((shown + images.length - 1) % images.length)}
                className={`${arrow} left-3`}
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Next picture"
                onClick={() => setShown((shown + 1) % images.length)}
                className={`${arrow} right-3`}
              >
                <ChevronRight aria-hidden="true" className="size-5" />
              </button>
            </>
          )}
        </div>
        {images.length > 1 && (
          <ul className="mt-2 flex gap-2 overflow-x-auto p-1">
            {images.map((src, i) => (
              <li key={src} className="shrink-0">
                <button
                  type="button"
                  aria-label={`Show picture ${i + 1} of ${images.length}`}
                  aria-pressed={i === shown}
                  onClick={() => setShown(i)}
                  className="relative block size-14 overflow-hidden rounded-field bg-tile aria-pressed:ring-2 aria-pressed:ring-navy"
                >
                  <Picture src={src} alt="" sizes="60px" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="max-w-md">
        {breadcrumbs}
        <h1 className="h-page mt-2">{product.name}</h1>
        <p aria-live="polite" className="mt-1.5 text-2xl font-semibold">
          {price !== null ? formatPrice(price) : formatRange(result ? null : priceRange(product))}
        </p>
        {conditionLabel(product.condition) && (
          <p className="mt-1.5 text-sm text-muted">
            Condition <span className="ml-1.5 font-medium text-ink">{conditionLabel(product.condition)}</span>
          </p>
        )}
        {product.shortDescription && <p className="mt-3">{product.shortDescription}</p>}
        {result?.sku && <p className="mt-3 text-sm text-muted">SKU: {result.sku}</p>}

        {versions.length > 0 && (
          <fieldset className="mt-5">
            <legend className="mb-2 text-sm text-muted">{product.versionLabel || "Option"}</legend>
            <div className="flex flex-wrap gap-2">
              {versions.map((v) => (
                <label
                  key={v.name}
                  className={`relative grid min-h-10 place-items-center rounded-full border border-line px-4 text-sm font-medium has-checked:border-ink has-checked:ring-1 has-checked:ring-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-orange ${v.available ? "cursor-pointer hover:border-ink" : "text-muted line-through"}`}
                >
                  <input
                    type="radio"
                    name="version"
                    checked={version === v.name}
                    disabled={!v.available}
                    onChange={() => setVersion(v.name)}
                    className="sr-only"
                  />
                  {v.name}
                  {!v.available && <span className="sr-only"> (out of stock)</span>}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {colours.length > 0 && (
          <fieldset className="mt-5">
            <legend className="mb-2 text-sm text-muted">
              Colour <span className="ml-1.5 text-ink">{colour}</span>
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {colours.map((c) => (
                <label
                  key={c.name}
                  title={c.available ? c.name : `${c.name}, out of stock`}
                  className={`relative grid size-10 place-items-center rounded-full border-2 border-transparent has-checked:border-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-orange ${c.available ? "cursor-pointer" : "opacity-30"}`}
                >
                  <input
                    type="radio"
                    name="colour"
                    checked={colour === c.name}
                    disabled={!c.available}
                    onChange={() => {
                      setColour(c.name);
                      if (c.image) setShown(images.indexOf(c.image));
                    }}
                    className="sr-only"
                  />
                  <span aria-hidden="true" className="size-7 rounded-full border border-ink/25" style={{ background: c.swatch }} />
                  <span className="sr-only">
                    {c.name}
                    {!c.available && " (out of stock)"}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className="mt-5">
          <AddToCart product={product} choice={choice} soldOut={!result || result.soldOut} withQuantity />
        </div>
        <p className="mt-2.5 text-sm text-muted">
          {availability[product.availability] ?? availability.ask}
          {price === null && " We confirm the price on WhatsApp before you pay."}
        </p>
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold text-whatsapp underline-offset-4 hover:underline"
          >
            <WhatsappIcon /> Ask a question on WhatsApp
          </a>
        )}

        {product.description && (
          <Details title="Description" open>
            <div className="prose" dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
          </Details>
        )}
        {product.specifications.length > 0 && (
          <Details title="Specifications" open>
            <dl className="divide-y divide-line">
              {product.specifications.map((s, i) => (
                <div key={i} className="grid grid-cols-[2fr_3fr] gap-4 py-2">
                  <dt className="text-muted">{s.name}</dt>
                  <dd className="font-medium">{s.value}</dd>
                </div>
              ))}
            </dl>
          </Details>
        )}
        {product.packaging.length > 0 && (
          <Details title="Available packaging">
            <ul className="list-inside list-disc">
              {product.packaging.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Details>
        )}
      </div>
    </div>
  );
}

function Details({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group mt-3 border-t border-line pt-1">
      <summary className="flex min-h-11 list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <Plus aria-hidden="true" className="size-4 transition-transform group-open:rotate-45" />
      </summary>
      <div className="pb-3 text-[0.95rem]">{children}</div>
    </details>
  );
}
