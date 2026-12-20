"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Trash2 } from "lucide-react";
import { WhatsappIcon } from "@/components/ui/icons";
import { formatPrice } from "@/lib/format";
import { itemName, lineKey, type Order, ORDER_STATUSES, type OrderStatus, orderTotal } from "@/lib/orders";
import { messages, whatsappLink } from "@/lib/whatsapp";
import { errorText, iconButtonClass, inputClass, Notice } from "./ui";

const CHECK_EVERY = 60_000;
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function Orders({ token, business }: { token: string; business: string }) {
  const [list, setList] = useState<{ orders: Order[]; older: number } | null>(null);
  const [filter, setFilter] = useState<OrderStatus | "">("");
  const [problem, setProblem] = useState("");
  const [loading, setLoading] = useState(false);

  const call = useCallback(
    async <T,>(path: string, method = "GET", body?: object): Promise<T> => {
      const response = await fetch(`/api/orders${path}`, {
        method,
        cache: "no-store",
        headers: { Authorization: `Bearer ${token}`, ...(body && { "Content-Type": "application/json" }) },
        body: body && JSON.stringify(body),
      }).catch(() => {
        throw new Error("The website could not be reached. Check your internet connection and try again.");
      });
      const reply = (await response.json().catch(() => ({}))) as T & { message?: string };
      if (!response.ok) throw new Error(reply.message ?? "Orders could not be opened. Try again.");
      return reply;
    },
    [token],
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setList(await call(""));
      setProblem("");
    } catch (error) {
      setProblem(errorText(error));
    }
    setLoading(false);
  }, [call]);

  // Check now, every minute, and whenever the person comes back to this tab.
  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(() => document.visibilityState === "visible" && void load(), CHECK_EVERY);
    window.addEventListener("focus", load);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, [load]);

  async function change(action: () => Promise<(orders: Order[]) => Order[]>) {
    try {
      const update = await action();
      setList((l) => l && { ...l, orders: update(l.orders) });
      setProblem("");
    } catch (error) {
      setProblem(errorText(error));
    }
  }
  const setStatus = (id: string, status: OrderStatus) =>
    change(async () => {
      const { order } = await call<{ order: Order }>(`/${id}`, "PATCH", { status });
      return (orders) => orders.map((o) => (o.id === id ? order : o));
    });
  const remove = (order: Order) =>
    window.confirm(`Delete order ${order.id} from ${order.name}? This cannot be undone.`) &&
    change(async () => {
      await call(`/${order.id}`, "DELETE");
      return (orders) => orders.filter((o) => o.id !== order.id);
    });

  const orders = list?.orders ?? [];
  const shown = orders.filter((o) => !filter || o.status === filter);

  return (
    <div className="mt-5">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(["", ...ORDER_STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={filter === s}
            onClick={() => setFilter(s)}
            className="min-h-10 rounded-full bg-white px-4 font-medium hover:text-blue aria-pressed:bg-navy aria-pressed:text-white"
          >
            {s || "All"} ({s ? orders.filter((o) => o.status === s).length : orders.length})
          </button>
        ))}
        <button type="button" aria-label="Check for new orders" disabled={loading} onClick={load} className={`${iconButtonClass} ml-auto`}>
          <RefreshCw aria-hidden="true" className={`size-5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>
      {problem && (
        <div className="mb-4">
          <Notice kind="bad">{problem}</Notice>
        </div>
      )}
      {!list && !problem && <p className="text-muted">Loading orders</p>}
      {list && !shown.length && (
        <p className="rounded-tile bg-white p-8 text-center text-muted">
          {orders.length ? "No orders with this status." : "No orders yet. They appear here as soon as a customer sends one."}
        </p>
      )}
      <ul className="space-y-3">
        {shown.map((o) => {
          const { total, unpriced } = orderTotal(o.items);
          const reply = whatsappLink(o.phone, `Hello ${o.name}, this is ${business} about your order ${o.id}.`);
          const askForReview = o.status === "Completed" && whatsappLink(o.phone, messages.review(business, o.name));
          return (
            <li key={o.id} className="rounded-tile bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                <div>
                  <h2 className="text-lg font-bold">{o.name}</h2>
                  <p className="text-sm text-muted">
                    Order {o.id}, {when(o.createdAt)}
                  </p>
                </div>
                <select
                  aria-label={`Status of order ${o.id}`}
                  value={o.status}
                  onChange={(e) => setStatus(o.id, e.target.value as OrderStatus)}
                  className={`${inputClass} max-w-40 ${o.status === "New" ? "border-orange bg-[#fff4e5] font-semibold" : ""}`}
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <ul className="my-4 divide-y divide-line border-y border-line">
                {o.items.map((i) => (
                  <li key={lineKey(i)} className="flex justify-between gap-4 py-2">
                    <span>
                      {i.quantity} x {itemName(i)}
                      {i.sku && <span className="block text-sm text-muted">SKU {i.sku}</span>}
                    </span>
                    <span className={i.price === null ? "text-muted" : ""}>
                      {i.price === null ? "Price to confirm" : formatPrice(i.price * i.quantity)}
                    </span>
                  </li>
                ))}
                {total > 0 && (
                  <li className="flex justify-between gap-4 py-2 font-semibold">
                    <span>{unpriced ? "Total so far" : "Total"}</span>
                    <span>{formatPrice(total)}</span>
                  </li>
                )}
              </ul>
              <p>{o.delivery === "deliver" ? `Deliver to: ${o.address}` : "Collecting from the shop"}</p>
              {o.note && <p className="mt-1">Note: {o.note}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-x-5 font-semibold text-blue">
                <a href={`tel:${o.phone.replace(/[^\d+]/g, "")}`} className="py-2 hover:underline">
                  Call {o.phone}
                </a>
                {reply && (
                  <a href={reply} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-2 text-whatsapp hover:underline">
                    <WhatsappIcon /> WhatsApp
                  </a>
                )}
                {askForReview && (
                  <a href={askForReview} target="_blank" rel="noopener noreferrer" className="py-2 hover:underline">
                    Ask for a review
                  </a>
                )}
                <button type="button" aria-label={`Delete order ${o.id}`} onClick={() => remove(o)} className={`${iconButtonClass} ml-auto text-muted`}>
                  <Trash2 aria-hidden="true" className="size-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {list && list.older > 0 && <p className="mt-4 text-muted">{list.older} older orders are stored but not shown here.</p>}
    </div>
  );
}
