"use client";

import { useCallback, useMemo } from "react";
import { productById } from "@/catalog";
import type { CartItem } from "@/types";
import { useLocalStorage } from "./useLocalStorage";

const MAX_QTY = 10;

export function useCart() {
  const [cart, setCart] = useLocalStorage<CartItem[]>("teestore.cart.v1", []);

  const add = useCallback(
    (productId: string, size: string, quantity = 1) =>
      setCart((prev) => {
        const hit = prev.find((i) => i.productId === productId && i.size === size);
        if (hit) return prev.map((i) => (i === hit ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity) } : i));
        return [...prev, { productId, size, quantity }];
      }),
    [setCart],
  );

  const setQty = useCallback(
    (productId: string, size: string, quantity: number) =>
      setCart((prev) =>
        prev.map((i) => (i.productId === productId && i.size === size ? { ...i, quantity: Math.max(1, Math.min(MAX_QTY, quantity)) } : i)),
      ),
    [setCart],
  );

  const remove = useCallback(
    (productId: string, size: string) => setCart((prev) => prev.filter((i) => !(i.productId === productId && i.size === size))),
    [setCart],
  );

  const clear = useCallback(() => setCart([]), [setCart]);

  const { count, subtotalCents } = useMemo(
    () => ({
      count: cart.reduce((n, i) => n + i.quantity, 0),
      subtotalCents: cart.reduce((sum, i) => sum + (productById.get(i.productId)?.priceCents ?? 0) * i.quantity, 0),
    }),
    [cart],
  );

  return { cart, count, subtotalCents, add, setQty, remove, clear };
}
