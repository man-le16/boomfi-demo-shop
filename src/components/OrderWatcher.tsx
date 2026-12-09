"use client";

import { useEffect } from "react";
import { reconcileOrder } from "@/app/actions";
import { useAutoRefresh } from "@/hooks/useAutoRefresh";
import { useShop } from "./ShopProvider";

// Keeps a pending order page fresh and empties the cart once the order is fulfilled.
export function OrderWatcher({ id, pending, fulfilled }: { id: string; pending: boolean; fulfilled: boolean }) {
  const { clear } = useShop();
  useAutoRefresh(pending, () => reconcileOrder(id));
  useEffect(() => {
    if (fulfilled) clear();
  }, [fulfilled, clear]);
  return null;
}
