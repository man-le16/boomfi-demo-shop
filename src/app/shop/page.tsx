import Link from "next/link";
import { COLLECTIONS, products } from "@/catalog";
import { ProductCard } from "@/components/ProductCard";
import { SortSelect } from "@/components/SortSelect";
import { grid4, h2, notice, section, sectionHead, wrap } from "@/components/ui";
import { parseSort, sortProducts } from "@/lib/sort";

type Params = { collection?: string; q?: string; sort?: string };

const pill = (on: boolean) => `rounded-full border px-4 py-2 font-medium ${on ? "border-brand bg-brand text-white" : "border-line bg-white"}`;

export default async function Shop({ searchParams }: { searchParams: Promise<Params> }) {
  const { collection = "", q = "", sort: rawSort } = await searchParams;
  const sort = parseSort(rawSort);
  const needle = q.trim().toLowerCase();

  const filtered = products.filter(
    (p) =>
      (!collection || p.collection === collection) &&
      (!needle || `${p.name} ${p.tagline} ${p.colorName} ${p.collection}`.toLowerCase().includes(needle)),
  );

  const href = (c: string) => {
    const next = new URLSearchParams();
    if (c) next.set("collection", c);
    if (q) next.set("q", q);
    if (rawSort) next.set("sort", rawSort);
    const qs = next.toString();
    return qs ? `/shop?${qs}` : "/shop";
  };
  const keep: Record<string, string> = {};
  if (collection) keep.collection = collection;
  if (q) keep.q = q;

  return (
    <div className={`${wrap} ${section}`}>
      <div className={sectionHead}>
        <div>
          <h2 className={h2}>{collection || "All T-Shirts"}</h2>
          <p className="mt-1.5 text-muted">
            {filtered.length} {filtered.length === 1 ? "style" : "styles"}
            {q && <> matching “{q}”</>}
          </p>
        </div>
        <SortSelect value={sort} basePath="/shop" params={keep} />
      </div>
      <div className="mb-6 flex flex-wrap gap-2.5">
        <Link href={href("")} className={pill(!collection)}>
          All
        </Link>
        {COLLECTIONS.map((c) => (
          <Link key={c} href={href(c)} className={pill(collection === c)}>
            {c}
          </Link>
        ))}
      </div>
      {filtered.length === 0 ? (
        <div className={notice}>No T-shirts match your search.</div>
      ) : (
        <div className={grid4}>
          {sortProducts(filtered, sort).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
