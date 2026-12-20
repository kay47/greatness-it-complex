// Sizes and colours a product comes in, and what each choice costs.
// Used by the product pages, the cart and the server that saves orders.

export type Version = { name: string; price: number | null; sku: string; available: boolean };
export type Colour = { name: string; swatch: string; image: string; available: boolean };
export type Choice = { version?: string; colour?: string };
export type Priced = { price: number | null; versions: Version[] };
type Sold = Priced & { sku: string; colours: Colour[]; availability: string };

export const CONDITIONS = { new: "New", "uk-used": "UK used", refurbished: "Refurbished" } as const;
export type Condition = keyof typeof CONDITIONS;
/** "" when the shop has not said, so nothing is shown. */
export const conditionLabel = (value: unknown): string =>
  typeof value === "string" && Object.hasOwn(CONDITIONS, value) ? CONDITIONS[value as Condition] : "";

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
export const readPrice = (value: unknown) => (typeof value === "number" && value > 0 ? value : null);

/** Drops entries without a name, and repeats of a name. */
function named<T extends { name: string }>(raw: unknown, read: (item: Record<string, unknown>) => T): T[] {
  const seen = new Set<string>();
  return (Array.isArray(raw) ? raw : [])
    .map((item) => read((item ?? {}) as Record<string, unknown>))
    .filter((item) => item.name && !seen.has(item.name) && seen.add(item.name));
}
export const readVersions = (raw: unknown) =>
  named<Version>(raw, (v) => ({ name: text(v.name), price: readPrice(v.price), sku: text(v.sku), available: v.available !== false }));
export const readColours = (raw: unknown) =>
  named<Colour>(raw, (c) => ({
    name: text(c.name),
    swatch: /^#[0-9a-f]{6}$/i.test(text(c.swatch)) ? text(c.swatch) : "#cccccc",
    image: text(c.image),
    available: c.available !== false,
  }));

/** Lowest and highest price, or null when none has been entered. A size without a price uses the product's. */
export function priceRange(p: Priced): { from: number; to: number } | null {
  const prices = (p.versions.length ? p.versions.map((v) => v.price ?? p.price) : [p.price]).filter((n) => n !== null);
  return prices.length ? { from: Math.min(...prices), to: Math.max(...prices) } : null;
}

export const needsChoice = (p: { versions: unknown[]; colours: unknown[] }) => p.versions.length + p.colours.length > 0;

/** What a choice costs and whether it can be bought. Null when the choice is incomplete or no longer offered. */
export function resolveChoice(p: Sold, choice: Choice): { price: number | null; sku: string; soldOut: boolean } | null {
  const version = p.versions.find((v) => v.name === choice.version);
  const colour = p.colours.find((c) => c.name === choice.colour);
  if (Boolean(p.versions.length || choice.version) !== Boolean(version)) return null;
  if (Boolean(p.colours.length || choice.colour) !== Boolean(colour)) return null;
  return {
    price: version?.price ?? p.price,
    sku: version?.sku || p.sku,
    soldOut: p.availability === "out-of-stock" || version?.available === false || colour?.available === false,
  };
}

export const choiceLabel = (c: Choice) => [c.version, c.colour].filter(Boolean).join(", ");
