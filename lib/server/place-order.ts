import type { Availability } from "../types.ts";
import { newOrderId, type Order, readCustomer, readLines, validateCustomer } from "../orders.ts";
import { orderStore } from "./order-store.ts";

export type Sellable = { slug: string; name: string; price: number | null; availability: Availability };

export class OrderError extends Error {}

/** Names and prices come from the shop's own files, never from the browser. */
export async function placeOrder(body: unknown, products: Sellable[]): Promise<Order> {
  const raw = (body ?? {}) as Record<string, unknown>;
  const customer = readCustomer(raw.customer);
  const problem = Object.values(validateCustomer(customer))[0];
  if (problem) throw new OrderError(problem);

  const items = readLines(raw.items).map(({ slug, quantity }) => {
    const product = products.find((p) => p.slug === slug);
    if (!product) throw new OrderError("Something in your cart is no longer sold. Refresh the page and try again.");
    if (product.availability === "out-of-stock") throw new OrderError(`${product.name} is out of stock. Remove it to continue.`);
    return { slug, name: product.name, price: product.price, quantity };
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
