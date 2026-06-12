"use client";
import Image from "next/image";
import Link from "next/link";
import type { Product, CardStyle } from "@/types";

interface Props {
  product: Product;
  storeSlug: string;
  cardStyle?: CardStyle;
}

const BADGE_MAP: Record<string, { label: string; bg: string; text: string }> = {
  "lancamento":    { label: "Novo",        bg: "#0369A1", text: "#fff" },
  "mais-vendidos": { label: "Mais vendido", bg: "#B85436", text: "#fff" },
  "destaque":      { label: "Destaque",     bg: "#7C3AED", text: "#fff" },
  "oferta":        { label: "Oferta",       bg: "#16A34A", text: "#fff" },
};

function Badge({ tag }: { tag: string }) {
  const b = BADGE_MAP[tag];
  if (!b) return null;
  return (
    <span
      className="absolute top-2 left-2 z-10 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm"
      style={{ background: b.bg, color: b.text }}
    >
      {b.label}
    </span>
  );
}

export default function ProductCard({ product, storeSlug, cardStyle = "editorial" }: Props) {
  const badge = product.tags.find((t) => BADGE_MAP[t]);

  // Style variants
  const coverRadius =
    cardStyle === "bold" ? "rounded-none" :
    cardStyle === "minimal" ? "rounded-md" :
    "rounded-sm";

  const coverShadow =
    cardStyle === "minimal" ? "" :
    cardStyle === "bold" ? "" :
    "shadow-[0_4px_16px_rgba(0,0,0,0.12)]";

  const cardBorder =
    cardStyle === "bold"
      ? `1px solid var(--color-border)`
      : cardStyle === "minimal"
      ? `1px solid var(--color-border)`
      : "none";

  const cardPadding =
    cardStyle === "bold" ? "p-3" :
    cardStyle === "minimal" ? "p-2" :
    "";

  const btnRadius =
    cardStyle === "bold" ? "rounded-none" :
    cardStyle === "minimal" ? "rounded-full" :
    "rounded-sm";

  return (
    <div
      className={`group flex flex-col ${cardPadding}`}
      style={cardBorder ? { border: cardBorder, background: "var(--color-bg)" } : {}}
    >
      <Link href={`/${storeSlug}/product/${product.id}`} className="block">
        <div
          className={`relative w-full overflow-hidden ${coverRadius} ${coverShadow} mb-3 transition-transform duration-300 group-hover:scale-[1.02]`}
          style={{ aspectRatio: "2/3" }}
        >
          {badge && <Badge tag={badge} />}
          {!product.isAvailable && (
            <div className="absolute inset-0 z-10 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.45)" }}>
              <span className="text-white text-xs font-semibold uppercase tracking-wide bg-black/60 px-3 py-1 rounded-full">
                Esgotado
              </span>
            </div>
          )}
          <Image
            src={product.coverUrl}
            alt={product.title}
            fill
            className="object-cover"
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
        <p className="text-sm font-semibold mb-2.5" style={{ color: "var(--color-text)", fontFamily: "var(--font-body)" }}>
          {product.priceFormatted}
        </p>
      </Link>

      <a
        href={product.hotmartCheckoutUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-auto block w-full py-2 text-center text-sm font-semibold transition-opacity hover:opacity-85 ${btnRadius}`}
        style={{ background: "var(--color-accent)", color: "var(--color-bg)", fontFamily: "var(--font-body)" }}
      >
        Comprar agora
      </a>
    </div>
  );
}
