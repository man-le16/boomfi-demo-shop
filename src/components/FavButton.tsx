"use client";

import { HeartIcon } from "./Icons";
import { useShop } from "./ShopProvider";

export function FavButton({ id, className = "", size = 18 }: { id: string; className?: string; size?: number }) {
  const { favs, toggleFav } = useShop();
  const fav = favs.includes(id);
  return (
    <button
      className={`grid place-items-center ${fav ? "text-pink-600" : "text-gray-700"} ${className}`}
      onClick={() => toggleFav(id)}
      aria-label={fav ? "Remove from favourites" : "Add to favourites"}
    >
      <HeartIcon width={size} height={size} filled={fav} />
    </button>
  );
}
