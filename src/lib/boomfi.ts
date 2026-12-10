import "server-only";
import { createHmac, createVerify, randomUUID } from "node:crypto";
import { getEnv } from "./env";

// Thin client for the Merchants API calls this shop needs: POST and GET /v1/checkout/sessions.

export interface LineItemRequest {
  name: string;
  description?: string;
  unit_amount: string; // price per unit, not the line total
  quantity: number;
  currency: string;
}

interface SessionRequestBase {
  amount: string;
  currency: string;
  line_items: LineItemRequest[];
  customer_reference: string;
  reference: string; // our order id: repeating a create with the same reference is idempotent
}

// The API refuses a field that belongs to the other mode.
export type CreateSessionRequest = SessionRequestBase &
  (
    | { ui_mode: "Hosted"; success_url: string; cancel_url: string }
    | {
        ui_mode: "Embedded";
        allowed_origin: string; // the page that frames the checkout
        return_url: string; // where an exchange sends the payer back
      }
  );

export interface Session {
  id: string; // cs_...
  status: "Open" | "Complete" | "Expired";
  payment_status: string;
  amount?: string;
  currency?: string;
  customer_reference?: string;
  reference?: string;
  payment_id?: string;
  completed_at?: string;
  // Create response only, and only once. url is Hosted only: the page to send the payer to.
  client_secret?: string;
  url?: string;
}

export class BoomfiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const env = getEnv();
  const url = new URL(env.apiBase + path);
  const raw = body === undefined ? "" : JSON.stringify(body);
  const headers: Record<string, string> = { "X-API-KEY": env.apiKey, Accept: "application/json" };
  if (raw) headers["Content-Type"] = "application/json";

  // Only deployments with MAPI_REQUIRE_SIGNATURE=true need this; TEST normally does not.
  if (env.signingSecret) {
    const nonce = randomUUID();
    const message = method + url.pathname + nonce + url.search.replace(/^\?/, "") + raw;
    headers["X-Api-Nonce"] = nonce;
    headers["X-Api-Signature"] = createHmac("sha256", env.signingSecret).update(message).digest("hex");
  }

  const res = await fetch(url, {
    method,
    headers,
    body: raw || undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* not JSON: reported below */
  }
  if (!res.ok) {
    const message = json?.error?.message ?? json?.message ?? (text.slice(0, 200) || res.statusText);
    throw new BoomfiError(`${method} ${path} -> ${res.status}: ${message}`, res.status);
  }
  return (json?.data ?? json) as T;
}

export const createSession = (req: CreateSessionRequest) => call<Session>("POST", "/checkout/sessions", req);
export const getSession = (id: string) => call<Session>("GET", `/checkout/sessions/${encodeURIComponent(id)}`);

// X-BoomFi-Signature is base64 RSA-SHA256 over "<X-BoomFi-Timestamp>.<raw body>".
export function verifyWebhook(rawBody: string, signature: string, timestamp: string, publicKey: string): boolean {
  const ageSeconds = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!signature || !Number.isFinite(ageSeconds) || ageSeconds > 300) return false;
  try {
    return createVerify("RSA-SHA256").update(`${timestamp}.${rawBody}`).verify(publicKey, signature, "base64");
  } catch {
    return false;
  }
}
