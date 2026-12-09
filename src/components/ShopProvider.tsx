"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useCart } from "@/hooks/useCart";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useToast } from "@/hooks/useToast";

type Cart = ReturnType<typeof useCart>;
interface Shop extends Cart {
  favs: string[];
  toggleFav: (id: string) => void;
  toast: string;
  showToast: (m: string) => void;
}

const ShopContext = createContext<Shop | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const cart = useCart();
  const [favs, setFavs] = useLocalStorage<string[]>("teestore.favs.v1", []);
  const { message, show } = useToast();

  const value = useMemo<Shop>(
    () => ({
      ...cart,
      favs,
      toggleFav: (id) => setFavs((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id])),
      toast: message,
      showToast: show,
    }),
    [cart, favs, setFavs, message, show],
  );
  return <ShopContext value={value}>{children}</ShopContext>;
}

export function useShop(): Shop {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop outside ShopProvider");
  return ctx;
}
