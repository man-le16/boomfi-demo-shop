"use client";

import { useShop } from "./ShopProvider";

export function Toast() {
  const { toast } = useShop();
  if (!toast) return null;
  return <div className="fixed bottom-7 left-1/2 z-50 -translate-x-1/2 rounded-[10px] bg-ink px-5 py-3 text-white shadow-2xl">{toast}</div>;
}
