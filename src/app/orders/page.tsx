import Link from "next/link";
import { HistoryWatcher } from "@/components/HistoryWatcher";
import { btnLg, btnPrimary, h2, notice, section, wrap } from "@/components/ui";
import { listOrdersFor } from "@/lib/orders";
import { usd } from "@/lib/pricing";
import { customerReferenceFor, getVisitorId } from "@/lib/visitor";
import type { Order, OrderStatus } from "@/types";

export const dynamic = "force-dynamic";

const STATUS: Record<OrderStatus, { label: string; cls: string }> = {
  fulfilled: { label: "Paid · fulfilled", cls: "bg-green-100 text-green-800" },
  pending: { label: "Awaiting payment", cls: "bg-amber-100 text-amber-800" },
  expired: { label: "Expired", cls: "bg-gray-100 text-gray-600" },
  failed: { label: "Needs attention", cls: "bg-red-100 text-red-800" },
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" }) + " UTC";

function summary(order: Order): string {
  const items = order.lines.map((l) => `${l.quantity} × ${l.name}`);
  return items.length > 2 ? `${items.slice(0, 2).join(", ")} +${items.length - 2} more` : items.join(", ");
}

export default async function Orders() {
  const visitor = await getVisitorId();
  const orders = visitor ? listOrdersFor(customerReferenceFor(visitor)) : [];

  return (
    <div className={`${wrap} ${section} max-w-[860px]`}>
      <HistoryWatcher hasPending={orders.some((o) => o.status === "pending")} />
      <h2 className={h2}>Your orders</h2>
      <p className="mb-6 mt-1.5 text-muted">Orders placed from this browser.</p>

      {orders.length === 0 ? (
        <div className={notice}>
          You have not placed an order yet. <Link href="/shop" className="text-brand underline">Find a T-shirt</Link>
        </div>
      ) : (
        <ul className="grid gap-3.5">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/order/${o.id}`}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-2xl border border-line bg-white p-[18px] transition hover:border-brand hover:shadow-md"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <strong>{o.id}</strong>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS[o.status].cls}`}>{STATUS[o.status].label}</span>
                  </div>
                  <p className="mt-1 truncate text-sm text-muted">{summary(o)}</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {when(o.createdAt)}
                    {o.trackingNumber && <> · Tracking {o.trackingNumber}</>}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold">{usd(o.totalCents)}</div>
                  <div className="text-sm text-muted">{o.currency}</div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8">
        <Link href="/shop" className={`${btnPrimary} ${btnLg}`}>
          Keep shopping
        </Link>
      </div>
    </div>
  );
}
