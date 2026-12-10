# TeeStore: BoomFi checkout session demo

A demo T-shirt shop that pays through a BoomFi **checkout session** on TEST, either embedded or hosted (picked on the cart page). Next.js 16 + React 19 + Tailwind 4. Prototype only.

## One-time setup

**1. Enable the feature on the TEST DB** (`org_id` has no `org_` prefix). Without it every call returns `404 Not found`.

```sql
INSERT INTO org_feature (org_id, feature, enabled)
VALUES ('<org id>', 'CheckoutSession', true)
ON CONFLICT (org_id, feature) DO UPDATE SET enabled = true, updated_at = now();
```

**2. Register the shop origin.** Without it you get `origin_not_registered`.

```bash
curl -X POST "$BOOMFI_API_BASE/checkout/origins" \
  -H "X-API-KEY: $BOOMFI_API_KEY" -H "Content-Type: application/json" \
  -d '{"origin":"http://localhost:3000"}'
```

**3. Allow your IP.** The API key must be added to the IP allow list before use, otherwise every call returns `403 Forbidden.`

## Run

```bash
npm install
cp .env.example .env     # set BOOMFI_API_KEY (TEST key of that org)
npm run dev              # http://localhost:3000
```

`BOOMFI_API_BASE` (the API URL) and `PUBLIC_URL` are set in `.env`. `PUBLIC_URL` must equal the registered origin.

## API calls

Made by the Next.js server, never the browser (the key stays server-side). The browser only calls the `startCheckout` server action.

| Call | When |
|---|---|
| `POST /v1/checkout/sessions` | Checkout. Body: `amount`, `currency`, `line_items`, `customer_reference`, `reference`, plus the mode fields below. |
| `GET /v1/checkout/sessions/{id}` | After payment. The shop fulfils when `status` is `Complete` and amount, currency and `customer_reference` match the order. |

| `ui_mode` | Extra fields | Response used | Payer returns to |
|---|---|---|---|
| `Embedded` | `allowed_origin`, `return_url` | `client_secret`, opened with `@boomfi-sdk/connect-web` | Stays on the shop |
| `Hosted` | `success_url`, `cancel_url` | `url`, redirect the browser to it | `success_url`, or `cancel_url` on Back |

## Knowing when the session completes

Two options: receive a webhook and then update the UI, or poll the session. **This demo polls**: the order page keeps asking the server, which calls the `GET` above until the session is `Complete`.

A webhook receiver (`POST /api/webhooks/boomfi`) is also included for a public deployment, since BoomFi cannot reach `localhost`. It is only tested against a mock API.
