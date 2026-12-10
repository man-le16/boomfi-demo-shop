"use client";

import { init } from "@boomfi-sdk/connect-web";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { hasPayment, startCheckout } from "@/app/actions";
import { productById } from "@/catalog";
import { CURRENCY, FREE_SHIPPING_OVER_CENTS, shippingFor, usd } from "@/lib/pricing";
import { TrashIcon } from "./Icons";
import { useShop } from "./ShopProvider";
import { TeeImage } from "./TeeImage";
import type { UiMode } from "@/types";
import { btnBlock, btnLg, btnPrimary, h2, notice, noticeError, panel, section, wrap } from "./ui";

const smallStepBtn = "h-8 w-8 text-lg";

type OpenedCheckout = { clientSecret: string; orderId: string; cart: unknown };

const MODES: { value: UiMode; label: string; step: string }[] = [
  { value: "Embedded", label: "On this page", step: "You pay in the BoomFi checkout on this page (TEST)." },
  { value: "Hosted", label: "BoomFi page", step: "You pay on the BoomFi hosted checkout (TEST)." },
];

export function CartView({ cancelled }: { cancelled: boolean }) {
  const { cart, subtotalCents, setQty, remove } = useShop();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false); // state updates are async, a ref stops a double click
  const [unfinished, setUnfinished] = useState<OpenedCheckout | null>(null);
  const [uiMode, setUiMode] = useState<UiMode>("Embedded");
  // A changed cart or mode needs a new session.
  const resumable = uiMode === "Embedded" && unfinished?.cart === cart ? unfinished : null;

  // Coming back from the hosted page or the order page with Back restores this page from the bfcache.
  useEffect(() => {
    const reset = (e: PageTransitionEvent) => {
      if (e.persisted) {
        inFlight.current = false;
        setBusy(false);
      }
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const lines = cart.flatMap((i) => {
    const p = productById.get(i.productId);
    return p ? [{ ...i, p }] : [];
  });
  const shipping = lines.length === 0 ? 0 : shippingFor(subtotalCents);
  const total = subtotalCents + shipping;

  const ready = () => {
    inFlight.current = false;
    setBusy(false);
  };

  const openCheckout = (opened: OpenedCheckout) => {
    init({ environment: "test" }).open({
      clientSecret: opened.clientSecret,
      onClose: async (event) => {
        // event.resumable: a payment was started and has not finished.
        if (!event.resumable && (await hasPayment(opened.orderId))) {
          window.location.assign(`/order/${opened.orderId}`);
          return;
        }
        setUnfinished(event.resumable ? opened : null);
        ready();
      },
      onError: ({ message }) => setError(message),
    });
  };

  const checkout = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    if (resumable) return openCheckout(resumable);
    const result = await startCheckout({ items: cart, uiMode });
    if ("error" in result) {
      setError(result.error);
      ready();
      return;
    }
    if ("url" in result) return window.location.assign(result.url);
    openCheckout({ ...result, cart });
  };

  if (lines.length === 0) {
    return (
      <div className={`${wrap} ${section}`}>
        <h2 className={h2}>Your cart</h2>
        {cancelled && <div className={notice}>Checkout cancelled. Your cart is still here.</div>}
        <div className={notice}>
          Your cart is empty. <Link href="/shop" className="text-brand underline">Find a T-shirt</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`${wrap} ${section}`}>
      <h2 className={h2}>Your cart</h2>
      {cancelled && <div className={notice}>You left the checkout. Your cart is unchanged, try again whenever you like.</div>}
      <div className="mt-5 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          {lines.map(({ p, size, quantity }) => (
            <div className="flex items-center gap-[18px] border-b border-line py-4" key={`${p.id}-${size}`}>
              <Link href={`/product/${p.id}`} className="h-24 w-24 shrink-0 rounded-xl bg-soft p-1.5">
                <TeeImage color={p.color} ink={p.ink} accent={p.accent} design={p.design} className="h-full w-full" />
              </Link>
              <div className="grid flex-1 justify-items-start gap-1.5">
                <Link href={`/product/${p.id}`}>
                  <strong>{p.name}</strong>
                </Link>
                <div className="text-muted">
                  Size {size} · {p.colorName}
                </div>
                <div className="inline-flex items-center rounded-[10px] border border-line">
                  <button className={smallStepBtn} onClick={() => setQty(p.id, size, quantity - 1)} aria-label="Less">
                    −
                  </button>
                  <span className="min-w-9 text-center font-semibold">{quantity}</span>
                  <button className={smallStepBtn} onClick={() => setQty(p.id, size, quantity + 1)} aria-label="More">
                    +
                  </button>
                </div>
              </div>
              <div className="min-w-20 text-right font-bold">{usd(p.priceCents * quantity)}</div>
              <button className="p-1" onClick={() => remove(p.id, size)} aria-label="Remove">
                <TrashIcon />
              </button>
            </div>
          ))}
        </div>

        <aside className={panel}>
          <h3 className="mb-3.5 text-lg font-bold">Order summary</h3>
          <div className="flex justify-between py-1.5">
            <span>Subtotal</span>
            <span>{usd(subtotalCents)}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span>Shipping</span>
            <span>{shipping === 0 ? "Free" : usd(shipping)}</span>
          </div>
          {shipping > 0 && <p className="text-sm text-muted">Add {usd(FREE_SHIPPING_OVER_CENTS - subtotalCents)} more for free shipping.</p>}
          <div className="mb-[18px] mt-2.5 flex justify-between border-t border-line pt-3.5 text-lg font-extrabold">
            <span>Total</span>
            <span>
              {usd(total)} {CURRENCY}
            </span>
          </div>
          <fieldset className="mb-3.5 flex gap-4 text-sm" disabled={busy}>
            <legend className="mb-1.5 font-semibold">Pay</legend>
            {MODES.map((m) => (
              <label key={m.value} className="flex items-center gap-1.5">
                <input type="radio" name="uiMode" checked={uiMode === m.value} onChange={() => setUiMode(m.value)} />
                {m.label}
              </label>
            ))}
          </fieldset>
          <button className={`${btnPrimary} ${btnLg} ${btnBlock}`} disabled={busy} onClick={checkout}>
            {busy ? "Opening checkout..." : resumable ? "Continue payment" : "Checkout with BoomFi"}
          </button>
          {resumable && (
            <p className="mt-2.5 text-sm text-muted">
              Payment not finished. Already sent it?{" "}
              <Link href={`/order/${resumable.orderId}`} className="text-brand underline">
                Check the order
              </Link>
            </p>
          )}
          {error && <div className={noticeError}>{error}</div>}
          <ol className="mt-[18px] list-decimal pl-[18px] text-sm leading-relaxed text-muted">
            <li>Our server opens a checkout session for this cart.</li>
            <li>{MODES.find((m) => m.value === uiMode)?.step}</li>
            <li>The session completes and we fulfil the order.</li>
          </ol>
        </aside>
      </div>
    </div>
  );
}
