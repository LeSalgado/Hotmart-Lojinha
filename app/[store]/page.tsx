"use client";
import { useState, useMemo, useEffect } from "react";
import { MOCK_STORE } from "@/data/mock-store";
import { MOCK_PRODUCTS } from "@/data/mock-products";
import type { StoreConfig } from "@/types";
import StoreHeader from "@/components/storefront/StoreHeader";
import SearchBar from "@/components/storefront/SearchBar";
import FilterChips from "@/components/storefront/FilterChips";
import ProductGrid from "@/components/storefront/ProductGrid";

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

const FIXED_TAGS = ["mais-vendidos", "lancamento"];

export default function StorefrontPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("todos");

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

  const categories = useMemo(
    () => [...new Set(MOCK_PRODUCTS.map((p) => p.category))],
    []
  );

  const filtered = useMemo(() => {
    let list = MOCK_PRODUCTS;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.author ?? "").toLowerCase().includes(q)
      );
    }
    if (filter !== "todos") {
      if (FIXED_TAGS.includes(filter)) {
        list = list.filter((p) => p.tags.includes(filter));
      } else {
        list = list.filter((p) => p.category === filter);
      }
    }
    return list;
  }, [search, filter]);

  return (
    <main style={{ background: "var(--color-bg)", minHeight: "100vh" }}>
      <StoreHeader store={store} />

      <div className="sticky top-0 z-10 px-4 py-3 border-b" style={{ background: "var(--color-bg)", borderColor: "var(--color-border)" }}>
        <div className="max-w-5xl mx-auto flex flex-col gap-2">
          <SearchBar value={search} onChange={setSearch} />
          <FilterChips categories={categories} active={filter} onChange={setFilter} />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <p className="text-xs mb-6" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
          {filtered.length} {filtered.length === 1 ? "produto" : "produtos"}
        </p>
        <ProductGrid products={filtered} storeSlug={store.slug} />
      </div>

      <footer className="border-t mt-12 py-6 px-4 text-center" style={{ borderColor: "var(--color-border)" }}>
        <p className="text-xs" style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
          Pagamento processado por{" "}
          <a href="https://hotmart.com" target="_blank" rel="noopener noreferrer" className="underline">
            Hotmart
          </a>
        </p>
      </footer>
    </main>
  );
}
