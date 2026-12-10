"use server";

import { BoomfiError, createSession, getSession } from "@/lib/boomfi";
import { buildOrder, sessionRequest } from "@/lib/checkout";
import { getEnvStatus } from "@/lib/env";
import { getOrder, listOrdersFor, note, reconcileIfStale, saveOrder, settle } from "@/lib/orders";
import { money } from "@/lib/pricing";
import { customerReferenceFor, ensureVisitorId, getVisitorId } from "@/lib/visitor";
import type { CartItem, UiMode } from "@/types";

export type StartCheckoutResult =
  | { url: string } // Hosted
  | { clientSecret: string; orderId: string } // Embedded
  | { error: string };

// Runs on the server: the API key and the price list never leave it.
export async function startCheckout(input: { items: CartItem[]; uiMode: UiMode }): Promise<StartCheckoutResult> {
  const status = getEnvStatus();
  if (!status.ok) return { error: status.error };

  const order = buildOrder(input.items, await ensureVisitorId());
  if (typeof order === "string") return { error: order };
  note(order, "order", "Order created in the shop", { total: money(order.totalCents) });

  const request = sessionRequest(order, status.env.publicUrl, input.uiMode === "Hosted" ? "Hosted" : "Embedded");
  try {
    note(order, "api", "POST /checkout/sessions", request);
    const session = await createSession(request);
    order.sessionId = session.id;
    // The client secret, and the url that carries it, are returned once: never stored or logged.
    note(order, "api", `Session created: ${session.id}`, { status: session.status, ui_mode: request.ui_mode });
    saveOrder(order);
    if (request.ui_mode === "Hosted") {
      if (!session.url) throw new BoomfiError("The API returned no hosted checkout url", 502);
      return { url: session.url };
    }
    if (!session.client_secret) throw new BoomfiError("The API returned no client secret", 502);
    return { clientSecret: session.client_secret, orderId: order.id };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("create session failed:", message);
    return { error: message };
  }
}

// Closing a finished checkout looks the same as never starting one, so ask the session.
export async function hasPayment(orderId: string): Promise<boolean> {
  const order = getOrder(orderId);
  if (!order?.sessionId) return false;
  try {
    const session = await getSession(order.sessionId);
    return Boolean(session.payment_id) && !["Canceled", "Failed"].includes(session.payment_status);
  } catch (err) {
    console.error("read session failed:", err);
    return true; // unknown: the order page keeps checking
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
