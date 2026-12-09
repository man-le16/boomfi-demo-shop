import Link from "next/link";
import { CheckIcon } from "@/components/Icons";
import { OrderWatcher } from "@/components/OrderWatcher";
import { btnBlock, btnOutline, notice, panel, section, wrap } from "@/components/ui";
import { getOrder } from "@/lib/orders";
import { usd } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = getOrder(id);

  if (!order) {
    return (
      <div className={`${wrap} ${section}`}>
        <div className={notice}>
          Order not found. If the server restarted, its orders are gone. <Link href="/shop" className="text-brand underline">Back to the shop</Link>
        </div>
      </div>
    );
  }

  const subtotal = order.lines.reduce((s, l) => s + l.unitCents * l.quantity, 0);
  const banner = order.status === "fulfilled" ? "border-green-200 bg-green-50" : order.status === "failed" ? "border-red-200 bg-red-50" : "border-line bg-soft";

  return (
    <div className={`${wrap} ${section} max-w-[760px]`}>
      <OrderWatcher id={order.id} pending={order.status === "pending"} fulfilled={order.status === "fulfilled"} />

      <div className={`mb-6 flex items-center gap-[18px] rounded-2xl border px-6 py-[22px] ${banner}`}>
        {order.status === "fulfilled" && (
          <>
            <span className="grid h-[52px] w-[52px] place-items-center rounded-full bg-green-700 text-white">
              <CheckIcon width={28} height={28} />
            </span>
            <div>
              <h2 className="text-2xl font-bold">Order fulfilled</h2>
              <p className="mt-1 text-muted">
                Thanks for your order. Tracking number <strong className="text-ink">{order.trackingNumber}</strong>.
              </p>
            </div>
          </>
        )}
        {order.status === "pending" && (
          <>
            <span className="h-[34px] w-[34px] animate-spin rounded-full border-4 border-brand-soft border-t-brand" />
            <div>
              <h2 className="text-2xl font-bold">Waiting for the payment to complete</h2>
              <p className="mt-1 text-muted">The checkout session is not complete yet. This page updates by itself.</p>
            </div>
          </>
        )}
        {order.status === "expired" && (
          <div>
            <h2 className="text-2xl font-bold">This checkout session expired</h2>
            <p className="mt-1 text-muted">
              Nothing was charged. <Link href="/cart" className="text-brand underline">Back to your cart</Link>
            </p>
          </div>
        )}
        {order.status === "failed" && (
          <div>
            <h2 className="text-2xl font-bold">We could not fulfil this order</h2>
            <p className="mt-1 text-muted">See the timeline below for the reason.</p>
          </div>
        )}
      </div>

      <div>
        <section className={panel}>
          <h3 className="mb-3.5 text-lg font-bold">Order {order.id}</h3>
          {order.lines.map((l) => (
            <div className="flex justify-between gap-3 py-1.5" key={`${l.productId}-${l.size}`}>
              <span>
                {l.quantity} × {l.name}{" "}
                <span className="text-muted">
                  ({l.size}, {l.colorName})
                </span>
              </span>
              <span>{usd(l.unitCents * l.quantity)}</span>
            </div>
          ))}
          <div className="flex justify-between py-1.5">
            <span>Shipping</span>
            <span>{order.shippingCents ? usd(order.shippingCents) : "Free"}</span>
          </div>
          <div className="mb-[18px] mt-2.5 flex justify-between border-t border-line pt-3.5 text-lg font-extrabold">
            <span>Total</span>
            <span>
              {usd(subtotal + order.shippingCents)} {order.currency}
            </span>
          </div>
          {order.sessionId && <p className="mb-3 break-all text-sm text-muted">Checkout session {order.sessionId}</p>}
          <div className="flex gap-3">
            <Link href="/orders" className={`${btnOutline} ${btnBlock}`}>
              All my orders
            </Link>
            <Link href="/shop" className={`${btnOutline} ${btnBlock}`}>
              Keep shopping
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
