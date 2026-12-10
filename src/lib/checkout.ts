import "server-only";
import { productById } from "@/catalog";
import { CURRENCY, money, shippingFor } from "./pricing";
import { newOrderId } from "./orders";
import { customerReferenceFor } from "./visitor";
import type { CreateSessionRequest, LineItemRequest } from "./boomfi";
import type { CartItem, Order, OrderLine, UiMode } from "@/types";

// Prices come from the catalogue here, never from the request.
export function buildOrder(items: CartItem[], visitorId: string): Order | string {
  if (!Array.isArray(items) || items.length === 0) return "Your cart is empty";
  if (items.length > 20) return "Too many items";
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(visitorId)) return "Missing visitor id";

  const lines: OrderLine[] = [];
  for (const item of items) {
    const product = productById.get(String(item.productId));
    const quantity = Number(item.quantity);
    const size = String(item.size);
    if (!product) return "Unknown product in cart";
    if (!product.sizes.includes(size)) return `Unknown size ${size}`;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return "Quantity must be 1 to 10";
    lines.push({ productId: product.id, name: product.name, colorName: product.colorName, size, unitCents: product.priceCents, quantity });
  }

  const subtotal = lines.reduce((sum, l) => sum + l.unitCents * l.quantity, 0);
  const shippingCents = shippingFor(subtotal);
  return {
    id: newOrderId(),
    createdAt: new Date().toISOString(),
    lines,
    shippingCents,
    totalCents: subtotal + shippingCents,
    currency: CURRENCY,
    customerReference: customerReferenceFor(visitorId),
    status: "pending",
    events: [],
  };
}

export function sessionRequest(order: Order, publicUrl: string, uiMode: UiMode): CreateSessionRequest {
  // Line items must sum to amount, so shipping is a line of its own.
  const line_items: LineItemRequest[] = order.lines.map((l) => ({
    name: l.name,
    description: `Size ${l.size} · ${l.colorName}`,
    unit_amount: money(l.unitCents),
    quantity: l.quantity,
    currency: order.currency,
  }));
  if (order.shippingCents > 0) {
    line_items.push({ name: "Shipping", unit_amount: money(order.shippingCents), quantity: 1, currency: order.currency });
  }
  const session = {
    amount: money(order.totalCents),
    currency: order.currency,
    line_items,
    customer_reference: order.customerReference,
    reference: order.id,
  };
  const orderUrl = `${publicUrl}/order/${order.id}`;
  return uiMode === "Hosted"
    ? { ...session, ui_mode: "Hosted", success_url: orderUrl, cancel_url: `${publicUrl}/cart?cancelled=1` }
    : { ...session, ui_mode: "Embedded", allowed_origin: publicUrl, return_url: orderUrl };
}
