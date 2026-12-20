"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { buttonClass } from "@/components/ui/button";
import { WhatsappIcon } from "@/components/ui/icons";
import { Picture } from "@/components/ui/picture";
import { clearCart, setQuantity, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { choiceLabel, conditionLabel, resolveChoice } from "@/lib/options";
import { type Customer, lineKey, type Order, orderMessage, orderTotal, readCustomer, validateCustomer } from "@/lib/orders";
import type { ProductSummary } from "@/lib/types";
import { whatsappLink } from "@/lib/whatsapp";
import { Quantity } from "./quantity";

type Props = { products: ProductSummary[]; business: string; whatsapp: string; address: string };
/** `id` is empty when the shop's list could not be reached. */
type Sent = { id: string; link: string };
const SENT = "greatness-last-order";

const input =
  "w-full rounded-field border border-[#8d99b3] bg-white px-3.5 py-2.5 aria-invalid:border-2 aria-invalid:border-[#b42318]";
const never = () => () => {};

/** Remembered for this tab, so the message is still there when the customer comes back from WhatsApp. */
function lastSent(): Sent | null {
  try {
    return JSON.parse(sessionStorage.getItem(SENT) ?? "null") as Sent | null;
  } catch {
    return null;
  }
}

export function CartView({ products, business, whatsapp, address }: Props) {
  const ready = useSyncExternalStore(never, () => true, () => false);
  const cart = useCart();
  const items = cart.flatMap((line) => {
    const product = products.find((p) => p.slug === line.slug);
    const choice = product && resolveChoice(product, line);
    if (!choice) return [];
    const colourImage = product.colours.find((c) => c.name === line.colour)?.image;
    const details = [conditionLabel(product.condition), choiceLabel(line)].filter(Boolean).join(", ");
    return [{ ...line, ...choice, name: product.name, condition: product.condition, details, image: colourImage || product.image, key: lineKey(line) }];
  });
  // Added before the shop changed the product's sizes or colours, or stopped selling it.
  const outdated = cart
    .map((line) => ({ key: lineKey(line), line, product: products.find((p) => p.slug === line.slug) }))
    .filter(({ line, product }) => !product || !resolveChoice(product, line));
  const [sent, setSent] = useState<Sent | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const [delivery, setDelivery] = useState<Customer["delivery"]>("collect");
  const [errors, setErrors] = useState<ReturnType<typeof validateCustomer>>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  if (!ready) return <p className="py-16 text-center text-muted">Opening your cart</p>;

  const done = sent ?? (cart.length ? null : lastSent());
  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-tile bg-tile px-6 py-10 text-center">
        <h2 className="h-section">{done.link ? "Press send in WhatsApp to finish" : "We have your order"}</h2>
        {done.id && (
          <p className="mt-3">
            Your order number is <strong>{done.id}</strong>.
          </p>
        )}
        <p className="mt-2 text-muted">
          {done.link
            ? "Your order is written out in WhatsApp. Send it, and we will reply to confirm the price and when you can have it."
            : "We will call you to confirm the price and when you can have it."}
          {!done.id && " We could not add it to our order list, so we will only see it if you send the message."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {done.link && (
            <a href={done.link} className={buttonClass("whatsapp")}>
              <WhatsappIcon /> Open WhatsApp
            </a>
          )}
          <Link href="/products" className={buttonClass("outline")}>
            Keep shopping
          </Link>
        </div>
      </div>
    );
  }

  if (!cart.length) {
    return (
      <div className="mx-auto max-w-xl rounded-tile bg-tile px-6 py-10 text-center">
        <h2 className="h-section">Your cart is empty</h2>
        <p className="mt-2 text-muted">Add what you want to buy, then send us the order on WhatsApp.</p>
        <Link href="/products" className={buttonClass("primary", "mt-6")}>
          Browse products
        </Link>
      </div>
    );
  }

  const outdatedList = outdated.length > 0 && (
    <section aria-labelledby="outdated" className="mb-6 rounded-tile border-l-4 border-orange bg-[#fff4e5] px-5 py-4">
      <h2 id="outdated" className="text-base font-bold">
        {outdated.length === 1 ? "One item needs your attention" : `${outdated.length} items need your attention`}
      </h2>
      <p className="text-sm">These are not part of your order yet.</p>
      <ul className="mt-2 divide-y divide-ink/10">
        {outdated.map(({ key, line, product }) => {
          const name = product?.name ?? line.slug.replace(/-/g, " ");
          return (
            <li key={key} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 py-2">
              <div>
                <p className="font-semibold">
                  {line.quantity} x {name}
                  {choiceLabel(line) && ` (${choiceLabel(line)})`}
                </p>
                <p className="text-sm">{product ? "The options have changed since you added this." : "We no longer sell this."}</p>
              </div>
              <div className="flex gap-4 text-sm font-semibold text-blue">
                {product && (
                  <Link href={`/products/${line.slug}`} className="py-2 underline-offset-4 hover:underline">
                    Choose options
                  </Link>
                )}
                <button
                  type="button"
                  aria-label={`Remove ${name}`}
                  onClick={() => setQuantity(key, 0)}
                  className="py-2 underline-offset-4 hover:underline"
                >
                  Remove
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );

  if (!items.length) {
    return (
      <div className="mx-auto max-w-2xl">
        {outdatedList}
        <Link href="/products" className={buttonClass("primary")}>
          Browse products
        </Link>
      </div>
    );
  }

  const { total, unpriced } = orderTotal(items);

  function finish(order: Customer & { id?: string; items: Order["items"] }) {
    const link = whatsappLink(whatsapp, orderMessage(business, order, formatPrice));
    const result = { id: order.id ?? "", link };
    try {
      sessionStorage.setItem(SENT, JSON.stringify(result));
    } catch {
      // Only used if the page is reloaded.
    }
    setSent(result);
    clearCart();
    // The same tab: phones block a new one when it opens after waiting for a reply.
    if (link) window.location.assign(link);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const customer = readCustomer(data);
    const found = validateCustomer(customer);
    setErrors(found);
    setProblem("");
    const first = Object.keys(found)[0];
    if (first) {
      (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setBusy(true);
    const lines = items.map(({ slug, version, colour, name, condition, price, quantity }) => ({ slug, version, colour, name, condition, price, quantity }));
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer, items: lines, website: data.website }),
        signal: AbortSignal.timeout(12_000),
      });
      const reply = (await response.json()) as { order?: Order; message?: string };
      if (reply.order) return finish(reply.order);
      if (response.status === 422) {
        setProblem(reply.message ?? "Check your order and try again.");
        setBusy(false);
        return;
      }
      throw new Error(reply.message);
    } catch {
      // Never lose a sale because the list is unavailable: WhatsApp still carries the whole order.
      if (whatsapp) return finish({ ...customer, items: lines });
      setProblem("Your order was not sent. Check your connection and try again.");
      setBusy(false);
    }
  }

  const error = (name: keyof Customer) =>
    errors[name] && (
      <span id={`${name}-error`} className="mt-1 block text-sm font-medium text-[#b42318]">
        {errors[name]}
      </span>
    );
  const invalid = (name: keyof Customer) =>
    errors[name] ? { "aria-invalid": true as const, "aria-describedby": `${name}-error` } : {};

  return (
    <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[1fr_360px]">
      <section aria-label="Your items">
        {outdatedList}
        <ul className="divide-y divide-line border-y border-line">
          {items.map((item) => (
            <li key={item.key} className="flex gap-4 py-4">
              <Link
                href={`/products/${item.slug}`}
                tabIndex={-1}
                aria-hidden="true"
                className="relative block size-20 shrink-0 overflow-hidden rounded-field bg-tile"
              >
                <Picture src={item.image} alt="" sizes="80px" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-5 gap-y-2">
                <div>
                  <h2 className="font-sans text-base font-semibold tracking-normal">
                    <Link href={`/products/${item.slug}`} className="hover:text-blue">
                      {item.name}
                    </Link>
                  </h2>
                  {item.details && <p className="text-sm">{item.details}</p>}
                  <p className="text-sm text-muted">{item.price === null ? "Price confirmed on WhatsApp" : formatPrice(item.price)}</p>
                  {item.soldOut && <p className="text-sm font-medium text-[#b42318]">Out of stock</p>}
                </div>
                <div className="flex items-center gap-3">
                  <Quantity value={item.quantity} label={item.name} min={1} onChange={(n) => setQuantity(item.key, n)} />
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => setQuantity(item.key, 0)}
                    className="min-h-10 text-sm font-semibold text-blue underline-offset-4 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/products" className="mt-3 inline-block py-2 font-semibold text-blue underline-offset-4 hover:underline">
          Keep shopping
        </Link>
      </section>

      <form ref={form} noValidate onSubmit={submit} className="space-y-4 rounded-tile bg-tile p-5 sm:p-6">
        <h2 className="text-xl font-bold">Your details</h2>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Name</span>
          <input name="name" autoComplete="name" maxLength={80} className={input} {...invalid("name")} />
          {error("name")}
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Phone number</span>
          <input name="phone" type="tel" autoComplete="tel" maxLength={30} className={input} {...invalid("phone")} />
          {error("phone")}
        </label>
        <fieldset>
          <legend className="mb-1 text-sm font-medium">How would you like to get it?</legend>
          {(
            [
              ["collect", address ? `Collect from ${address}` : "Collect from the shop"],
              ["deliver", "Ask for delivery"],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className="flex min-h-9 items-center gap-2.5">
              <input
                type="radio"
                name="delivery"
                value={value}
                checked={delivery === value}
                onChange={() => setDelivery(value)}
                className="size-4 shrink-0 accent-navy"
              />
              {label}
            </label>
          ))}
        </fieldset>
        {delivery === "deliver" && (
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Delivery address</span>
            <textarea name="address" rows={2} autoComplete="street-address" maxLength={300} className={input} {...invalid("address")} />
            {error("address")}
          </label>
        )}
        <label className="block">
          <span className="mb-1 block text-sm font-medium">
            Note <span className="font-normal text-muted">Optional</span>
          </span>
          <textarea name="note" rows={2} maxLength={500} placeholder="Colour, storage size or budget" className={`${input} placeholder:text-muted`} />
        </label>
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <input name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="border-t border-line pt-4">
          <p className="flex items-baseline justify-between gap-4 font-semibold">
            <span>{unpriced && total > 0 ? "Total so far" : "Total"}</span>
            <span>{total > 0 ? formatPrice(total) : "To be confirmed"}</span>
          </p>
          {unpriced && <p className="mt-1 text-sm text-muted">We confirm the missing prices on WhatsApp before you pay.</p>}
        </div>
        <button type="submit" disabled={busy} className={buttonClass("whatsapp", "w-full disabled:opacity-60")}>
          {whatsapp && <WhatsappIcon />}
          {busy ? "Preparing your order" : whatsapp ? "Order on WhatsApp" : "Send order"}
        </button>
        {problem && (
          <p role="alert" className="font-medium text-[#b42318]">
            {problem}
          </p>
        )}
        <p className="text-sm text-muted">
          We save these details so we can fulfil your order.{" "}
          <Link href="/privacy" className="underline underline-offset-2">
            Privacy policy
          </Link>
        </p>
      </form>
    </div>
  );
}
