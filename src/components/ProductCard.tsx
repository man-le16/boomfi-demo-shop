import Link from "next/link";
import { usd } from "@/lib/pricing";
import type { Product } from "@/types";
import { AddToCartButton } from "./AddToCartButton";
import { FavButton } from "./FavButton";
import { Badge, Stars } from "./Stars";
import { TeeImage } from "./TeeImage";

export function ProductCard({ product }: { product: Product }) {
  const defaultSize = product.sizes.includes("M") ? "M" : (product.sizes[0] ?? "M");
  return (
    <article className="relative overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl">
      <Link href={`/product/${product.id}`} className="block aspect-[1/0.86] bg-gradient-to-b from-gray-100 to-gray-200 p-2.5">
        <TeeImage color={product.color} ink={product.ink} accent={product.accent} design={product.design} className="h-full w-full" />
      </Link>
      {product.badge && <Badge kind={product.badge} />}
      <FavButton id={product.id} className="absolute right-2.5 top-2.5 h-9 w-9 rounded-full bg-white/90 shadow" />
      <div className="px-4 pb-4 pt-3.5">
        <Link href={`/product/${product.id}`}>
          <h3 className="text-[1.08rem] font-bold tracking-tight">{product.name}</h3>
        </Link>
        <p className="mb-3 mt-1 text-sm text-muted">{product.tagline}</p>
        <div className="mb-3 flex items-center justify-between">
          <strong className="text-xl">{usd(product.priceCents)}</strong>
          <span className="flex items-center gap-1 text-[0.82rem]">
            <Stars rating={product.rating} /> <span className="text-muted">({product.reviews})</span>
          </span>
        </div>
        <AddToCartButton productId={product.id} size={defaultSize} />
      </div>
    </article>
  );
}
