"use client";
import { use, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MOCK_STORE } from "@/data/mock-store";
import { MOCK_PRODUCTS } from "@/data/mock-products";
import type { StoreConfig, Product } from "@/types";

function applyTheme(store: StoreConfig) {
  const root = document.documentElement;
  root.style.setProperty("--color-bg", store.theme.colorBg);
  root.style.setProperty("--color-text", store.theme.colorText);
  root.style.setProperty("--color-accent", store.theme.colorAccent);
  root.style.setProperty("--color-muted", store.theme.colorMuted);
  root.style.setProperty("--color-border", store.theme.colorBorder);
  root.style.setProperty("--font-display", store.theme.fontDisplay + ", Georgia, serif");
  root.style.setProperty("--font-body", store.theme.fontBody + ", system-ui, sans-serif");
  document.body.style.background = store.theme.colorBg;
}

export default function ProductPage({ params }: { params: Promise<{ store: string; id: string }> }) {
  const { id } = use(params);

  // Catalog from DB (Record), falling back to mock until first sync.
  const [catalog, setCatalog] = useState<Product[]>(MOCK_PRODUCTS);
  useEffect(() => {
    fetch(`/api/products?store=record`)
      .then((r) => r.json())
      .then((data: { products: Product[] }) => {
        if (Array.isArray(data.products) && data.products.length > 0) setCatalog(data.products);
      })
      .catch(() => { /* keep mock */ });
  }, []);

  const product = catalog.find((p) => p.id === id);

  const store = useMemo(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(`store_config_${MOCK_STORE.slug}`);
      if (saved) {
        try { return JSON.parse(saved) as StoreConfig; } catch { /* ignore */ }
      }
    }
    return MOCK_STORE;
  }, []);

  useEffect(() => { applyTheme(store); }, [store]);

  const related = useMemo(() =>
    product ? catalog.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3) : [],
    [product, catalog]
  );

  if (!product) {
    return (
      <main style={{ background: "var(--color-bg)", minHeight: "100vh" }} className="flex items-center justify-center">
        <p style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>Produto não encontrado.</p>
      </main>
    );
  }

  return (
    <main style={{ background: "var(--color-bg)", minHeight: "100vh", paddingBottom: "88px" }}>
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-8">
        <Link
          href={`/${store.slug}`}
          className="inline-flex items-center gap-1.5 text-sm mb-6 transition-opacity hover:opacity-70"
          style={{ color: "var(--color-accent)", fontFamily: "var(--font-body)" }}
        >
          ← {store.name}
        </Link>

        <div className="flex flex-col items-center">
          <div
            className="relative shadow-2xl rounded-sm mb-6"
            style={{ width: "min(280px, 70vw)", aspectRatio: "2/3" }}
          >
            <Image src={product.coverUrl} alt={product.title} fill className="object-cover rounded-sm" unoptimized />
          </div>

          <span
            className="text-xs font-medium px-3 py-1 rounded-full mb-3 uppercase tracking-wide"
            style={{ background: "var(--color-border)", color: "var(--color-muted)", fontFamily: "var(--font-body)" }}
          >
            {product.category}
          </span>

          <h1
            className="text-2xl md:text-3xl font-bold text-center mb-1 leading-tight"
            style={{ fontFamily: "var(--font-display)", color: "var(--color-text)" }}
          >
            {product.title}
          </h1>
          {product.author && (
            <p className="text-sm mb-2" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
              {product.author}
            </p>
          )}
          <p className="text-xl font-semibold mb-6" style={{ color: "var(--color-text)", fontFamily: "var(--font-body)" }}>
            {product.priceFormatted}
          </p>

          {/* Desktop CTA */}
          <a
            href={product.hotmartCheckoutUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:block w-full max-w-sm py-3 text-center text-base font-semibold rounded-sm transition-opacity hover:opacity-85 mb-8"
            style={{ background: "var(--color-accent)", color: "var(--color-bg)", fontFamily: "var(--font-body)" }}
          >
            Comprar agora — {product.priceFormatted}
          </a>

          <div className="w-full border-t pt-6" style={{ borderColor: "var(--color-border)" }}>
            <h2
              className="text-sm font-semibold uppercase tracking-wide mb-3"
              style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}
            >
              Sobre o livro
            </h2>
            <p
              className="text-base leading-relaxed"
              style={{ color: "var(--color-text)", fontFamily: "var(--font-body)" }}
            >
              {product.description}
            </p>
          </div>

          {related.length > 0 && (
            <div className="w-full mt-10">
              <h2
                className="text-sm font-semibold uppercase tracking-wide mb-4"
                style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}
              >
                Você também pode gostar
              </h2>
              <div className="flex flex-col gap-3">
                {related.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center gap-3 p-3 rounded-sm"
                    style={{ border: "1px solid var(--color-border)" }}
                  >
                    <Link href={`/${store.slug}/product/${r.id}`} className="flex-shrink-0">
                      <div className="relative rounded-sm overflow-hidden shadow-sm" style={{ width: 48, height: 72 }}>
                        <Image src={r.coverUrl} alt={r.title} fill className="object-cover" unoptimized />
                      </div>
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/${store.slug}/product/${r.id}`}>
                        <h3
                          className="text-sm font-semibold leading-snug line-clamp-2 mb-0.5"
                          style={{ fontFamily: "var(--font-display)", color: "var(--color-text)" }}
                        >
                          {r.title}
                        </h3>
                      </Link>
                      <p className="text-xs mb-1" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
                        {r.priceFormatted}
                      </p>
                    </div>
                    <a
                      href={r.hotmartCheckoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-shrink-0 px-3 py-1.5 text-xs font-medium rounded-sm transition-opacity hover:opacity-80"
                      style={{ background: "var(--color-accent)", color: "var(--color-bg)", fontFamily: "var(--font-body)" }}
                    >
                      Comprar
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky mobile CTA */}
      <div
        className="md:hidden fixed bottom-0 left-0 right-0 p-4 border-t"
        style={{ background: "var(--color-bg)", borderColor: "var(--color-border)" }}
      >
        <a
          href={product.hotmartCheckoutUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full py-3.5 text-center text-base font-semibold rounded-sm transition-opacity hover:opacity-85"
          style={{ background: "var(--color-accent)", color: "var(--color-bg)", fontFamily: "var(--font-body)" }}
        >
          Comprar agora — {product.priceFormatted}
        </a>
      </div>
    </main>
  );
}
