"use client";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types";

interface Props {
  product: Product;
  storeSlug: string;
}

export default function ProductCard({ product, storeSlug }: Props) {
  return (
    <div className="group flex flex-col">
      <Link href={`/${storeSlug}/product/${product.id}`} className="block">
        <div className="relative w-full overflow-hidden rounded-sm shadow-md mb-3" style={{ aspectRatio: "2/3" }}>
          <Image
            src={product.coverUrl}
            alt={product.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            unoptimized
          />
        </div>
        <h3
          className="text-sm font-semibold leading-snug mb-0.5 line-clamp-2"
          style={{ fontFamily: "var(--font-display)", color: "var(--color-text)" }}
        >
          {product.title}
        </h3>
        {product.author && (
          <p className="text-xs mb-1" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
            {product.author}
          </p>
        )}
        <p className="text-sm font-semibold mb-2" style={{ color: "var(--color-text)", fontFamily: "var(--font-body)" }}>
          {product.priceFormatted}
        </p>
      </Link>
      <a
        href={product.hotmartCheckoutUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto block w-full py-2 text-center text-sm font-medium rounded-sm transition-opacity hover:opacity-85"
        style={{ background: "var(--color-accent)", color: "var(--color-bg)", fontFamily: "var(--font-body)" }}
      >
        Comprar agora
      </a>
    </div>
  );
}
