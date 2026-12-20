import type { Availability } from "../types.ts";
import { type Colour, resolveChoice, type Version } from "../options.ts";
import { itemName, newOrderId, type Order, readCustomer, readLines, validateCustomer } from "../orders.ts";
import { orderStore } from "./order-store.ts";

export type Sellable = {
  slug: string;
  name: string;
  price: number | null;
  sku: string;
  versions: Version[];
  colours: Colour[];
  availability: Availability;
  condition?: string;
};

export class OrderError extends Error {}

/** Names and prices come from the shop's own files, never from the browser. */
export async function placeOrder(body: unknown, products: Sellable[]): Promise<Order> {
  const raw = (body ?? {}) as Record<string, unknown>;
  const customer = readCustomer(raw.customer);
  const problem = Object.values(validateCustomer(customer))[0];
  if (problem) throw new OrderError(problem);

  const items = readLines(raw.items).map((line) => {
    const product = products.find((p) => p.slug === line.slug);
    const choice = product && resolveChoice(product, line);
    if (!choice) throw new OrderError("Something in your cart is no longer sold. Refresh the page and try again.");
    const item = {
      ...line,
      name: product.name,
      price: choice.price,
      ...(choice.sku && { sku: choice.sku }),
      ...(product.condition && { condition: product.condition }),
    };
    if (choice.soldOut) throw new OrderError(`${itemName(item)} is out of stock. Remove it to continue.`);
    return item;
  });
  if (!items.length) throw new OrderError("Your cart is empty.");

  const store = orderStore();
  for (let attempt = 0; attempt < 5; attempt++) {
    const now = new Date();
    const order: Order = { id: newOrderId(now), createdAt: now.toISOString(), status: "New", ...customer, items };
    if (await store.create(order.id, order)) return order;
  }
  throw new Error("No free order number");
}
