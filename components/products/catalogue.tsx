"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import type { ProductSummary } from "@/lib/types";
import { ProductCard } from "./product-card";

const PAGE_SIZE = 12;
type Option = { value: string; label: string };
const EMPTY = { query: "", category: "", type: "", featured: false };
type Filters = typeof EMPTY;

const sorters: Record<string, (a: ProductSummary, b: ProductSummary) => number> = {
  featured: (a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name),
  name: (a, b) => a.name.localeCompare(b.name),
  "name-desc": (a, b) => b.name.localeCompare(a.name),
  // Products without a price go last.
  price: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity) || a.name.localeCompare(b.name),
};

function matches(p: ProductSummary, f: Filters) {
  if (f.category && p.category !== f.category) return false;
  if (f.type && p.productType !== f.type) return false;
  if (f.featured && !p.featured) return false;
  const text = `${p.name} ${p.shortDescription} ${p.productType} ${p.categoryName}`.toLowerCase();
  // "laptops" should find "laptop".
  return f.query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word) || (word.length > 3 && word.endsWith("s") && text.includes(word.slice(0, -1))));
}

/** Applies ?q= from the header search, including when the catalogue is already open. */
function SearchFromUrl({ onQuery }: { onQuery: (query: string) => void }) {
  const query = useSearchParams().get("q");
  useEffect(() => {
    if (query !== null) onQuery(query);
  }, [query, onQuery]);
  return null;
}

const field = "h-12 w-full rounded-field border border-line bg-white px-3.5";

function Select(props: { label: string; value: string; options: Option[]; any?: string; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{props.label}</span>
      <select value={props.value} onChange={(e) => props.onChange(e.target.value)} className={field}>
        {props.any && <option value="">{props.any}</option>}
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Search, filters and product grid. Leave out `categories` on a category page. */
export function Catalogue({ products, categories }: { products: ProductSummary[]; categories?: Option[] }) {
  const [filters, setFilters] = useState(EMPTY);
  const [sort, setSort] = useState("featured");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const set = (change: Partial<Filters>) => {
    setFilters((current) => ({ ...current, ...change }));
    setLimit(PAGE_SIZE);
  };
  const [applyQuery] = useState(() => (query: string) => {
    setFilters({ ...EMPTY, query });
    setLimit(PAGE_SIZE);
  });

  const inCategory = filters.category ? products.filter((p) => p.category === filters.category) : products;
  const types = [...new Set(inCategory.map((p) => p.productType).filter(Boolean))].sort();
  const results = useMemo(
    () => products.filter((p) => matches(p, filters)).sort(sorters[sort]),
    [products, filters, sort],
  );
  const filtered = Boolean(filters.query || filters.category || filters.type || filters.featured);
  const sortOptions = [
    { value: "featured", label: "Featured first" },
    { value: "name", label: "Name, A to Z" },
    { value: "name-desc", label: "Name, Z to A" },
    ...(products.some((p) => p.price !== null) ? [{ value: "price", label: "Price, lowest first" }] : []),
  ];

  return (
    <section aria-label="Products" className="shell pb-16">
      <Suspense>
        <SearchFromUrl onQuery={applyQuery} />
      </Suspense>
      <div className="grid grid-cols-2 items-end gap-3 rounded-tile border border-line p-4 sm:p-5 lg:flex lg:gap-4">
        <div className="col-span-2 lg:flex-[2]">
          <label htmlFor="catalogue-search" className="mb-1.5 block text-sm font-medium">
            Search
          </label>
          <div className="relative">
            <Search aria-hidden="true" className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" />
            <input
              id="catalogue-search"
              type="search"
              value={filters.query}
              onChange={(e) => set({ query: e.target.value })}
              placeholder="Name, type or category"
              className={`${field} pl-11 placeholder:text-muted`}
            />
          </div>
        </div>
        {categories && (
          <div className="lg:flex-1">
            <Select
              label="Category"
              any="All categories"
              value={filters.category}
              options={categories}
              onChange={(category) => set({ category, type: "" })}
            />
          </div>
        )}
        <div className="lg:flex-1">
          <Select
            label="Type"
            any="All types"
            value={filters.type}
            options={types.map((t) => ({ value: t, label: t }))}
            onChange={(type) => set({ type })}
          />
        </div>
        <div className="lg:flex-1">
          <Select label="Sort by" value={sort} options={sortOptions} onChange={setSort} />
        </div>
        <label className={`flex h-12 items-center gap-2.5 whitespace-nowrap font-medium ${categories ? "" : "col-span-2"}`}>
          <input
            type="checkbox"
            checked={filters.featured}
            onChange={(e) => set({ featured: e.target.checked })}
            className="size-5 accent-navy"
          />
          Featured only
        </label>
      </div>

      <div className="flex min-h-16 items-center justify-between gap-4 py-2">
        <p role="status" className="text-muted">
          {results.length} {results.length === 1 ? "product" : "products"}
        </p>
        {filtered && (
          <button type="button" onClick={() => set(EMPTY)} className="min-h-11 font-semibold text-blue underline-offset-4 hover:underline">
            Clear filters
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
          {results.slice(0, limit).map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-tile bg-tile px-6 py-14 text-center">
          <h2 className="text-2xl font-bold">{filtered ? "No products match" : "No products here yet"}</h2>
          <p className="mx-auto mt-2 max-w-md text-muted">
            {filtered
              ? "Try a shorter search or clear the filters. We may still have it in the shop, so you can also ask us."
              : "Tell us what you are looking for and we will let you know if we have it."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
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
        <div className="mt-10 text-center">
          <button type="button" onClick={() => setLimit(limit + PAGE_SIZE)} className={buttonClass("navy")}>
            Show more products
          </button>
        </div>
      )}
    </section>
  );
}
