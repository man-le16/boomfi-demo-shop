"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@/types";
import { CartIcon } from "./Icons";
import { FavButton } from "./FavButton";
import { useShop } from "./ShopProvider";
import { btnLg, btnOutline, btnPrimary, stepperBtn } from "./ui";

const label = "mb-2.5 block font-semibold";

export function PurchasePanel({ product: p }: { product: Product }) {
  const { add, showToast } = useShop();
  const router = useRouter();
  const [size, setSize] = useState("M");
  const [qty, setQty] = useState(1);

  const addToCart = () => {
    add(p.id, size, qty);
    showToast(`${p.name} (${size}) added to cart`);
  };

  return (
    <>
      <div className="my-5">
        <span className={label}>Colour</span>
        <div className="flex items-center gap-2.5">
          <i className="h-[22px] w-[22px] rounded-full border border-line" style={{ background: p.color }} /> {p.colorName}
        </div>
      </div>
      <div className="my-5">
        <span className={label}>Size</span>
        <div className="flex flex-wrap gap-2">
          {p.sizes.map((s) => (
            <button
              key={s}
              onClick={() => setSize(s)}
              className={`h-11 min-w-[52px] rounded-[10px] border font-semibold ${s === size ? "border-brand bg-brand-soft text-brand" : "border-line bg-white"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="my-5">
        <span className={label}>Quantity</span>
        <div className="inline-flex items-center rounded-[10px] border border-line">
          <button className={stepperBtn} onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Less">
            −
          </button>
          <span className="min-w-9 text-center font-semibold">{qty}</span>
          <button className={stepperBtn} onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="More">
            +
          </button>
        </div>
      </div>
      <div className="mb-5 mt-7 flex gap-3">
        <button className={`${btnPrimary} ${btnLg}`} onClick={addToCart}>
          <CartIcon width={20} height={20} /> Add to Cart
        </button>
        <button
          className={`${btnOutline} ${btnLg}`}
          onClick={() => {
            add(p.id, size, qty);
            router.push("/cart");
          }}
        >
          Buy now
        </button>
        <FavButton id={p.id} size={20} className="h-[50px] w-[50px] rounded-[10px] border border-line bg-white" />
      </div>
    </>
  );
}
