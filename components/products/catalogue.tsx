"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { conditionLabel, priceRange } from "@/lib/options";
import type { ProductSummary } from "@/lib/types";
import { ProductCard } from "./product-card";

const PAGE_SIZE = 24;
type Choice = { value: string; label: string; count: number };
type Filters = { query: string; category: string[]; type: string[]; stock: string[]; condition: string[]; featured: boolean; from: string; to: string };
const EMPTY: Filters = { query: "", category: [], type: [], stock: [], condition: [], featured: false, from: "", to: "" };

const STOCK: Record<ProductSummary["availability"], string> = {
  "in-stock": "In stock",
  "pre-order": "Pre-order",
  ask: "Ask for availability",
  "out-of-stock": "Out of stock",
};

const sorters: Record<string, (a: ProductSummary, b: ProductSummary) => number> = {
  featured: (a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name),
  name: (a, b) => a.name.localeCompare(b.name),
  "name-desc": (a, b) => b.name.localeCompare(a.name),
  // Products without a price go last.
  price: (a, b) => (priceRange(a)?.from ?? Infinity) - (priceRange(b)?.from ?? Infinity) || a.name.localeCompare(b.name),
  "price-desc": (a, b) => (priceRange(b)?.to ?? -1) - (priceRange(a)?.to ?? -1) || a.name.localeCompare(b.name),
};

function matches(p: ProductSummary, f: Filters) {
  if (f.category.length && !f.category.includes(p.category)) return false;
  if (f.type.length && !f.type.includes(p.productType)) return false;
  if (f.stock.length && !f.stock.includes(p.availability)) return false;
  if (f.condition.length && !f.condition.includes(p.condition)) return false;
  if (f.featured && !p.featured) return false;
  const range = priceRange(p);
  if (f.from && (!range || range.to < Number(f.from))) return false;
  if (f.to && (!range || range.from > Number(f.to))) return false;
  const text = `${p.name} ${p.shortDescription} ${p.productType} ${p.categoryName} ${conditionLabel(p.condition)}`.toLowerCase();
  // "laptops" should find "laptop".
  return f.query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word) || (word.length > 3 && word.endsWith("s") && text.includes(word.slice(0, -1))));
}

/** Lists the values that products have, with how many have each. */
function choices(products: ProductSummary[], value: (p: ProductSummary) => string, label: (p: ProductSummary) => string): Choice[] {
  const found = new Map<string, Choice>();
  for (const p of products) {
    const key = value(p);
    if (!key) continue;
    const choice = found.get(key) ?? { value: key, label: label(p), count: 0 };
    found.set(key, { ...choice, count: choice.count + 1 });
  }
  return [...found.values()].sort((a, b) => a.label.localeCompare(b.label));
}

/** Applies ?q= from the header search, including when the catalogue is already open. */
function SearchFromUrl({ onQuery }: { onQuery: (query: string) => void }) {
  const query = useSearchParams().get("q");
  useEffect(() => {
    if (query !== null) onQuery(query);
  }, [query, onQuery]);
  return null;
}

const group = "border-b border-line pb-4";
const legend = "mb-1.5 text-sm font-semibold";
const small = "h-10 w-full min-w-0 rounded-field border border-[#8d99b3] bg-white px-3 text-sm";

function Checks(props: { title: string; options: Choice[]; chosen: string[]; onChange: (chosen: string[]) => void }) {
  const { title, options, chosen, onChange } = props;
  // One choice cannot narrow anything down.
  if (options.length < 2) return null;
  return (
    <fieldset className={group}>
      <legend className={legend}>{title}</legend>
      {options.map((o) => (
        <label key={o.value} className="flex min-h-8 items-center gap-2.5 text-sm">
          <input
            type="checkbox"
            checked={chosen.includes(o.value)}
            onChange={(e) => onChange(e.target.checked ? [...chosen, o.value] : chosen.filter((v) => v !== o.value))}
            className="size-4 shrink-0 accent-navy"
          />
          {o.label} <span className="text-muted">({o.count})</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Filters beside the product grid. Leave out `byCategory` on a category page. */
export function Catalogue({ products, byCategory }: { products: ProductSummary[]; byCategory?: boolean }) {
  const [filters, setFilters] = useState(EMPTY);
  const [sort, setSort] = useState("featured");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [open, setOpen] = useState(false);

  const set = (change: Partial<Filters>) => {
    setFilters((current) => ({ ...current, ...change }));
    setLimit(PAGE_SIZE);
  };
  const [applyQuery] = useState(() => (query: string) => {
    setFilters({ ...EMPTY, query });
    setLimit(PAGE_SIZE);
  });

  const results = useMemo(
    () => products.filter((p) => matches(p, filters)).sort(sorters[sort]),
    [products, filters, sort],
  );
  const filtered = JSON.stringify(filters) !== JSON.stringify(EMPTY);
  const priced = products.some((p) => priceRange(p));

  return (
    <section aria-label="Products" className="shell pb-14">
      <Suspense>
        <SearchFromUrl onQuery={applyQuery} />
      </Suspense>
      <div className="mb-4 flex min-h-12 items-center justify-between gap-4 border-y border-line py-1 text-sm">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="filters"
          onClick={() => setOpen(!open)}
          className="inline-flex min-h-11 items-center gap-2 font-semibold lg:hidden"
        >
          <SlidersHorizontal aria-hidden="true" className="size-4" /> Filters
        </button>
        <p role="status" className="text-muted">
          {results.length} {results.length === 1 ? "product" : "products"}
        </p>
        <label className="flex items-center gap-2">
          <span className="hidden text-muted sm:inline">Sort by</span>
          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-10 rounded-field bg-white font-semibold"
          >
            <option value="featured">Featured</option>
            <option value="name">Name, A to Z</option>
            <option value="name-desc">Name, Z to A</option>
            {priced && <option value="price">Price, low to high</option>}
            {priced && <option value="price-desc">Price, high to low</option>}
          </select>
        </label>
      </div>

      <div className="grid gap-x-9 lg:grid-cols-[200px_1fr]">
        <div id="filters" className={`mb-6 space-y-4 lg:block ${open ? "" : "hidden"}`}>
          <label className={`block ${group}`}>
            <span className={`block ${legend}`}>Search</span>
            <input
              type="search"
              value={filters.query}
              onChange={(e) => set({ query: e.target.value })}
              placeholder="Product name"
              className={`${small} placeholder:text-muted`}
            />
          </label>
          {byCategory && (
            <Checks
              title="Category"
              options={choices(products, (p) => p.category, (p) => p.categoryName)}
              chosen={filters.category}
              onChange={(category) => set({ category })}
            />
          )}
          <Checks
            title="Type"
            options={choices(products, (p) => p.productType, (p) => p.productType)}
            chosen={filters.type}
            onChange={(type) => set({ type })}
          />
          <Checks
            title="Condition"
            options={choices(products, (p) => p.condition, (p) => conditionLabel(p.condition))}
            chosen={filters.condition}
            onChange={(condition) => set({ condition })}
          />
          <Checks
            title="Availability"
            options={choices(products, (p) => p.availability, (p) => STOCK[p.availability])}
            chosen={filters.stock}
            onChange={(stock) => set({ stock })}
          />
          {priced && (
            <fieldset className={group}>
              <legend className={legend}>Price in GH₵</legend>
              <div className="flex items-center gap-2">
                {(["from", "to"] as const).map((end) => (
                  <input
                    key={end}
                    type="number"
                    min={0}
                    aria-label={end === "from" ? "Lowest price" : "Highest price"}
                    placeholder={end === "from" ? "From" : "To"}
                    value={filters[end]}
                    onChange={(e) => set({ [end]: e.target.value })}
                    className={`${small} placeholder:text-muted`}
                  />
                ))}
              </div>
            </fieldset>
          )}
          <label className="flex min-h-8 items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={filters.featured}
              onChange={(e) => set({ featured: e.target.checked })}
              className="size-4 shrink-0 accent-navy"
            />
            Featured only
          </label>
          {filtered && (
            <button type="button" onClick={() => set(EMPTY)} className={buttonClass("outline", "w-full text-sm")}>
              Clear all
            </button>
          )}
        </div>

        <div>
          {results.length > 0 ? (
            <ul className="grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3 sm:gap-x-3 xl:grid-cols-4">
              {results.slice(0, limit).map((p) => (
                <li key={p.slug} data-reveal="">
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-tile bg-tile px-6 py-10 text-center">
              <h2 className="text-xl font-bold">{filtered ? "No products match" : "No products here yet"}</h2>
              <p className="mx-auto mt-2 max-w-md text-muted">
                {filtered
                  ? "Try a shorter search or clear the filters. We may still have it in the shop, so you can also ask us."
                  : "Tell us what you are looking for and we will let you know if we have it."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {filtered && (
                  <button type="button" onClick={() => set(EMPTY)} className={buttonClass("navy")}>
                    Clear filters
                  </button>
                )}
                <Link href="/quote" className={buttonClass("outline")}>
                  Ask for a product
                </Link>
              </div>
            </div>
          )}
          {results.length > limit && (
            <div className="mt-9 text-center">
              <button type="button" onClick={() => setLimit(limit + PAGE_SIZE)} className={buttonClass("navy")}>
                Show more products
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
