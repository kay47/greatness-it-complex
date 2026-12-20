import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { priceRange, readColours, readVersions } from "../lib/options.ts";
import { isOrderId, newOrderId, orderMessage, orderTotal, readCustomer, readLines, validateCustomer } from "../lib/orders.ts";

const customer = { name: " Ama ", phone: "024 000 0000", delivery: "deliver", address: "Madina", note: "" };

const none = { sku: "", versions: [], colours: [] };

test("cart lines are cleaned and joined", () => {
  assert.deepEqual(
    readLines([
      { slug: "a", quantity: 2 },
      { slug: "a", quantity: 3 },
      { slug: "b", quantity: -1 },
      { slug: "c", quantity: 1.5 },
      { slug: 4, quantity: 1 },
      null,
      { slug: "d", quantity: 5000 },
    ]),
    [
      { slug: "a", quantity: 5 },
      { slug: "d", quantity: 999 },
    ],
  );
  assert.deepEqual(readLines("x"), []);
});

test("customer details are checked", () => {
  assert.deepEqual(validateCustomer(readCustomer(customer)), {});
  assert.deepEqual(Object.keys(validateCustomer(readCustomer({ delivery: "deliver", phone: "12" }))), ["name", "phone", "address"]);
  assert.equal(readCustomer({ ...customer, delivery: "collect" }).address, "");
  assert.equal(readCustomer({ ...customer, note: "x".repeat(900) }).note.length, 500);
});

test("the message shows totals and prices still to confirm", () => {
  const items = [
    { slug: "a", name: "iPhone", price: 100, quantity: 2 },
    { slug: "b", name: "Case", price: null, quantity: 1 },
  ];
  assert.deepEqual(orderTotal(items), { total: 200, unpriced: true });
  const message = orderMessage("Shop", { ...readCustomer(customer), id: "261220-ABCD", items }, (n) => `GHS${n}`);
  assert.match(message, /Order number: 261220-ABCD/);
  assert.match(message, /2 x iPhone: GHS200\n1 x Case: price to be confirmed/);
  assert.match(message, /Total so far: GHS200/);
  assert.match(message, /Name: Ama\nPhone: 024 000 0000\nDeliver to: Madina/);
});

test("sizes and colours set the price, and unknown or sold out ones are refused", async () => {
  process.env.ORDERS_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "orders-"));
  const { placeOrder } = await import("../lib/server/place-order.ts");
  const phone = {
    slug: "p",
    name: "Phone",
    price: 100,
    sku: "P",
    availability: "in-stock" as const,
    versions: readVersions([{ name: "256GB", price: 150, sku: "P-256" }, { name: "128GB" }, { name: "1TB", price: 9, available: false }, { name: "" }]),
    colours: readColours([{ name: "Black", swatch: "#000000" }, { name: "Red", swatch: "javascript:x" }, { name: "Red" }]),
  };
  assert.deepEqual(priceRange(phone), { from: 9, to: 150 });
  assert.equal(priceRange({ price: null, versions: [] }), null);
  assert.deepEqual(phone.colours.map((c) => c.swatch), ["#000000", "#cccccc"]);
  const buy = (...items: object[]) => placeOrder({ customer, items: items.map((i) => ({ slug: "p", quantity: 1, ...i })) }, [phone]);
  const order = await buy({ version: "256GB", colour: "Black" }, { version: "256GB", colour: "Black" }, { version: "128GB", colour: "Red" });
  assert.deepEqual(order.items.map((i) => [i.version, i.colour, i.price, i.sku, i.quantity]), [
    ["256GB", "Black", 150, "P-256", 2],
    ["128GB", "Red", 100, "P", 1],
  ]);
  assert.match(orderMessage("Shop", order, String), /2 x Phone \(256GB, Black\): 300/);
  await assert.rejects(buy({ version: "1TB", colour: "Black" }), /Phone \(1TB, Black\) is out of stock/);
  await assert.rejects(buy({ version: "2TB", colour: "Black" }), /no longer sold/);
  await assert.rejects(buy({ colour: "Black" }), /no longer sold/);
  fs.rmSync(process.env.ORDERS_DIR, { recursive: true });
});

test("order numbers start with the date and cannot be used as a path", () => {
  const id = newOrderId(new Date("2026-12-20T10:00:00Z"));
  assert.ok(id.startsWith("261220-") && isOrderId(id));
  assert.ok(!isOrderId("../261220-ABCD"));
});

test("orders use the shop's prices and are stored, updated and listed", async () => {
  process.env.ORDERS_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "orders-"));
  const { placeOrder } = await import("../lib/server/place-order.ts");
  const { listOrders, orderStore } = await import("../lib/server/order-store.ts");
  const products = [
    { ...none, slug: "a", name: "iPhone", price: 100, availability: "in-stock" as const },
    { ...none, slug: "u", name: "iPhone", price: 60, availability: "in-stock" as const, condition: "uk-used" },
    { ...none, slug: "b", name: "Old phone", price: 5, availability: "out-of-stock" as const },
  ];
  const order = await placeOrder({ customer, items: [{ slug: "a", quantity: 2, price: 1, name: "Cheap" }] }, products);
  assert.deepEqual(order.items, [{ slug: "a", name: "iPhone", price: 100, quantity: 2 }]);
  const used = await placeOrder({ customer, items: [{ slug: "u", quantity: 1, condition: "new" }] }, products);
  assert.match(orderMessage("Shop", used, String), /1 x iPhone \(UK used\): 60/);
  await orderStore().remove(used.id);
  await assert.rejects(placeOrder({ customer, items: [{ slug: "b", quantity: 1 }] }, products), /out of stock/);
  await assert.rejects(placeOrder({ customer, items: [{ slug: "zzz", quantity: 1 }] }, products), /no longer sold/);
  await assert.rejects(placeOrder({ customer, items: [] }, products), /empty/);
  await assert.rejects(placeOrder(null, products), /Enter your name/);

  assert.equal(await orderStore().create(order.id, order), false);
  await orderStore().put(order.id, { ...order, status: "Completed" });
  assert.deepEqual((await listOrders()).orders.map((o) => [o.id, o.status]), [[order.id, "Completed"]]);
  await orderStore().remove(order.id);
  assert.equal((await listOrders()).orders.length, 0);
  fs.rmSync(process.env.ORDERS_DIR, { recursive: true });
});

test("only someone who can change the shop's repository may read orders", async () => {
  const { refuseUnlessOwner } = await import("../lib/server/shop-owner.ts");
  const real = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    calls++;
    const key = (init.headers as Record<string, string>).Authorization;
    if (key.includes("owner")) return Response.json({ permissions: { push: true } });
    if (key.includes("stranger")) return Response.json({ permissions: { push: false, pull: true } });
    return Response.json({}, { status: 401 });
  }) as typeof fetch;
  const ask = async (key?: string) =>
    (await refuseUnlessOwner(new Request("http://x/", { headers: key ? { authorization: `Bearer ${key}` } : {} })))?.status ?? 200;
  try {
    assert.equal(await ask(), 401);
    assert.equal(calls, 0);
    assert.equal(await ask("expired-key-1"), 401);
    assert.equal(await ask("stranger-key-1"), 403);
    assert.equal(await ask("owner-key-123"), 200);
    assert.equal(await ask("owner-key-123"), 200);
    assert.equal(calls, 3);
  } finally {
    globalThis.fetch = real;
  }
});
