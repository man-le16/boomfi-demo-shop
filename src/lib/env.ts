import "server-only";

// Read on the server only. None of these are NEXT_PUBLIC_*, so none reach the browser.
export interface Env {
  apiKey: string;
  apiBase: string;
  publicUrl: string;
  signingSecret: string;
  webhookPublicKey: string;
  fallbackPollSeconds: number;
}

export type EnvStatus = { ok: true; env: Env } | { ok: false; error: string };

export function getEnvStatus(): EnvStatus {
  const apiKey = (process.env.BOOMFI_API_KEY ?? "").trim();
  if (!apiKey) {
    return { ok: false, error: "BOOMFI_API_KEY is not set. Copy .env.example to .env, fill it in and restart `npm run dev`." };
  }
  let publicUrl: string;
  try {
    publicUrl = new URL(process.env.PUBLIC_URL?.trim() || "http://localhost:3000").origin;
  } catch {
    return { ok: false, error: "PUBLIC_URL must look like scheme://host[:port], for example http://localhost:3000." };
  }
  return {
    ok: true,
    env: {
      apiKey,
      apiBase: (process.env.BOOMFI_API_BASE?.trim() || "https://mapi-test.boomfi.xyz/v1").replace(/\/+$/, ""),
      publicUrl,
      signingSecret: process.env.BOOMFI_SIGNING_SECRET?.trim() ?? "",
      webhookPublicKey: (process.env.BOOMFI_WEBHOOK_PUBLIC_KEY ?? "").replace(/\\n/g, "\n"),
      fallbackPollSeconds: Number(process.env.FALLBACK_POLL_SECONDS ?? 10),
    },
  };
}

export function getEnv(): Env {
  const status = getEnvStatus();
  if (!status.ok) throw new Error(status.error);
  return status.env;
}
