export type Design =
  | "mountain"
  | "waves"
  | "trees"
  | "desert"
  | "drift"
  | "moon"
  | "stripes"
  | "sunrise"
  | "peaks"
  | "plain"
  | "volcano"
  | "bloom";

export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  priceCents: number;
  colorName: string;
  color: string;
  ink: string;
  accent: string;
  design: Design;
  collection: string;
  badge?: "Bestseller" | "New";
  rating: number;
  reviews: number;
  sizes: string[];
}

// What the browser sends: ids only. Prices are looked up on the server.
export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export type OrderStatus = "pending" | "fulfilled" | "expired" | "failed";

export interface OrderLine {
  productId: string;
  name: string;
  colorName: string;
  size: string;
  unitCents: number;
  quantity: number;
}

// The timeline the order page renders: one entry per step of the flow, so the team can
// see which side (our server, the webhook, the API) did what.
export interface OrderEvent {
  at: string;
  kind: "order" | "api" | "webhook" | "fulfil" | "warn";
  title: string;
  detail?: unknown;
}

export interface Order {
  id: string;
  createdAt: string;
  lines: OrderLine[];
  shippingCents: number;
  totalCents: number;
  currency: string;
  customerReference: string;
  status: OrderStatus;
  sessionId?: string;
  viewedAt?: number;
  lastSessionStatus?: string;
  fulfilledAt?: string;
  fulfilledVia?: "webhook" | "polling";
  trackingNumber?: string;
  events: OrderEvent[];
}

// How the checkout is presented: BoomFi's own page, or an overlay on this shop.
export type UiMode = "Hosted" | "Embedded";
