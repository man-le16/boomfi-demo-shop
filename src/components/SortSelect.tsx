"use client";

import { useRouter } from "next/navigation";
import type { SortKey } from "@/lib/sort";

// Sorting lives in the URL (?sort=), so the server component re-renders the list.
export function SortSelect({ value, basePath, params }: { value: SortKey; basePath: string; params: Record<string, string> }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 rounded-[10px] border border-line px-3 py-2 text-sm text-muted">
      Sort by:
      <select
        value={value}
        onChange={(e) => {
          const next = new URLSearchParams({ ...params, sort: e.target.value });
          router.push(`${basePath}?${next}`);
        }}
        className="bg-transparent font-semibold text-ink outline-none"
      >
        <option value="featured">Featured</option>
        <option value="rating">Top rated</option>
        <option value="newest">Newest</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
      </select>
    </label>
  );
}
