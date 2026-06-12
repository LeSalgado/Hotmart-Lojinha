"use client";
import { useState, useMemo, useEffect } from "react";
import { MOCK_STORE } from "@/data/mock-store";
import { MOCK_PRODUCTS } from "@/data/mock-products";
import type { StoreConfig, Product } from "@/types";
import AnnouncementBar from "@/components/storefront/AnnouncementBar";
import StoreHeader from "@/components/storefront/StoreHeader";
import BannerCarousel from "@/components/storefront/BannerCarousel";
import SearchBar from "@/components/storefront/SearchBar";
import FilterChips from "@/components/storefront/FilterChips";
import ProductGrid from "@/components/storefront/ProductGrid";

function applyTheme(store: StoreConfig) {
  const root = document.documentElement;
  root.style.setProperty("--color-bg",     store.theme.colorBg);
  root.style.setProperty("--color-text",   store.theme.colorText);
  root.style.setProperty("--color-accent", store.theme.colorAccent);
  root.style.setProperty("--color-muted",  store.theme.colorMuted);
  root.style.setProperty("--color-border", store.theme.colorBorder);
  root.style.setProperty("--font-display", store.theme.fontDisplay + ", Georgia, serif");
  root.style.setProperty("--font-body",    store.theme.fontBody + ", system-ui, sans-serif");
  document.body.style.background = store.theme.colorBg;
}

const FIXED_TAGS = ["mais-vendidos", "lancamento"];

export default function StorefrontPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("todos");

  const store = useMemo((): StoreConfig => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(`store_config_${MOCK_STORE.slug}`);
      if (saved) { try { return JSON.parse(saved); } catch { /* ignore */ } }
    }
    return MOCK_STORE;
  }, []);

  useEffect(() => { applyTheme(store); }, [store]);

  // Catalog comes from the DB (synced from Record). Falls back to mock data
  // until the first sync runs, so the demo store always renders.
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  useEffect(() => {
    fetch(`/api/products?store=${MOCK_STORE.slug === "livraria-marola" ? "record" : MOCK_STORE.slug}`)
      .then((r) => r.json())
      .then((data: { products: Product[] }) => {
        if (Array.isArray(data.products) && data.products.length > 0) setProducts(data.products);
      })
      .catch(() => { /* keep mock fallback */ });
  }, []);

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);

  const filtered = useMemo(() => {
    let list = products;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.title.toLowerCase().includes(q) || (p.author ?? "").toLowerCase().includes(q));
    }
    if (filter !== "todos") {
      if (FIXED_TAGS.includes(filter)) {
        list = list.filter((p) => p.tags.includes(filter));
      } else {
        list = list.filter((p) => p.category === filter);
      }
    }
    return list;
  }, [search, filter, products]);

  const banners = store.banners ?? [];

  return (
    <main style={{ background: "var(--color-bg)", minHeight: "100vh" }}>
      {store.announcementBar?.enabled && <AnnouncementBar bar={store.announcementBar} />}
      <StoreHeader store={store} />
      {banners.length > 0 && <BannerCarousel banners={banners} />}

      <div
        className="sticky top-0 z-10 px-4 py-3 border-b"
        style={{ background: "var(--color-bg)", borderColor: "var(--color-border)" }}
      >
        <div className="max-w-5xl mx-auto flex flex-col gap-2">
          <SearchBar value={search} onChange={setSearch} />
          <FilterChips categories={categories} active={filter} onChange={setFilter} />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <ProductGrid products={filtered} storeSlug={store.slug} cardStyle={store.cardStyle} />
      </div>

      <footer className="border-t mt-12 py-6 px-4 text-center" style={{ borderColor: "var(--color-border)" }}>
        <p className="text-xs" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
          Pagamento processado por{" "}
          <a href="https://hotmart.com" target="_blank" rel="noopener noreferrer" className="underline">Hotmart</a>
        </p>
      </footer>
    </main>
  );
}
