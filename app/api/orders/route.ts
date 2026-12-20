import { readCollection } from "@/lib/content";
import { readColours, readPrice, readVersions } from "@/lib/options";
import { listOrders } from "@/lib/server/order-store";
import { OrderError, placeOrder, type Sellable } from "@/lib/server/place-order";
import { refuseUnlessOwner } from "@/lib/server/shop-owner";

const PRIVATE = { headers: { "Cache-Control": "private, no-store" } };
const MAX_BODY = 20_000;

/** Published products in published categories, as on the product pages. */
function sellable(): Sellable[] {
  const categories = new Set(readCollection("categories", ".json", { slug: "", visible: false }).map((c) => c.slug));
  return readCollection<Sellable & { category: string; visible: boolean }>("products", ".json", {
    slug: "",
    name: "",
    category: "",
    price: null,
    sku: "",
    versions: [],
    colours: [],
    availability: "ask",
    condition: "",
    visible: false,
  })
    .filter((p) => p.name && categories.has(p.category))
    .map((p) => ({ ...p, price: readPrice(p.price), versions: readVersions(p.versions), colours: readColours(p.colours) }));
}

/** A customer places an order. */
export async function POST(request: Request) {
  // Other websites cannot send JSON here without the browser asking first.
  if (!request.headers.get("content-type")?.includes("application/json"))
    return Response.json({ message: "Send the order as JSON." }, { status: 415 });
  const text = await request.text();
  let body: unknown;
  try {
    if (text.length > MAX_BODY) throw new Error();
    body = JSON.parse(text);
  } catch {
    return Response.json({ message: "This order could not be read." }, { status: 400 });
  }
  // People never see this field, so only a spam program fills it in.
  if ((body as { website?: string } | null)?.website)
    return Response.json({ message: "This order could not be read." }, { status: 400 });
  try {
    return Response.json({ order: await placeOrder(body, sellable()) }, { status: 201, ...PRIVATE });
  } catch (error) {
    if (error instanceof OrderError) return Response.json({ message: error.message }, { status: 422 });
    console.error("[orders] could not save an order", error);
    return Response.json({ message: "The order could not be saved." }, { status: 500 });
  }
}

/** The shop reads its orders. */
export async function GET(request: Request) {
  const refused = await refuseUnlessOwner(request);
  if (refused) return refused;
  try {
    return Response.json(await listOrders(), PRIVATE);
  } catch (error) {
    console.error("[orders] could not read orders", error);
    return Response.json({ message: "Orders could not be opened. Try again." }, { status: 500 });
  }
}
