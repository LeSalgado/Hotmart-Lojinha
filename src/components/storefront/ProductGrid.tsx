"use client";
import { useState } from "react";
import type { Product } from "@/types";
import ProductCard from "./ProductCard";

const PAGE_SIZE = 24;

interface Props {
  products: Product[];
  storeSlug: string;
}

export default function ProductGrid({ products, storeSlug }: Props) {
  const [visible, setVisible] = useState(PAGE_SIZE);

  if (products.length === 0) {
    return (
      <div className="py-16 text-center" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
        Nenhum produto encontrado.
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6">
        {products.slice(0, visible).map((p) => (
          <ProductCard key={p.id} product={p} storeSlug={storeSlug} />
        ))}
      </div>
      {visible < products.length && (
        <div className="mt-10 text-center">
          <button
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="px-6 py-2.5 rounded-sm text-sm font-medium border transition-colors hover:opacity-80"
            style={{
              borderColor: "var(--color-accent)",
              color: "var(--color-accent)",
              background: "transparent",
              fontFamily: "var(--font-body)",
            }}
          >
            Ver mais ({products.length - visible} produtos)
          </button>
        </div>
      )}
    </div>
  );
}
