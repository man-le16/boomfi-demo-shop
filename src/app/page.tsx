import Link from "next/link";
import { COLLECTIONS, products } from "@/catalog";
import { ArrowRight, BoltIcon, ReturnIcon, ShieldIcon, TruckIcon } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import { SortSelect } from "@/components/SortSelect";
import { TeeImage } from "@/components/TeeImage";
import { btnLg, btnOutline, btnPrimary, grid4, h2, section, sectionHead, wrap } from "@/components/ui";
import { FREE_SHIPPING_OVER_CENTS, usd } from "@/lib/pricing";
import { parseSort, sortProducts } from "@/lib/sort";
import type { ReactNode } from "react";

function Perk({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex items-center justify-center gap-3.5 px-3 py-5 text-brand lg:[&:not(:last-child)]:border-r lg:[&:not(:last-child)]:border-line">
      {icon}
      <div className="grid text-ink">
        <strong>{title}</strong>
        <span className="text-sm text-muted">{text}</span>
      </div>
    </div>
  );
}

export default async function Home({ searchParams }: { searchParams: Promise<{ sort?: string }> }) {
  const sort = parseSort((await searchParams).sort);
  const a = products.find((p) => p.id === "mountain-explorer");
  const b = products.find((p) => p.id === "sunset-waves");
  const freeOver = usd(FREE_SHIPPING_OVER_CENTS).replace(".00", "");

  return (
    <>
      <section className="overflow-hidden bg-gradient-to-br from-[#c9d9ef] via-[#dcd5f2] to-[#e9e2f7]">
        <div className={`${wrap} grid min-h-[360px] items-center py-8 lg:grid-cols-[1.05fr_1fr] lg:py-0`}>
          <div>
            <span className="text-base font-bold tracking-[0.08em] text-brand">PREMIUM T-SHIRTS</span>
            <h1 className="my-3.5 text-5xl font-extrabold tracking-tight lg:text-6xl">Wear Your Style</h1>
            <p className="mb-7 text-xl text-[#3a3a4f]">
              High-quality, comfortable, and stylish T-shirts
              <br />
              for every mood and occasion.
            </p>
            <div className="flex gap-4">
              <Link href="/shop" className={`${btnPrimary} ${btnLg}`}>
                Shop Collection <ArrowRight />
              </Link>
              <Link href="/shop" className={`${btnOutline} ${btnLg}`}>
                View All
              </Link>
            </div>
          </div>
          <div className="relative mt-6 h-[280px] lg:mt-0 lg:h-[360px]" aria-hidden="true">
            {a && (
              <TeeImage
                className="absolute left-[6%] top-7 w-[260px] -rotate-6 drop-shadow-2xl lg:w-[320px]"
                color={a.color}
                ink={a.ink}
                accent={a.accent}
                design={a.design}
              />
            )}
            {b && (
              <TeeImage
                className="absolute right-[2%] top-14 w-[240px] rotate-6 drop-shadow-2xl lg:w-[300px]"
                color={b.color}
                ink={b.ink}
                accent={b.accent}
                design={b.design}
              />
            )}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-soft">
        <div className={`${wrap} grid grid-cols-2 lg:grid-cols-4`}>
          <Perk icon={<TruckIcon />} title="Free Shipping" text={`On orders over ${freeOver}`} />
          <Perk icon={<ShieldIcon />} title="Secure Checkout" text="Powered by BoomFi" />
          <Perk icon={<BoltIcon />} title="Fast & Reliable" text="Quick and seamless payments" />
          <Perk icon={<ReturnIcon />} title="Easy Returns" text="30-day return policy" />
        </div>
      </section>

      <section className={`${wrap} ${section}`}>
        <div className={sectionHead}>
          <div>
            <h2 className={h2}>Featured T-Shirts</h2>
            <p className="mt-1.5 text-muted">Our best-selling and trending T-shirts, loved by customers.</p>
          </div>
          <SortSelect value={sort} basePath="/" params={{}} />
        </div>
        <div className={grid4}>
          {sortProducts(products, sort)
            .slice(0, 8)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
        <div className="mt-8 text-center">
          <Link href="/shop" className={`${btnOutline} ${btnLg}`}>
            View all {products.length} T-shirts
          </Link>
        </div>
      </section>

      <section className={`${wrap} ${section}`}>
        <div className={sectionHead}>
          <h2 className={h2}>Shop by collection</h2>
        </div>
        <div className={grid4}>
          {COLLECTIONS.map((c) => {
            const sample = products.find((p) => p.collection === c);
            return (
              <Link
                key={c}
                href={`/shop?collection=${encodeURIComponent(c)}`}
                className="grid gap-0.5 rounded-2xl border border-line bg-gradient-to-b from-white to-soft p-3.5 hover:border-brand"
              >
                {sample && <TeeImage className="h-[150px] w-full" color={sample.color} ink={sample.ink} accent={sample.accent} design={sample.design} />}
                <strong>{c}</strong>
                <span className="text-muted">{products.filter((p) => p.collection === c).length} styles</span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
