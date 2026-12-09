import Link from "next/link";
import { products, productById } from "@/catalog";
import { ProductCard } from "@/components/ProductCard";
import { PurchasePanel } from "@/components/PurchasePanel";
import { Badge, Stars } from "@/components/Stars";
import { TeeImage } from "@/components/TeeImage";
import { grid4, h2, notice, section, sectionHead, wrap } from "@/components/ui";
import { FREE_SHIPPING_OVER_CENTS, usd } from "@/lib/pricing";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = productById.get(id);

  if (!p) {
    return (
      <div className={`${wrap} ${section}`}>
        <div className={notice}>
          That T-shirt does not exist. <Link href="/shop" className="text-brand underline">Back to the shop</Link>
        </div>
      </div>
    );
  }

  const related = products.filter((x) => x.collection === p.collection && x.id !== p.id).slice(0, 4);

  return (
    <div className={`${wrap} ${section}`}>
      <p className="mb-4 text-sm text-muted">
        <Link href="/">Home</Link> / <Link href={`/shop?collection=${encodeURIComponent(p.collection)}`}>{p.collection}</Link> / {p.name}
      </p>
      <div className="grid gap-11 lg:grid-cols-2">
        <div className="relative rounded-2xl bg-gradient-to-b from-gray-100 to-gray-200 p-6">
          <TeeImage color={p.color} ink={p.ink} accent={p.accent} design={p.design} className="w-full" />
          {p.badge && <Badge kind={p.badge} />}
        </div>
        <div>
          <h1 className="mb-2 text-4xl font-extrabold tracking-tight">{p.name}</h1>
          <div className="flex items-center gap-1 text-sm">
            <Stars rating={p.rating} /> <span className="text-muted">{p.rating} · {p.reviews} reviews</span>
          </div>
          <div className="my-3 text-3xl font-extrabold">{usd(p.priceCents)}</div>
          <p>{p.description}</p>
          <PurchasePanel product={p} />
          <ul className="list-disc pl-[18px] leading-8 text-muted">
            <li>Free shipping over {usd(FREE_SHIPPING_OVER_CENTS).replace(".00", "")}</li>
            <li>30-day return policy</li>
            <li>Pre-shrunk, machine washable</li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className={section}>
          <div className={sectionHead}>
            <h2 className={h2}>More from {p.collection}</h2>
          </div>
          <div className={grid4}>
            {related.map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
