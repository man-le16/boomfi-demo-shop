export function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span className="tracking-[1px]" aria-label={`${rating} out of 5`}>
      {"★★★★★".split("").map((s, i) => (
        <span key={i} className={i < full ? "text-amber-500" : "text-gray-300"}>
          {s}
        </span>
      ))}
    </span>
  );
}

export function Badge({ kind }: { kind: "Bestseller" | "New" }) {
  return (
    <span
      className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold text-white ${kind === "New" ? "bg-green-700" : "bg-brand"}`}
    >
      {kind}
    </span>
  );
}
