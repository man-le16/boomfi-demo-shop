"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { startCheckout } from "@/app/actions";
import { productById } from "@/catalog";
import { CURRENCY, FREE_SHIPPING_OVER_CENTS, shippingFor, usd } from "@/lib/pricing";
import { TrashIcon } from "./Icons";
import { useShop } from "./ShopProvider";
import { TeeImage } from "./TeeImage";
import { btnBlock, btnLg, btnPrimary, h2, notice, noticeError, panel, section, wrap } from "./ui";

const smallStepBtn = "h-8 w-8 text-lg";

export function CartView({ cancelled }: { cancelled: boolean }) {
  const { cart, subtotalCents, setQty, remove } = useShop();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false); // state updates are async, a ref stops a double click

  // Coming back from the hosted page with Back restores this page from the bfcache.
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

  const checkout = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    const result = await startCheckout({ items: cart });
    if ("error" in result) {
      setError(result.error);
      setBusy(false);
      inFlight.current = false;
      return;
    }
    window.location.assign(result.url); // the BoomFi hosted checkout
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
          <button className={`${btnPrimary} ${btnLg} ${btnBlock}`} disabled={busy} onClick={checkout}>
            {busy ? "Opening checkout..." : "Checkout with BoomFi"}
          </button>
          {error && <div className={noticeError}>{error}</div>}
          <ol className="mt-[18px] list-decimal pl-[18px] text-sm leading-relaxed text-muted">
            <li>Our server opens a checkout session for this cart.</li>
            <li>You pay on the BoomFi hosted checkout (TEST).</li>
            <li>The session completes and we fulfil the order.</li>
          </ol>
        </aside>
      </div>
    </div>
  );
}
