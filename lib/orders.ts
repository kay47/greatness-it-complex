// Rules shared by the cart page, the server and the admin.

import { type Choice, choiceLabel, conditionLabel } from "./options.ts";

export const ORDER_STATUSES = ["New", "Confirmed", "Completed", "Cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderLine = Choice & { slug: string; quantity: number };
/** `price` is null when the shop confirms it in the reply. */
export type OrderItem = OrderLine & { name: string; price: number | null; sku?: string; condition?: string };
export type Customer = {
  name: string;
  phone: string;
  delivery: "collect" | "deliver";
  address: string;
  note: string;
};
export type Order = Customer & { id: string; createdAt: string; status: OrderStatus; items: OrderItem[] };

export const MAX_QUANTITY = 999;
export const MAX_LINES = 50;
const LIMITS = { name: 80, phone: 30, address: 300, note: 500 };

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export function readCustomer(raw: unknown): Customer {
  const data = (raw ?? {}) as Record<string, unknown>;
  return {
    name: text(data.name, LIMITS.name),
    phone: text(data.phone, LIMITS.phone),
    delivery: data.delivery === "deliver" ? "deliver" : "collect",
    address: data.delivery === "deliver" ? text(data.address, LIMITS.address) : "",
    note: text(data.note, LIMITS.note),
  };
}

export function validateCustomer(c: Customer): Partial<Record<keyof Customer, string>> {
  const errors: Partial<Record<keyof Customer, string>> = {};
  if (!c.name) errors.name = "Enter your name.";
  const digits = c.phone.replace(/\D/g, "").length;
  if (digits < 9 || digits > 15) errors.phone = "Enter your full phone number.";
  if (c.delivery === "deliver" && !c.address) errors.address = "Enter where we should deliver to.";
  return errors;
}

/** Keeps valid lines only and joins repeated products. Anything else is dropped. */
export function readLines(raw: unknown): OrderLine[] {
  if (!Array.isArray(raw)) return [];
  const lines = new Map<string, OrderLine>();
  for (const line of raw.slice(0, MAX_LINES) as Partial<OrderLine>[]) {
    if (typeof line?.slug !== "string" || !Number.isInteger(line.quantity) || line.quantity! < 1) continue;
    const version = text(line.version, 80);
    const colour = text(line.colour, 80);
    const clean: OrderLine = { slug: line.slug, ...(version && { version }), ...(colour && { colour }), quantity: line.quantity! };
    const key = lineKey(clean);
    clean.quantity = Math.min(MAX_QUANTITY, (lines.get(key)?.quantity ?? 0) + clean.quantity);
    lines.set(key, clean);
  }
  return [...lines.values()];
}

/** The same product in another size or colour is another line. */
export const lineKey = (l: Choice & { slug: string }) => JSON.stringify([l.slug, l.version ?? "", l.colour ?? ""]);

/** Such as "iPhone Pro (UK used, 256GB, Black)". */
export const itemName = (i: Choice & { name: string; condition?: string }) => {
  const details = [conditionLabel(i.condition), choiceLabel(i)].filter(Boolean).join(", ");
  return i.name + (details ? ` (${details})` : "");
};

/** The total of priced items, and whether some prices are still to be confirmed. */
export const orderTotal = (items: Pick<OrderItem, "price" | "quantity">[]) => ({
  total: items.reduce((sum, i) => sum + (i.price ?? 0) * i.quantity, 0),
  unpriced: items.some((i) => i.price === null),
});

export function orderMessage(
  business: string,
  order: Customer & { id?: string; items: OrderItem[] },
  formatPrice: (price: number) => string,
): string {
  const { total, unpriced } = orderTotal(order.items);
  const lines = order.items.map(
    (i) => `${i.quantity} x ${itemName(i)}: ${i.price === null ? "price to be confirmed" : formatPrice(i.price * i.quantity)}`,
  );
  return [
    `Hello ${business}, I would like to place an order.`,
    "",
    ...(order.id ? [`Order number: ${order.id}`, ""] : []),
    ...lines,
    ...(total > 0 ? ["", `${unpriced ? "Total so far" : "Total"}: ${formatPrice(total)}`] : []),
    "",
    `Name: ${order.name}`,
    `Phone: ${order.phone}`,
    order.delivery === "deliver" ? `Deliver to: ${order.address}` : "I will collect from the shop.",
    ...(order.note ? [`Note: ${order.note}`] : []),
  ].join("\n");
}

const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** Such as 261220-7KM4: the date, then letters that are hard to misread. */
export function newOrderId(now: Date): string {
  const random = crypto.getRandomValues(new Uint8Array(4));
  return `${now.toISOString().slice(2, 10).replace(/-/g, "")}-${[...random].map((n) => LETTERS[n % LETTERS.length]).join("")}`;
}
export const isOrderId = (id: string) => /^\d{6}-[A-Z0-9]{4}$/.test(id);
