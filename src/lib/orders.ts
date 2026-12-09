import "server-only";
import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getSession, type Session } from "./boomfi";
import { getEnv } from "./env";
import type { Order, OrderEvent } from "@/types";

const DIR = join(process.cwd(), ".data");
const FILE = join(DIR, "orders.json");

// On globalThis because Next can load this module more than once (route handlers and
// pages are bundled separately in dev), and they must all see the same orders.
const g = globalThis as unknown as { __teestoreOrders?: Map<string, Order>; __teestoreSettling?: Map<string, Promise<void>> };

function store(): Map<string, Order> {
  if (!g.__teestoreOrders) {
    g.__teestoreOrders = new Map();
    try {
      for (const o of JSON.parse(readFileSync(FILE, "utf8")) as Order[]) g.__teestoreOrders.set(o.id, o);
    } catch {
      /* first run */
    }
  }
  return g.__teestoreOrders;
}

const MAX_ORDERS = 200;

function persist() {
  const orders = store();
  if (orders.size > MAX_ORDERS) {
    const oldest = [...orders.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(0, orders.size - MAX_ORDERS);
    for (const o of oldest) orders.delete(o.id);
  }
  // Best effort: a prototype, not a database. A read-only disk just means orders die with the process.
  try {
    mkdirSync(DIR, { recursive: true });
    writeFileSync(FILE, JSON.stringify([...orders.values()]));
  } catch {
    /* ignore */
  }
}

export function note(order: Order, kind: OrderEvent["kind"], title: string, detail?: unknown) {
  order.events.push({ at: new Date().toISOString(), kind, title, detail });
  persist();
}

export const newOrderId = () => "ord_" + randomBytes(6).toString("hex");

export function saveOrder(order: Order) {
  store().set(order.id, order);
  persist();
}

export const getOrder = (id: string) => store().get(id);

export const listOrdersFor = (customerReference: string) =>
  [...store().values()].filter((o) => o.customerReference === customerReference).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export function findOrder(sessionId?: string, reference?: string): Order | undefined {
  if (reference && store().has(reference)) return store().get(reference);
  for (const o of store().values()) if (sessionId && o.sessionId === sessionId) return o;
  return undefined;
}

const cents = (amount?: string) => Math.round(parseFloat(amount ?? "NaN") * 100);

// One settle at a time per order: the webhook and the fallback poll can arrive together.
const settling = () => (g.__teestoreSettling ??= new Map());

// Fulfilment never trusts the webhook body. It only says "look at this session"; what we act
// on is what the API returns when we ask it ourselves.
export function settle(order: Order, via: "webhook" | "polling"): Promise<void> {
  const running = settling().get(order.id);
  if (running) return running;
  const p = doSettle(order, via)
    .catch((err: Error) => note(order, "warn", "Could not read the session", err.message))
    .finally(() => settling().delete(order.id));
  settling().set(order.id, p);
  return p;
}

async function doSettle(order: Order, via: "webhook" | "polling") {
  if (order.status !== "pending" || !order.sessionId) return;

  const session: Session = await getSession(order.sessionId);
  // Log a read only when the status moved, so polling does not flood the timeline.
  if (session.status !== order.lastSessionStatus) {
    order.lastSessionStatus = session.status;
    note(order, "api", `GET /checkout/sessions/${order.sessionId}`, {
      status: session.status,
      payment_status: session.payment_status,
    });
  }

  if (session.status === "Expired") {
    order.status = "expired";
    note(order, "fulfil", "Session expired, order cancelled");
    return;
  }
  if (session.status !== "Complete") return;

  const problems: string[] = [];
  if (cents(session.amount) !== order.totalCents) problems.push(`amount ${session.amount} != ${order.totalCents / 100}`);
  if (session.currency !== order.currency) problems.push(`currency ${session.currency} != ${order.currency}`);
  if (session.customer_reference !== order.customerReference) problems.push("customer_reference differs");
  if (problems.length) {
    order.status = "failed";
    note(order, "warn", "Session is Complete but does not match the order, not fulfilling", problems);
    return;
  }

  order.status = "fulfilled";
  order.fulfilledAt = new Date().toISOString();
  order.fulfilledVia = via;
  order.trackingNumber = "TS" + randomBytes(5).toString("hex").toUpperCase();
  note(order, "fulfil", `Fulfilled via ${via}`, { tracking_number: order.trackingNumber });
}

// The fallback for a webhook that never arrives (not configured, shop was asleep, ...).
export async function reconcileIfStale(order: Order) {
  if (order.status !== "pending" || !order.sessionId) return;
  order.viewedAt ??= Date.now();
  if (Date.now() - order.viewedAt >= getEnv().fallbackPollSeconds * 1000) await settle(order, "polling");
}
