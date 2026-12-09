export const CURRENCY = "USD";
export const FREE_SHIPPING_OVER_CENTS = 5000;
export const SHIPPING_CENTS = 499;

export const shippingFor = (subtotalCents: number) => (subtotalCents >= FREE_SHIPPING_OVER_CENTS ? 0 : SHIPPING_CENTS);

// The API takes decimal strings ("24.99"); everything else here is integer cents.
export const money = (cents: number) => (cents / 100).toFixed(2);

export const usd = (cents: number) => `$${money(cents)}`;
