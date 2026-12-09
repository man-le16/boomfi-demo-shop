"use server";

import { BoomfiError, createSession } from "@/lib/boomfi";
import { buildOrder, sessionRequest } from "@/lib/checkout";
import { getEnvStatus } from "@/lib/env";
import { getOrder, listOrdersFor, note, reconcileIfStale, saveOrder, settle } from "@/lib/orders";
import { money } from "@/lib/pricing";
import { customerReferenceFor, ensureVisitorId, getVisitorId } from "@/lib/visitor";
import type { CartItem } from "@/types";

export type StartCheckoutResult = { url: string } | { error: string };

// Runs on the server: the API key and the price list never leave it.
export async function startCheckout(input: { items: CartItem[] }): Promise<StartCheckoutResult> {
  const status = getEnvStatus();
  if (!status.ok) return { error: status.error };

  const order = buildOrder(input.items, await ensureVisitorId());
  if (typeof order === "string") return { error: order };
  note(order, "order", "Order created in the shop", { total: money(order.totalCents) });

  const request = sessionRequest(order, status.env.publicUrl);
  try {
    note(order, "api", "POST /checkout/sessions", request);
    const session = await createSession(request);
    order.sessionId = session.id;
    // The hosted URL carries the client secret and is returned once: it is not stored.
    note(order, "api", `Session created: ${session.id}`, { status: session.status, ui_mode: "Hosted" });
    saveOrder(order);
    if (!session.url) throw new BoomfiError("The API returned no hosted checkout url", 502);
    return { url: session.url };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("create session failed:", message);
    return { error: message };
  }
}

// Called by the order page while it waits; the webhook normally gets there first.
export async function reconcileOrder(id: string): Promise<void> {
  const order = getOrder(id);
  if (order) await reconcileIfStale(order);
}

// For the order history page: asks the API about this visitor's unpaid orders, now, and says
// whether any of them changed so the page can refresh.
export async function refreshPendingOrders(): Promise<boolean> {
  const visitor = await getVisitorId();
  if (!visitor) return false;
  const pending = listOrdersFor(customerReferenceFor(visitor)).filter((o) => o.status === "pending" && o.sessionId);
  await Promise.all(pending.map((o) => settle(o, "polling")));
  return pending.some((o) => o.status !== "pending");
}
