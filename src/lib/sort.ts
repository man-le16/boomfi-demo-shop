import type { Product } from "@/types";

export const SORT_KEYS = ["featured", "rating", "newest", "price-asc", "price-desc"] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export const parseSort = (v?: string): SortKey => (SORT_KEYS as readonly string[]).includes(v ?? "") ? (v as SortKey) : "featured";

export function sortProducts(list: Product[], key: SortKey): Product[] {
  const out = [...list];
  switch (key) {
    case "price-asc":
      return out.sort((a, b) => a.priceCents - b.priceCents);
    case "price-desc":
      return out.sort((a, b) => b.priceCents - a.priceCents);
    case "rating":
      return out.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    case "newest":
      return out.sort((a, b) => Number(b.badge === "New") - Number(a.badge === "New"));
    default:
      return out.sort((a, b) => b.reviews - a.reviews);
  }
}
