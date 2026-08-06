"use client";
import { use, useEffect, useMemo, useRef, useState } from "react";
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

/** Splits the plain-text (already HTML-stripped) description into clean paragraphs. */
function toParagraphs(text: string): string[] {
  return text
    .split(/\n+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length > 0);
}

export default function ProductPage({ params }: { params: Promise<{ store: string; id: string }> }) {
  const { id } = use(params);

  const [catalog, setCatalog] = useState<Product[]>(MOCK_PRODUCTS);
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const buyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch(`/api/products?store=record`)
      .then((r) => r.json())
      .then((data: { products: Product[] }) => {
        if (Array.isArray(data.products) && data.products.length > 0) setCatalog(data.products);
      })
      .catch(() => { /* keep mock */ });
  }, []);

  const product = catalog.find((p) => p.id === id);

  // Start from MOCK_STORE on both server and first client render to avoid a
  // hydration mismatch; read any saved theme only after mount.
  const [store, setStore] = useState<StoreConfig>(MOCK_STORE);
  useEffect(() => {
    const saved = localStorage.getItem(`store_config_${MOCK_STORE.slug}`);
    if (saved) {
      try { setStore(JSON.parse(saved) as StoreConfig); } catch { /* ignore */ }
    }
  }, []);

  useEffect(() => { applyTheme(store); }, [store]);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, []);

  // Reveal the floating buy bar once the in-page CTA scrolls out of view.
  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setShowStickyBar(!entry.isIntersecting),
      { rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [product]);

  const related = useMemo(() =>
    product ? catalog.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 8) : [],
    [product, catalog]
  );

  const paragraphs = useMemo(() => product ? toParagraphs(product.description) : [], [product]);
  const isLong = paragraphs.length > 3 || product?.description.length! > 700;
  const visibleParagraphs = expanded || !isLong ? paragraphs : paragraphs.slice(0, 2);

  if (!product) {
    return (
      <main style={{ background: "var(--color-bg)", minHeight: "100vh" }} className="flex items-center justify-center">
        <div className="text-center">
          <p style={{ color: "var(--color-text)", fontFamily: "var(--font-display)" }} className="text-2xl font-bold mb-2">
            Produto não encontrado
          </p>
          <Link href={`/${store.slug}`} style={{ color: "var(--color-accent)", fontFamily: "var(--font-body)" }} className="text-sm hover:opacity-70">
            ← Voltar para a loja
          </Link>
        </div>
      </main>
    );
  }

  const buyUrl = product.hotmartCheckoutUrl;

  return (
    <main style={{ background: "var(--color-bg)", minHeight: "100vh", paddingBottom: "96px" }}>
      {/* ── Slim top bar ───────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md"
        style={{
          background: "color-mix(in srgb, var(--color-bg) 82%, transparent)",
          borderBottom: "1px solid color-mix(in srgb, var(--color-border) 60%, transparent)",
        }}
      >
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            href={`/${store.slug}`}
            className="inline-flex items-center gap-2 text-sm font-medium transition-opacity hover:opacity-60"
            style={{ color: "var(--color-text)", fontFamily: "var(--font-body)" }}
          >
            <span className="text-lg leading-none">←</span>
            {store.logoUrl ? (
              <span className="relative h-6 w-auto inline-flex items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={store.logoUrl} alt={store.name} className="h-6 w-auto object-contain" />
              </span>
            ) : (
              <span style={{ fontFamily: "var(--font-display)" }} className="font-bold tracking-tight">{store.name}</span>
            )}
          </Link>
          <span
            className="text-[11px] uppercase tracking-[0.15em] font-medium hidden sm:block"
            style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}
          >
            Loja oficial
          </span>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Ambient color-bleed backdrop from the cover itself */}
        <div aria-hidden className="absolute inset-0 -z-10 pointer-events-none">
          <Image
            src={product.coverUrl}
            alt=""
            fill
            unoptimized
            className="object-cover scale-150 blur-3xl opacity-40"
            style={{ transform: "scale(1.8)" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, color-mix(in srgb, var(--color-bg) 55%, transparent) 0%, color-mix(in srgb, var(--color-bg) 80%, transparent) 55%, var(--color-bg) 100%)",
            }}
          />
        </div>

        <div className="max-w-5xl mx-auto px-4 pt-10 pb-12 md:pt-16 md:pb-16">
          <div className="flex flex-col md:flex-row md:items-center gap-10 md:gap-14">
            {/* Cover */}
            <div
              className="flex-shrink-0 mx-auto md:mx-0 transition-all duration-700 ease-out"
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? "translateY(0)" : "translateY(16px)",
              }}
            >
              <div className="relative group" style={{ perspective: "1200px" }}>
                <div
                  className="relative rounded-md overflow-hidden transition-transform duration-500 group-hover:[transform:rotateY(-6deg)]"
                  style={{
                    width: "clamp(200px, 60vw, 300px)",
                    aspectRatio: "2/3",
                    boxShadow:
                      "0 2px 4px rgba(0,0,0,0.10), 0 12px 28px rgba(0,0,0,0.22), 0 40px 80px rgba(0,0,0,0.28)",
                  }}
                >
                  <Image src={product.coverUrl} alt={product.title} fill className="object-cover" unoptimized priority />
                  {/* Spine sheen */}
                  <div
                    aria-hidden
                    className="absolute inset-y-0 left-0 w-[10%]"
                    style={{ background: "linear-gradient(to right, rgba(0,0,0,0.22), transparent)" }}
                  />
                </div>
              </div>
            </div>

            {/* Buy info */}
            <div
              className="flex-1 min-w-0 transition-all duration-700 ease-out"
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? "translateY(0)" : "translateY(16px)",
                transitionDelay: "120ms",
              }}
            >
              {/* Publisher + category */}
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <span
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wide"
                  style={{ background: "var(--color-accent)", color: "var(--color-bg)", fontFamily: "var(--font-body)" }}
                >
                  {store.name}
                </span>
                {product.category && (
                  <span
                    className="text-[11px] font-medium px-2.5 py-1 rounded-full uppercase tracking-wide"
                    style={{
                      background: "color-mix(in srgb, var(--color-border) 50%, transparent)",
                      color: "var(--color-muted)",
                      fontFamily: "var(--font-body)",
                    }}
                  >
                    {product.category}
                  </span>
                )}
              </div>

              <h1
                className="text-3xl md:text-5xl font-bold leading-[1.05] tracking-tight mb-3"
                style={{ fontFamily: "var(--font-display)", color: "var(--color-text)" }}
              >
                {product.title}
              </h1>

              {product.author && (
                <p className="text-base md:text-lg mb-6" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
                  por <span style={{ color: "var(--color-text)" }} className="font-medium">{product.author}</span>
                </p>
              )}

              {/* Price */}
              <div className="flex items-baseline gap-2 mb-6">
                <span
                  className="text-3xl md:text-4xl font-bold"
                  style={{ color: "var(--color-text)", fontFamily: "var(--font-body)" }}
                >
                  {product.priceFormatted}
                </span>
                <span className="text-sm" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
                  à vista
                </span>
              </div>

              {/* CTA */}
              <div ref={buyRef}>
                <a
                  href={buyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-center gap-2 w-full md:max-w-sm py-4 text-center text-base font-semibold rounded-xl transition-all hover:opacity-90 hover:-translate-y-0.5 active:translate-y-0"
                  style={{
                    background: "var(--color-accent)",
                    color: "var(--color-bg)",
                    fontFamily: "var(--font-body)",
                    boxShadow: "0 8px 24px color-mix(in srgb, var(--color-accent) 35%, transparent)",
                  }}
                >
                  Comprar agora
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </a>
              </div>

              {/* Trust signals */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5">
                {[
                  { icon: "🔒", label: "Pagamento seguro" },
                  { icon: "⚡", label: "Acesso ao checkout Hotmart" },
                  { icon: "📦", label: "Frete calculado no checkout" },
                ].map((t) => (
                  <div key={t.label} className="flex items-center gap-1.5">
                    <span className="text-sm">{t.icon}</span>
                    <span className="text-xs" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
                      {t.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Description ────────────────────────────────────────────────── */}
      <section className="max-w-2xl mx-auto px-4 pb-4">
        <div className="border-t pt-10" style={{ borderColor: "color-mix(in srgb, var(--color-border) 60%, transparent)" }}>
          <h2
            className="text-xs font-semibold uppercase tracking-[0.18em] mb-5"
            style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}
          >
            Sobre o livro
          </h2>

          <div className="relative">
            <div
              className="space-y-4 transition-all"
              style={{
                maxHeight: !expanded && isLong ? "20rem" : "none",
                overflow: !expanded && isLong ? "hidden" : "visible",
              }}
            >
              {visibleParagraphs.map((para, i) => (
                <p
                  key={i}
                  className="text-[17px] leading-[1.75]"
                  style={{ color: "var(--color-text)", fontFamily: "var(--font-body)" }}
                >
                  {para}
                </p>
              ))}
            </div>

            {/* Fade + read-more */}
            {isLong && !expanded && (
              <div
                className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none"
                style={{ background: "linear-gradient(to bottom, transparent, var(--color-bg))" }}
              />
            )}
          </div>

          {isLong && (
            <button
              onClick={() => setExpanded((v) => !v)}
              className="mt-4 text-sm font-semibold inline-flex items-center gap-1.5 transition-opacity hover:opacity-70"
              style={{ color: "var(--color-accent)", fontFamily: "var(--font-body)" }}
            >
              {expanded ? "Ler menos" : "Ler mais"}
              <span className={`transition-transform ${expanded ? "rotate-180" : ""}`}>↓</span>
            </button>
          )}

          {/* Tags */}
          {product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-8">
              {product.tags.slice(0, 8).map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-3 py-1 rounded-full"
                  style={{
                    border: "1px solid color-mix(in srgb, var(--color-border) 70%, transparent)",
                    color: "var(--color-muted)",
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Related ────────────────────────────────────────────────────── */}
      {related.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 pt-12 pb-16">
          <h2
            className="text-xs font-semibold uppercase tracking-[0.18em] mb-5"
            style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}
          >
            Você também pode gostar
          </h2>
          <div className="flex gap-5 overflow-x-auto pb-4 -mx-4 px-4 snap-x" style={{ scrollbarWidth: "thin" }}>
            {related.map((r) => (
              <Link
                key={r.id}
                href={`/${store.slug}/product/${r.id}`}
                className="group flex-shrink-0 w-[140px] snap-start"
              >
                <div
                  className="relative rounded-md overflow-hidden mb-3 transition-transform duration-300 group-hover:-translate-y-1"
                  style={{
                    aspectRatio: "2/3",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.12), 0 10px 24px rgba(0,0,0,0.16)",
                  }}
                >
                  <Image src={r.coverUrl} alt={r.title} fill className="object-cover" unoptimized />
                </div>
                <h3
                  className="text-sm font-semibold leading-snug line-clamp-2 mb-0.5"
                  style={{ fontFamily: "var(--font-display)", color: "var(--color-text)" }}
                >
                  {r.title}
                </h3>
                <p className="text-xs" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
                  {r.priceFormatted}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer
        className="max-w-5xl mx-auto px-4 py-8 border-t text-center"
        style={{ borderColor: "color-mix(in srgb, var(--color-border) 50%, transparent)" }}
      >
        <p className="text-xs" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
          Loja oficial · {store.name} · pagamento processado pela Hotmart
        </p>
      </footer>

      {/* ── Floating buy bar (appears on scroll) ──────────────────────── */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40 transition-all duration-300"
        style={{
          transform: showStickyBar ? "translateY(0)" : "translateY(110%)",
          opacity: showStickyBar ? 1 : 0,
        }}
      >
        <div
          className="backdrop-blur-md border-t"
          style={{
            background: "color-mix(in srgb, var(--color-bg) 88%, transparent)",
            borderColor: "color-mix(in srgb, var(--color-border) 60%, transparent)",
            boxShadow: "0 -8px 24px rgba(0,0,0,0.10)",
          }}
        >
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
            <div className="relative rounded overflow-hidden flex-shrink-0 hidden sm:block" style={{ width: 36, height: 54 }}>
              <Image src={product.coverUrl} alt="" fill className="object-cover" unoptimized />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: "var(--color-text)", fontFamily: "var(--font-display)" }}>
                {product.title}
              </p>
              <p className="text-xs" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
                {product.priceFormatted}
              </p>
            </div>
            <a
              href={buyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 px-6 py-3 text-sm font-semibold rounded-xl transition-opacity hover:opacity-90"
              style={{ background: "var(--color-accent)", color: "var(--color-bg)", fontFamily: "var(--font-body)" }}
            >
              Comprar agora →
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
