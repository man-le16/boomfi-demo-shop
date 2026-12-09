import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getEnvStatus } from "./env";

const COOKIE = "teestore_visitor";

// The payer's identity in this demo: an unguessable id in an httpOnly cookie. It is also
// the customer_reference sent to BoomFi, and it is how "my orders" finds this browser's orders.
export const customerReferenceFor = (visitorId: string) => `visitor_${visitorId}`;

export async function getVisitorId(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE)?.value;
}

// Server actions only: sets the cookie on first use.
export async function ensureVisitorId(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(COOKIE)?.value;
  if (existing) return existing;
  const id = randomBytes(8).toString("hex");
  const status = getEnvStatus();
  jar.set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: status.ok && status.env.publicUrl.startsWith("https:"),
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return id;
}
