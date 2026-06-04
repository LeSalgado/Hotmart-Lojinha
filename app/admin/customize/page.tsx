"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { MOCK_STORE } from "@/data/mock-store";
import { MOCK_PRODUCTS } from "@/data/mock-products";
import type { StoreConfig, StoreTheme } from "@/types";

const DISPLAY_FONTS = ["Fraunces", "Playfair Display", "Lora", "Cormorant"];
const BODY_FONTS = ["Inter", "DM Sans", "Outfit", "Plus Jakarta Sans"];

type GridLayout = "compact" | "spacious" | "list";

function loadConfig(): StoreConfig {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem(`store_config_${MOCK_STORE.slug}`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
  }
  return MOCK_STORE;
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-500 w-24 flex-shrink-0">{label}</span>
      <div className="relative w-7 h-7 rounded border border-gray-200 overflow-hidden flex-shrink-0">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 w-10 h-10 -m-1 cursor-pointer opacity-0" />
        <div className="w-full h-full rounded" style={{ background: value }} />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 text-xs font-mono border border-gray-200 rounded px-2 py-1 outline-none focus:border-gray-400"
        maxLength={7}
      />
    </div>
  );
}

export default function CustomizePage() {
  const [config, setConfig] = useState<StoreConfig>(MOCK_STORE);
  const [layout, setLayout] = useState<GridLayout>("compact");
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setConfig(loadConfig());
    document.body.style.background = "#F8F8F8";
  }, []);

  function updateTheme(patch: Partial<StoreTheme>) {
    setConfig((c) => ({ ...c, theme: { ...c.theme, ...patch } }));
  }

  function saveConfig() {
    // TODO: Hotmart API — PUT /v1/store-config
    // Persiste o tema/config do editor visual.
    // Hoje: localStorage. Futuro: endpoint autenticado.
    localStorage.setItem(`store_config_${MOCK_STORE.slug}`, JSON.stringify(config));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const previewProducts = MOCK_PRODUCTS.slice(0, layout === "list" ? 4 : layout === "spacious" ? 6 : 8);

  const gridClass =
    layout === "list"
      ? "flex flex-col gap-2"
      : layout === "spacious"
      ? "grid grid-cols-2 gap-4"
      : "grid grid-cols-2 sm:grid-cols-3 gap-3";

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#F8F8F8" }}>
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
        <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-700 transition-colors flex items-center gap-1">
          ← Dashboard
        </Link>
        <p className="text-sm font-semibold text-gray-900">Personalizar aparência</p>
        <button
          onClick={saveConfig}
          className="text-sm font-medium px-4 py-1.5 rounded transition-colors"
          style={{ background: saved ? "#22c55e" : "#B85436", color: "white" }}
        >
          {saved ? "Salvo!" : "Salvar"}
        </button>
      </header>

      {/* Mobile tabs */}
      <div className="md:hidden flex border-b border-gray-200 bg-white flex-shrink-0">
        {(["edit", "preview"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 text-sm font-medium transition-colors ${activeTab === tab ? "border-b-2 border-[#B85436] text-[#B85436]" : "text-gray-400"}`}
          >
            {tab === "edit" ? "Editar" : "Preview"}
          </button>
        ))}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left panel */}
        <aside
          className={`w-full md:w-[380px] md:flex-shrink-0 bg-white border-r border-gray-200 overflow-y-auto ${activeTab === "preview" ? "hidden md:block" : "block"}`}
        >
          <div className="p-5 space-y-6">
            {/* Identity */}
            <section>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Identidade</h3>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Nome da loja</label>
                  <input
                    value={config.name}
                    onChange={(e) => setConfig((c) => ({ ...c, name: e.target.value }))}
                    className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none focus:border-gray-400"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Tagline</label>
                  <input
                    value={config.tagline}
                    onChange={(e) => setConfig((c) => ({ ...c, tagline: e.target.value }))}
                    className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none focus:border-gray-400"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Instagram</label>
                  <input
                    value={config.socialLinks?.instagram ?? ""}
                    onChange={(e) => setConfig((c) => ({ ...c, socialLinks: { ...c.socialLinks, instagram: e.target.value } }))}
                    className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none focus:border-gray-400"
                    placeholder="https://instagram.com/..."
                  />
                </div>
              </div>
            </section>

            {/* Colors */}
            <section>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Cores</h3>
              <div className="space-y-2">
                <ColorField label="Fundo" value={config.theme.colorBg} onChange={(v) => updateTheme({ colorBg: v })} />
                <ColorField label="Texto" value={config.theme.colorText} onChange={(v) => updateTheme({ colorText: v })} />
                <ColorField label="Destaque/CTA" value={config.theme.colorAccent} onChange={(v) => updateTheme({ colorAccent: v })} />
                <ColorField label="Sutil" value={config.theme.colorMuted} onChange={(v) => updateTheme({ colorMuted: v })} />
                <ColorField label="Borda" value={config.theme.colorBorder} onChange={(v) => updateTheme({ colorBorder: v })} />
              </div>
            </section>

            {/* Typography */}
            <section>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Tipografia</h3>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Fonte dos títulos</label>
                  <select
                    value={config.theme.fontDisplay}
                    onChange={(e) => updateTheme({ fontDisplay: e.target.value })}
                    className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none focus:border-gray-400 bg-white"
                  >
                    {DISPLAY_FONTS.map((f) => <option key={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Fonte do corpo</label>
                  <select
                    value={config.theme.fontBody}
                    onChange={(e) => updateTheme({ fontBody: e.target.value })}
                    className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none focus:border-gray-400 bg-white"
                  >
                    {BODY_FONTS.map((f) => <option key={f}>{f}</option>)}
                  </select>
                </div>
              </div>
            </section>

            {/* Layout */}
            <section>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Aparência dos cards</h3>
              <div className="space-y-2">
                {([
                  { key: "compact", label: "Grade compacta", desc: "2–3–4 colunas" },
                  { key: "spacious", label: "Grade espaçada", desc: "1–2–3 colunas, cards maiores" },
                  { key: "list", label: "Lista", desc: "1 coluna, horizontal" },
                ] as const).map((opt) => (
                  <label key={opt.key} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="layout"
                      value={opt.key}
                      checked={layout === opt.key}
                      onChange={() => setLayout(opt.key)}
                      className="accent-[#B85436]"
                    />
                    <div>
                      <p className="text-sm text-gray-700 font-medium">{opt.label}</p>
                      <p className="text-xs text-gray-400">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </section>
          </div>
        </aside>

        {/* Right panel — live preview */}
        <div
          className={`flex-1 overflow-y-auto ${activeTab === "edit" ? "hidden md:block" : "block"}`}
          style={{ background: config.theme.colorBg }}
        >
          <div className="p-4 max-w-2xl mx-auto">
            {/* Preview header */}
            <div className="pt-8 pb-6 text-center border-b mb-4" style={{ borderColor: config.theme.colorBorder }}>
              <div
                className="inline-flex items-center justify-center w-10 h-10 rounded-full text-lg font-bold mb-3"
                style={{ background: config.theme.colorAccent, color: config.theme.colorBg, fontFamily: config.theme.fontDisplay }}
              >
                {config.name[0]}
              </div>
              <h1
                className="text-2xl font-bold mb-1"
                style={{ color: config.theme.colorText, fontFamily: `${config.theme.fontDisplay}, Georgia, serif` }}
              >
                {config.name}
              </h1>
              <p className="text-sm" style={{ color: config.theme.colorMuted, fontFamily: config.theme.fontBody }}>
                {config.tagline}
              </p>
            </div>

            {/* Preview grid */}
            <div className={gridClass}>
              {previewProducts.map((p) => (
                layout === "list" ? (
                  <div key={p.id} className="flex items-center gap-3 p-3 rounded-sm" style={{ border: `1px solid ${config.theme.colorBorder}` }}>
                    <div className="relative rounded-sm overflow-hidden flex-shrink-0 shadow-sm" style={{ width: 36, height: 54 }}>
                      <Image src={p.coverUrl} alt={p.title} fill className="object-cover" unoptimized />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold leading-snug truncate" style={{ color: config.theme.colorText, fontFamily: `${config.theme.fontDisplay}, serif` }}>{p.title}</p>
                      <p className="text-xs" style={{ color: config.theme.colorMuted }}>{p.priceFormatted}</p>
                    </div>
                    <div className="px-2 py-1 text-xs rounded-sm flex-shrink-0" style={{ background: config.theme.colorAccent, color: config.theme.colorBg }}>
                      Comprar
                    </div>
                  </div>
                ) : (
                  <div key={p.id} className="flex flex-col">
                    <div className="relative w-full overflow-hidden rounded-sm shadow-md mb-2" style={{ aspectRatio: "2/3" }}>
                      <Image src={p.coverUrl} alt={p.title} fill className="object-cover" unoptimized />
                    </div>
                    <p className="text-xs font-semibold leading-snug mb-0.5 line-clamp-2" style={{ color: config.theme.colorText, fontFamily: `${config.theme.fontDisplay}, serif` }}>{p.title}</p>
                    <p className="text-xs mb-1" style={{ color: config.theme.colorMuted }}>{p.priceFormatted}</p>
                    <div className="py-1.5 text-center text-xs rounded-sm" style={{ background: config.theme.colorAccent, color: config.theme.colorBg }}>
                      Comprar agora
                    </div>
                  </div>
                )
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {saved && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-2.5 rounded-full shadow-lg">
          Salvo! Suas mudanças estão no ar.
        </div>
      )}
    </div>
  );
}
