import { verifyWebhook } from "@/lib/boomfi";
import { getEnv } from "@/lib/env";
import { findOrder, note, settle } from "@/lib/orders";

export const dynamic = "force-dynamic";

// The webhook is a nudge, not a source of truth: it says "look at this session" and
// fulfilment reads the session from the API itself (see settle).
export async function POST(req: Request) {
  const env = getEnv();
  const raw = await req.text();

  if (env.webhookPublicKey) {
    const ok = verifyWebhook(raw, req.headers.get("X-BoomFi-Signature") ?? "", req.headers.get("X-BoomFi-Timestamp") ?? "", env.webhookPublicKey);
    if (!ok) {
      console.warn("webhook rejected: bad signature");
      return Response.json({ error: "bad signature" }, { status: 401 });
    }
  }

  let body: { event?: string; id?: string; reference?: string };
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }

  const event = String(body.event ?? "");
  const order = findOrder(body.id, body.reference);
  if (!order) {
    console.warn(`webhook ${event} for unknown session ${body.id} / reference ${body.reference}`);
    return Response.json({ received: true });
  }
  note(order, "webhook", `Webhook received: ${event}`, {
    id: body.id,
    signature: env.webhookPublicKey ? "verified" : "not checked (BOOMFI_WEBHOOK_PUBLIC_KEY unset)",
  });
  if (/complete|expire/i.test(event)) await settle(order, "webhook");
  return Response.json({ received: true });
}
