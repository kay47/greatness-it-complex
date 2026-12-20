import { isOrderId, ORDER_STATUSES, type OrderStatus } from "@/lib/orders";
import { orderStore } from "@/lib/server/order-store";
import { refuseUnlessOwner } from "@/lib/server/shop-owner";

type Context = { params: Promise<{ id: string }> };
const notFound = () => Response.json({ message: "This order no longer exists." }, { status: 404 });

export async function PATCH(request: Request, { params }: Context) {
  const refused = await refuseUnlessOwner(request);
  if (refused) return refused;
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { status?: OrderStatus } | null;
  if (!body?.status || !ORDER_STATUSES.includes(body.status))
    return Response.json({ message: "Choose a status from the list." }, { status: 400 });
  const order = isOrderId(id) ? await orderStore().get(id) : null;
  if (!order) return notFound();
  const next = { ...order, status: body.status };
  await orderStore().put(id, next);
  return Response.json({ order: next });
}

export async function DELETE(request: Request, { params }: Context) {
  const refused = await refuseUnlessOwner(request);
  if (refused) return refused;
  const { id } = await params;
  if (!isOrderId(id)) return notFound();
  await orderStore().remove(id);
  return Response.json({ removed: id });
}
