"use client";

import { productById } from "@/catalog";
import { CartIcon } from "./Icons";
import { useShop } from "./ShopProvider";
import { btnBlock, btnPrimary } from "./ui";

export function AddToCartButton({ productId, size }: { productId: string; size: string }) {
  const { add, showToast } = useShop();
  return (
    <button
      className={`${btnPrimary} ${btnBlock}`}
      onClick={() => {
        add(productId, size);
        showToast(`${productById.get(productId)?.name ?? "Item"} (${size}) added to cart`);
      }}
    >
      <CartIcon width={18} height={18} /> Add to Cart
    </button>
  );
}
