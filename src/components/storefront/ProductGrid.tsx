"use client";
import { useState } from "react";
import type { Product, CardStyle } from "@/types";
import ProductCard from "./ProductCard";

const PAGE_SIZE = 24;

type SortKey = "relevance" | "price-asc" | "price-desc" | "name-asc";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "relevance",  label: "Relevância" },
  { key: "price-asc",  label: "Menor preço" },
  { key: "price-desc", label: "Maior preço" },
  { key: "name-asc",   label: "A–Z" },
];

interface Props {
  products: Product[];
  storeSlug: string;
  cardStyle?: CardStyle;
}

function sortProducts(products: Product[], sort: SortKey): Product[] {
  const arr = [...products];
  switch (sort) {
    case "price-asc":  return arr.sort((a, b) => a.price - b.price);
    case "price-desc": return arr.sort((a, b) => b.price - a.price);
    case "name-asc":   return arr.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
    default:           return arr;
  }
}

export default function ProductGrid({ products, storeSlug, cardStyle = "editorial" }: Props) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [sort, setSort] = useState<SortKey>("relevance");

  const sorted = sortProducts(products, sort);

  const gridClass =
    cardStyle === "minimal" ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5" :
    cardStyle === "bold"    ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-0" :
                              "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6";

  if (products.length === 0) {
    return (
      <div className="py-16 text-center" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
        Nenhum produto encontrado.
      </div>
    );
  }

  return (
    <div>
      {/* Sort bar */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-xs" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
          {products.length} {products.length === 1 ? "produto" : "produtos"}
        </p>
        <div className="flex items-center gap-1.5">
          <span className="text-xs" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>Ordenar:</span>
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value as SortKey); setVisible(PAGE_SIZE); }}
            className="text-xs border rounded px-2 py-1 outline-none"
            style={{
              background: "var(--color-bg)",
              color: "var(--color-text)",
              borderColor: "var(--color-border)",
              fontFamily: "var(--font-body)",
            }}
          >
            {SORT_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <div className={gridClass}>
        {sorted.slice(0, visible).map((p) => (
          <ProductCard key={p.id} product={p} storeSlug={storeSlug} cardStyle={cardStyle} />
        ))}
      </div>

      {visible < sorted.length && (
        <div className="mt-10 text-center">
          <button
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="px-6 py-2.5 rounded-sm text-sm font-medium border transition-colors hover:opacity-80"
            style={{ borderColor: "var(--color-accent)", color: "var(--color-accent)", background: "transparent", fontFamily: "var(--font-body)" }}
          >
            Ver mais ({sorted.length - visible} produtos)
          </button>
        </div>
      )}
    </div>
  );
}
