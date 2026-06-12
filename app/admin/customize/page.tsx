"use client";
import { useState, useEffect, useId } from "react";
import Image from "next/image";
import Link from "next/link";
import { MOCK_STORE } from "@/data/mock-store";
import { MOCK_PRODUCTS } from "@/data/mock-products";
import { THEME_PRESETS } from "@/data/theme-presets";
import type { StoreConfig, StoreTheme, BannerItem, CardStyle } from "@/types";

// ─── helpers ──────────────────────────────────────────────────────────────────

const DISPLAY_FONTS = ["Fraunces", "Playfair Display", "Lora", "Cormorant"];
const BODY_FONTS    = ["Inter", "DM Sans", "Outfit", "Plus Jakarta Sans"];
type GridLayout = "compact" | "spacious" | "list";
type Tab = "theme" | "header" | "banners" | "products" | "sections";

function loadConfig(): StoreConfig {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem(`store_config_${MOCK_STORE.slug}`);
    if (saved) { try { return JSON.parse(saved); } catch { /* ignore */ } }
  }
  return MOCK_STORE;
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-500 w-24 flex-shrink-0">{label}</span>
      <label className="relative w-7 h-7 rounded border border-gray-200 overflow-hidden flex-shrink-0 cursor-pointer">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 w-10 h-10 -m-1 cursor-pointer opacity-0" />
        <div className="w-full h-full" style={{ background: value }} />
      </label>
      <input
        type="text" value={value} maxLength={7}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 text-xs font-mono border border-gray-200 rounded px-2 py-1 outline-none focus:border-gray-400"
      />
    </div>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3 mt-1">{children}</p>;
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function CustomizePage() {
  const [config, setConfig]     = useState<StoreConfig>(MOCK_STORE);
  const [layout, setLayout]     = useState<GridLayout>("compact");
  const [activeTab, setActiveTab] = useState<Tab>("theme");
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [saved, setSaved]       = useState(false);
  const [editingBanner, setEditingBanner] = useState<string | null>(null);

  useEffect(() => { setConfig(loadConfig()); document.body.style.background = "#F2F2F2"; }, []);

  // helpers
  const updateTheme  = (patch: Partial<StoreTheme>) => setConfig((c) => ({ ...c, theme: { ...c.theme, ...patch } }));
  const updateConfig = <K extends keyof StoreConfig>(key: K, val: StoreConfig[K]) =>
    setConfig((c) => ({ ...c, [key]: val }));

  function saveConfig() {
    localStorage.setItem(`store_config_${MOCK_STORE.slug}`, JSON.stringify(config));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  // Banner CRUD
  function addBanner() {
    const id = `b-${Date.now()}`;
    const newBanner: BannerItem = {
      id,
      type: "text",
      title: "Novo banner",
      subtitle: "Clique para editar este texto",
      bgColor: config.theme.colorAccent,
      textColor: "#ffffff",
      align: "center",
      height: "md",
    };
    setConfig((c) => ({ ...c, banners: [...(c.banners ?? []), newBanner] }));
    setEditingBanner(id);
  }

  function updateBanner(id: string, patch: Partial<BannerItem>) {
    setConfig((c) => ({ ...c, banners: (c.banners ?? []).map((b) => b.id === id ? { ...b, ...patch } : b) }));
  }

  function deleteBanner(id: string) {
    setConfig((c) => ({ ...c, banners: (c.banners ?? []).filter((b) => b.id !== id) }));
    setEditingBanner(null);
  }

  function moveBanner(id: string, dir: -1 | 1) {
    setConfig((c) => {
      const arr = [...(c.banners ?? [])];
      const i = arr.findIndex((b) => b.id === id);
      const j = i + dir;
      if (j < 0 || j >= arr.length) return c;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return { ...c, banners: arr };
    });
  }

  const banners = config.banners ?? [];
  const previewProducts = MOCK_PRODUCTS.slice(0, 6);

  const TABS: { key: Tab; label: string; icon: string }[] = [
    { key: "theme",    label: "Tema",    icon: "🎨" },
    { key: "header",   label: "Header",  icon: "🏠" },
    { key: "banners",  label: "Banners", icon: "🖼" },
    { key: "products", label: "Produtos",icon: "📦" },
    { key: "sections", label: "Seções",  icon: "⚙️" },
  ];

  return (
    <div className="flex flex-col min-h-screen" style={{ background: "#F2F2F2" }}>
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0 z-20">
        <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1.5">
          ← Dashboard
        </Link>
        <p className="text-sm font-semibold text-gray-900 hidden sm:block">Personalizar loja</p>
        <div className="flex items-center gap-2">
          <Link href={`/${MOCK_STORE.slug}`} target="_blank" className="text-xs text-gray-500 border border-gray-200 rounded px-3 py-1.5 hover:bg-gray-50 transition-colors">
            Abrir loja ↗
          </Link>
          <button
            onClick={saveConfig}
            className="text-sm font-semibold px-4 py-1.5 rounded transition-all"
            style={{ background: saved ? "#16a34a" : "#B85436", color: "#fff" }}
          >
            {saved ? "✓ Salvo!" : "Publicar"}
          </button>
        </div>
      </header>

      {/* Mobile view toggle */}
      <div className="md:hidden flex bg-white border-b border-gray-200 flex-shrink-0">
        {(["edit", "preview"] as const).map((v) => (
          <button key={v} onClick={() => setMobileView(v)}
            className={`flex-1 py-2.5 text-sm font-medium transition-colors ${mobileView === v ? "border-b-2 border-[#B85436] text-[#B85436]" : "text-gray-400"}`}>
            {v === "edit" ? "Editar" : "Preview"}
          </button>
        ))}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* ── LEFT PANEL ─────────────────────────────────────────────────────── */}
        <aside className={`w-full md:w-[360px] bg-white border-r border-gray-200 flex flex-col flex-shrink-0 ${mobileView === "preview" ? "hidden md:flex" : "flex"}`}>
          {/* Tab navigation */}
          <div className="flex border-b border-gray-100 overflow-x-auto no-scrollbar">
            {TABS.map((t) => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={`flex-shrink-0 flex flex-col items-center gap-0.5 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wide transition-colors ${activeTab === t.key ? "border-b-2 border-[#B85436] text-[#B85436]" : "text-gray-400 hover:text-gray-600"}`}>
                <span className="text-base leading-none">{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">

            {/* ── TEMA ───────────────────────────────────────────────────────── */}
            {activeTab === "theme" && (
              <>
                <SectionHeader>Presets de tema</SectionHeader>
                <div className="grid grid-cols-3 gap-2">
                  {THEME_PRESETS.map((preset) => {
                    const active = preset.theme.colorAccent === config.theme.colorAccent &&
                                   preset.theme.colorBg === config.theme.colorBg;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => updateConfig("theme", preset.theme)}
                        className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg border-2 transition-all hover:scale-[1.02]"
                        style={{ borderColor: active ? preset.theme.colorAccent : "#E5E7EB", background: preset.theme.colorBg }}
                      >
                        <div className="flex gap-0.5">
                          {[preset.theme.colorAccent, preset.theme.colorText, preset.theme.colorMuted].map((c, i) => (
                            <div key={i} className="w-3.5 h-3.5 rounded-full border border-white/40" style={{ background: c }} />
                          ))}
                        </div>
                        <span className="text-[10px] font-semibold leading-tight" style={{ color: preset.theme.colorText }}>
                          {preset.emoji} {preset.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <SectionHeader>Cores personalizadas</SectionHeader>
                  <div className="space-y-2">
                    <ColorField label="Fundo"       value={config.theme.colorBg}     onChange={(v) => updateTheme({ colorBg: v })} />
                    <ColorField label="Texto"       value={config.theme.colorText}   onChange={(v) => updateTheme({ colorText: v })} />
                    <ColorField label="Destaque/CTA" value={config.theme.colorAccent} onChange={(v) => updateTheme({ colorAccent: v })} />
                    <ColorField label="Subtítulo"   value={config.theme.colorMuted}  onChange={(v) => updateTheme({ colorMuted: v })} />
                    <ColorField label="Borda"       value={config.theme.colorBorder} onChange={(v) => updateTheme({ colorBorder: v })} />
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <SectionHeader>Tipografia</SectionHeader>
                  <div className="space-y-2">
                    <div>
                      <label className="text-xs text-gray-500 block mb-1">Fonte dos títulos</label>
                      <select value={config.theme.fontDisplay} onChange={(e) => updateTheme({ fontDisplay: e.target.value })}
                        className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none bg-white"
                        style={{ fontFamily: `${config.theme.fontDisplay}, serif` }}>
                        {DISPLAY_FONTS.map((f) => <option key={f} style={{ fontFamily: `${f}, serif` }}>{f}</option>)}
                      </select>
                      <p className="mt-1.5 text-base" style={{ fontFamily: `${config.theme.fontDisplay}, Georgia, serif`, color: config.theme.colorText }}>
                        O segredo está nos detalhes.
                      </p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 block mb-1">Fonte do corpo</label>
                      <select value={config.theme.fontBody} onChange={(e) => updateTheme({ fontBody: e.target.value })}
                        className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none bg-white">
                        {BODY_FONTS.map((f) => <option key={f}>{f}</option>)}
                      </select>
                      <p className="mt-1.5 text-xs" style={{ fontFamily: config.theme.fontBody, color: config.theme.colorMuted }}>
                        Legibilidade acima de tudo.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ── HEADER ─────────────────────────────────────────────────────── */}
            {activeTab === "header" && (
              <>
                <SectionHeader>Identidade</SectionHeader>
                <div className="space-y-2">
                  {[
                    { label: "Nome da loja", key: "name" as const },
                    { label: "Tagline",      key: "tagline" as const },
                  ].map(({ label, key }) => (
                    <div key={key}>
                      <label className="text-xs text-gray-500 block mb-1">{label}</label>
                      <input value={String(config[key] ?? "")} onChange={(e) => updateConfig(key, e.target.value)}
                        className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none focus:border-gray-400" />
                    </div>
                  ))}
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Instagram (@usuario)</label>
                    <input
                      value={config.socialLinks?.instagram ?? ""}
                      onChange={(e) => updateConfig("socialLinks", { instagram: e.target.value })}
                      className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none focus:border-gray-400"
                      placeholder="https://instagram.com/..."
                    />
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <SectionHeader>Logo</SectionHeader>
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">URL da logo (PNG/SVG transparente)</label>
                    <input value={config.logoUrl ?? ""} onChange={(e) => updateConfig("logoUrl", e.target.value || undefined)}
                      className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none focus:border-gray-400"
                      placeholder="https://..." />
                    {config.logoUrl && (
                      <div className="mt-2 p-2 rounded border border-gray-100 bg-gray-50 flex items-center justify-center h-14">
                        <Image src={config.logoUrl} alt="Logo" width={100} height={40} className="object-contain max-h-10" unoptimized />
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <SectionHeader>Imagem de capa</SectionHeader>
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">URL da imagem hero</label>
                    <input value={config.heroImageUrl ?? ""} onChange={(e) => updateConfig("heroImageUrl", e.target.value || undefined)}
                      className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none focus:border-gray-400"
                      placeholder="https://..." />
                    {config.heroImageUrl && (
                      <div className="mt-2 rounded overflow-hidden h-20 relative">
                        <Image src={config.heroImageUrl} alt="Hero" fill className="object-cover" unoptimized />
                      </div>
                    )}
                    <p className="text-[10px] text-gray-400 mt-1">Sugestão: Unsplash, 1400×400px</p>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <SectionHeader>Barra de anúncio</SectionHeader>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox"
                        checked={config.announcementBar?.enabled ?? false}
                        onChange={(e) => updateConfig("announcementBar", { ...(config.announcementBar ?? { text: "", bgColor: "#B85436", textColor: "#fff" }), enabled: e.target.checked })}
                        className="accent-[#B85436]" />
                      <span className="text-sm text-gray-700">Exibir barra de anúncio</span>
                    </label>
                    {config.announcementBar?.enabled && (
                      <>
                        <div>
                          <label className="text-xs text-gray-500 block mb-1">Texto</label>
                          <input value={config.announcementBar.text}
                            onChange={(e) => updateConfig("announcementBar", { ...config.announcementBar!, text: e.target.value })}
                            className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none focus:border-gray-400" />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 block mb-1">Link (opcional)</label>
                          <input value={config.announcementBar.link ?? ""}
                            onChange={(e) => updateConfig("announcementBar", { ...config.announcementBar!, link: e.target.value })}
                            className="w-full text-sm border border-gray-200 rounded px-3 py-2 outline-none focus:border-gray-400"
                            placeholder="https://..." />
                        </div>
                        <div className="flex gap-3">
                          <div className="flex-1">
                            <label className="text-xs text-gray-500 block mb-1">Fundo</label>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <div className="w-6 h-6 rounded border border-gray-200 relative overflow-hidden flex-shrink-0">
                                <input type="color" value={config.announcementBar.bgColor}
                                  onChange={(e) => updateConfig("announcementBar", { ...config.announcementBar!, bgColor: e.target.value })}
                                  className="absolute inset-0 w-8 h-8 -m-1 opacity-0 cursor-pointer" />
                                <div className="w-full h-full" style={{ background: config.announcementBar.bgColor }} />
                              </div>
                              <span className="text-xs font-mono">{config.announcementBar.bgColor}</span>
                            </label>
                          </div>
                          <div className="flex-1">
                            <label className="text-xs text-gray-500 block mb-1">Texto</label>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <div className="w-6 h-6 rounded border border-gray-200 relative overflow-hidden flex-shrink-0">
                                <input type="color" value={config.announcementBar.textColor}
                                  onChange={(e) => updateConfig("announcementBar", { ...config.announcementBar!, textColor: e.target.value })}
                                  className="absolute inset-0 w-8 h-8 -m-1 opacity-0 cursor-pointer" />
                                <div className="w-full h-full" style={{ background: config.announcementBar.textColor }} />
                              </div>
                              <span className="text-xs font-mono">{config.announcementBar.textColor}</span>
                            </label>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* ── BANNERS ────────────────────────────────────────────────────── */}
            {activeTab === "banners" && (
              <>
                <div className="flex items-center justify-between">
                  <SectionHeader>Banners ({banners.length})</SectionHeader>
                  <button onClick={addBanner}
                    className="text-xs font-semibold px-3 py-1.5 rounded transition-colors"
                    style={{ background: config.theme.colorAccent, color: "#fff" }}>
                    + Adicionar
                  </button>
                </div>

                {banners.length === 0 && (
                  <div className="text-center py-8 border-2 border-dashed rounded-lg border-gray-200">
                    <p className="text-sm text-gray-400">Nenhum banner ainda.</p>
                    <button onClick={addBanner} className="mt-2 text-sm font-medium text-[#B85436]">Criar primeiro banner</button>
                  </div>
                )}

                <div className="space-y-2">
                  {banners.map((banner, idx) => (
                    <div key={banner.id} className="border border-gray-200 rounded-lg overflow-hidden">
                      {/* Banner list item */}
                      <div className="flex items-center gap-2 p-3 bg-gray-50">
                        <div className="flex flex-col gap-0.5">
                          <button onClick={() => moveBanner(banner.id, -1)} disabled={idx === 0}
                            className="w-5 h-4 flex items-center justify-center text-gray-400 hover:text-gray-700 disabled:opacity-30 text-xs">▲</button>
                          <button onClick={() => moveBanner(banner.id, 1)} disabled={idx === banners.length - 1}
                            className="w-5 h-4 flex items-center justify-center text-gray-400 hover:text-gray-700 disabled:opacity-30 text-xs">▼</button>
                        </div>
                        <div
                          className="w-12 h-8 rounded flex-shrink-0 flex items-center justify-center text-xs font-bold"
                          style={{ background: banner.bgColor ?? "#ccc", color: banner.textColor ?? "#fff" }}
                        >
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-gray-800 truncate">{banner.title || "Sem título"}</p>
                          <p className="text-[10px] text-gray-400">{banner.type} · {banner.height ?? "md"}</p>
                        </div>
                        <button onClick={() => setEditingBanner(editingBanner === banner.id ? null : banner.id)}
                          className="text-xs text-gray-500 hover:text-gray-800 px-2 py-1 rounded hover:bg-gray-200 transition-colors">
                          {editingBanner === banner.id ? "Fechar" : "Editar"}
                        </button>
                        <button onClick={() => deleteBanner(banner.id)}
                          className="text-xs text-red-400 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors">✕</button>
                      </div>

                      {/* Banner editor accordion */}
                      {editingBanner === banner.id && (
                        <div className="p-3 space-y-2.5 border-t border-gray-100">
                          <div>
                            <label className="text-xs text-gray-500 block mb-1">Tipo</label>
                            <select value={banner.type} onChange={(e) => updateBanner(banner.id, { type: e.target.value as BannerItem["type"] })}
                              className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 outline-none bg-white">
                              <option value="text">Só texto</option>
                              <option value="image+text">Imagem + texto</option>
                              <option value="image">Só imagem</option>
                            </select>
                          </div>
                          {(banner.type === "image" || banner.type === "image+text") && (
                            <div>
                              <label className="text-xs text-gray-500 block mb-1">URL da imagem</label>
                              <input value={banner.imageUrl ?? ""} onChange={(e) => updateBanner(banner.id, { imageUrl: e.target.value })}
                                className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 outline-none focus:border-gray-400"
                                placeholder="https://images.unsplash.com/..." />
                              <p className="text-[10px] text-gray-400 mt-0.5">Use imagens de 1400×400px para melhor qualidade</p>
                            </div>
                          )}
                          {banner.type !== "image" && (
                            <>
                              <div>
                                <label className="text-xs text-gray-500 block mb-1">Título</label>
                                <input value={banner.title ?? ""} onChange={(e) => updateBanner(banner.id, { title: e.target.value })}
                                  className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 outline-none focus:border-gray-400" />
                              </div>
                              <div>
                                <label className="text-xs text-gray-500 block mb-1">Subtítulo</label>
                                <input value={banner.subtitle ?? ""} onChange={(e) => updateBanner(banner.id, { subtitle: e.target.value })}
                                  className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 outline-none focus:border-gray-400" />
                              </div>
                              <div className="flex gap-2">
                                <div className="flex-1">
                                  <label className="text-xs text-gray-500 block mb-1">Texto do botão</label>
                                  <input value={banner.ctaLabel ?? ""} onChange={(e) => updateBanner(banner.id, { ctaLabel: e.target.value })}
                                    className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 outline-none focus:border-gray-400"
                                    placeholder="Ver agora" />
                                </div>
                                <div className="flex-1">
                                  <label className="text-xs text-gray-500 block mb-1">Link do botão</label>
                                  <input value={banner.ctaUrl ?? ""} onChange={(e) => updateBanner(banner.id, { ctaUrl: e.target.value })}
                                    className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 outline-none focus:border-gray-400"
                                    placeholder="https://..." />
                                </div>
                              </div>
                            </>
                          )}
                          <div className="flex gap-3">
                            <div className="flex-1">
                              <label className="text-xs text-gray-500 block mb-1">Cor de fundo</label>
                              <label className="flex items-center gap-1.5 cursor-pointer">
                                <div className="w-6 h-6 rounded border border-gray-200 relative overflow-hidden">
                                  <input type="color" value={banner.bgColor ?? "#000000"}
                                    onChange={(e) => updateBanner(banner.id, { bgColor: e.target.value })}
                                    className="absolute inset-0 opacity-0 cursor-pointer w-8 h-8 -m-1" />
                                  <div className="w-full h-full" style={{ background: banner.bgColor ?? "#000000" }} />
                                </div>
                                <span className="text-xs font-mono">{banner.bgColor}</span>
                              </label>
                            </div>
                            <div className="flex-1">
                              <label className="text-xs text-gray-500 block mb-1">Cor do texto</label>
                              <label className="flex items-center gap-1.5 cursor-pointer">
                                <div className="w-6 h-6 rounded border border-gray-200 relative overflow-hidden">
                                  <input type="color" value={banner.textColor ?? "#ffffff"}
                                    onChange={(e) => updateBanner(banner.id, { textColor: e.target.value })}
                                    className="absolute inset-0 opacity-0 cursor-pointer w-8 h-8 -m-1" />
                                  <div className="w-full h-full" style={{ background: banner.textColor ?? "#ffffff" }} />
                                </div>
                                <span className="text-xs font-mono">{banner.textColor}</span>
                              </label>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <div className="flex-1">
                              <label className="text-xs text-gray-500 block mb-1">Alinhamento</label>
                              <div className="flex gap-1">
                                {(["left", "center", "right"] as const).map((a) => (
                                  <button key={a} onClick={() => updateBanner(banner.id, { align: a })}
                                    className="flex-1 py-1.5 text-xs rounded border transition-colors"
                                    style={{ borderColor: banner.align === a ? "#B85436" : "#E5E7EB", color: banner.align === a ? "#B85436" : "#6B7280", background: banner.align === a ? "#FEF3F0" : "white" }}>
                                    {a === "left" ? "←" : a === "right" ? "→" : "↔"}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="flex-1">
                              <label className="text-xs text-gray-500 block mb-1">Altura</label>
                              <select value={banner.height ?? "md"} onChange={(e) => updateBanner(banner.id, { height: e.target.value as BannerItem["height"] })}
                                className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 outline-none bg-white">
                                <option value="sm">Pequeno</option>
                                <option value="md">Médio</option>
                                <option value="lg">Grande</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ── PRODUTOS ───────────────────────────────────────────────────── */}
            {activeTab === "products" && (
              <>
                <SectionHeader>Estilo dos cards</SectionHeader>
                <div className="space-y-2">
                  {([
                    { key: "editorial", label: "Editorial",  desc: "Sombra suave, formato livro",    preview: "shadow" },
                    { key: "minimal",   label: "Minimal",    desc: "Sem sombra, bordas arredondadas", preview: "flat"   },
                    { key: "bold",      label: "Bold",       desc: "Borda evidente, cantos retos",   preview: "border" },
                  ] as const).map((s) => (
                    <label key={s.key} className="flex items-center gap-3 cursor-pointer p-2.5 rounded-lg border-2 transition-all"
                      style={{ borderColor: config.cardStyle === s.key ? config.theme.colorAccent : "#E5E7EB" }}
                      onClick={() => updateConfig("cardStyle", s.key as CardStyle)}>
                      <input type="radio" name="cardStyle" checked={config.cardStyle === s.key} onChange={() => {}} className="accent-[#B85436]" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-800">{s.label}</p>
                        <p className="text-xs text-gray-400">{s.desc}</p>
                      </div>
                      {/* Mini preview */}
                      <div className="w-8 h-12 rounded-sm flex-shrink-0" style={{
                        background: "#DDD",
                        boxShadow: s.key === "editorial" ? "0 2px 8px rgba(0,0,0,0.2)" : "none",
                        border: s.key === "bold" ? "2px solid #999" : s.key === "minimal" ? "1px solid #DDD" : "none",
                        borderRadius: s.key === "minimal" ? 4 : s.key === "bold" ? 0 : 2,
                      }} />
                    </label>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <SectionHeader>Layout da grade</SectionHeader>
                  <div className="space-y-2">
                    {([
                      { key: "compact",  label: "Compacta",  desc: "2–3–4 colunas" },
                      { key: "spacious", label: "Espaçada",  desc: "1–2–3 colunas, cards maiores" },
                      { key: "list",     label: "Lista",     desc: "1 coluna, horizontal" },
                    ] as const).map((o) => (
                      <label key={o.key} className="flex items-center gap-3 cursor-pointer">
                        <input type="radio" name="layout" value={o.key} checked={layout === o.key} onChange={() => setLayout(o.key)} className="accent-[#B85436]" />
                        <div>
                          <p className="text-sm text-gray-700 font-medium">{o.label}</p>
                          <p className="text-xs text-gray-400">{o.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* ── SEÇÕES ─────────────────────────────────────────────────────── */}
            {activeTab === "sections" && (
              <>
                <SectionHeader>Visibilidade de seções</SectionHeader>
                {[
                  { label: "Barra de anúncio", desc: "Tira ao topo da loja", key: "announcementBar" },
                ].map((s) => (
                  <div key={s.key} className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{s.label}</p>
                      <p className="text-xs text-gray-400">{s.desc}</p>
                    </div>
                    <button
                      onClick={() => updateConfig("announcementBar", {
                        ...(config.announcementBar ?? { text: "🚚 Frete grátis acima de R$ 150", bgColor: "#B85436", textColor: "#fff" }),
                        enabled: !(config.announcementBar?.enabled ?? false),
                      })}
                      className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
                      style={{ background: config.announcementBar?.enabled ? config.theme.colorAccent : "#D1D5DB" }}
                    >
                      <span className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                        style={{ transform: config.announcementBar?.enabled ? "translateX(20px)" : "translateX(0)" }} />
                    </button>
                  </div>
                ))}
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div>
                    <p className="text-sm font-medium text-gray-800">Banners</p>
                    <p className="text-xs text-gray-400">{banners.length} banner{banners.length !== 1 ? "s" : ""} configurado{banners.length !== 1 ? "s" : ""}</p>
                  </div>
                  <button onClick={() => setActiveTab("banners")}
                    className="text-xs text-[#B85436] font-medium">Gerenciar →</button>
                </div>
                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-800">Hero / imagem de capa</p>
                    <p className="text-xs text-gray-400">{config.heroImageUrl ? "Ativa" : "Desativada"}</p>
                  </div>
                  <button onClick={() => setActiveTab("header")}
                    className="text-xs text-[#B85436] font-medium">Configurar →</button>
                </div>
              </>
            )}

          </div>
        </aside>

        {/* ── RIGHT PANEL — live preview ─────────────────────────────────────── */}
        <div
          className={`flex-1 overflow-y-auto ${mobileView === "edit" ? "hidden md:block" : "block"}`}
          style={{ background: config.theme.colorBg }}
        >
          {/* Announcement preview */}
          {config.announcementBar?.enabled && config.announcementBar.text && (
            <div className="py-2.5 px-4 text-center text-xs font-medium" style={{ background: config.announcementBar.bgColor, color: config.announcementBar.textColor }}>
              {config.announcementBar.text}
            </div>
          )}

          {/* Header preview */}
          {config.heroImageUrl ? (
            <div className="relative h-36">
              <Image src={config.heroImageUrl} alt="hero" fill className="object-cover" unoptimized />
              <div className="absolute inset-0 flex flex-col items-center justify-end pb-4"
                style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.5))" }}>
                <h1 className="text-xl font-bold text-white" style={{ fontFamily: `${config.theme.fontDisplay}, Georgia, serif` }}>{config.name}</h1>
                <p className="text-xs text-white/80">{config.tagline}</p>
              </div>
            </div>
          ) : (
            <div className="pt-7 pb-5 px-4 text-center border-b" style={{ borderColor: config.theme.colorBorder }}>
              {config.logoUrl ? (
                <Image src={config.logoUrl} alt="logo" width={80} height={32} className="object-contain mx-auto mb-2" unoptimized />
              ) : (
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full text-base font-bold mb-2"
                  style={{ background: config.theme.colorAccent, color: config.theme.colorBg, fontFamily: config.theme.fontDisplay }}>
                  {config.name[0]}
                </div>
              )}
              <h1 className="text-xl font-bold mb-1" style={{ color: config.theme.colorText, fontFamily: `${config.theme.fontDisplay}, Georgia, serif` }}>{config.name}</h1>
              <p className="text-xs" style={{ color: config.theme.colorMuted }}>{config.tagline}</p>
            </div>
          )}

          {/* Banner preview — first banner only */}
          {banners[0] && (
            <div className="relative overflow-hidden" style={{ minHeight: 80, background: banners[0].bgColor ?? "#ccc" }}>
              {banners[0].imageUrl && (
                <>
                  <Image src={banners[0].imageUrl} alt="" fill className="object-cover" unoptimized />
                  <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.35)" }} />
                </>
              )}
              <div className={`relative z-10 flex flex-col ${banners[0].align === "left" ? "items-start pl-6" : banners[0].align === "right" ? "items-end pr-6" : "items-center"} justify-center py-5 px-4`}
                style={{ minHeight: banners[0].height === "lg" ? 160 : banners[0].height === "sm" ? 60 : 100 }}>
                {banners[0].title && (
                  <p className="text-base font-bold" style={{ color: banners[0].textColor ?? "#fff", fontFamily: `${config.theme.fontDisplay}, serif`, textShadow: banners[0].imageUrl ? "0 1px 4px rgba(0,0,0,0.4)" : "none" }}>
                    {banners[0].title}
                  </p>
                )}
                {banners[0].subtitle && (
                  <p className="text-xs mt-1 opacity-85" style={{ color: banners[0].textColor ?? "#fff" }}>{banners[0].subtitle}</p>
                )}
                {banners[0].ctaLabel && (
                  <span className="mt-2 text-xs font-semibold px-3 py-1.5 rounded-sm inline-block"
                    style={{ background: banners[0].textColor ?? "#fff", color: banners[0].bgColor ?? "#000" }}>
                    {banners[0].ctaLabel} →
                  </span>
                )}
              </div>
              {banners.length > 1 && (
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                  {banners.map((_, i) => <div key={i} className="rounded-full" style={{ width: i === 0 ? 16 : 5, height: 5, background: i === 0 ? "#fff" : "rgba(255,255,255,0.4)" }} />)}
                </div>
              )}
            </div>
          )}

          {/* Products preview */}
          <div className="p-4">
            <div className={
              layout === "list" ? "flex flex-col gap-2" :
              layout === "spacious" ? "grid grid-cols-2 gap-4" :
              "grid grid-cols-3 gap-3"
            }>
              {previewProducts.map((p) => (
                <div key={p.id} className="flex flex-col"
                  style={config.cardStyle === "bold" ? { border: `1px solid ${config.theme.colorBorder}`, padding: 8 } :
                         config.cardStyle === "minimal" ? { border: `1px solid ${config.theme.colorBorder}`, padding: 6, borderRadius: 6 } : {}}>
                  {layout === "list" ? (
                    <div className="flex items-center gap-3">
                      <div className="relative flex-shrink-0 rounded-sm overflow-hidden" style={{ width: 36, height: 54, boxShadow: config.cardStyle === "editorial" ? "0 2px 8px rgba(0,0,0,0.15)" : "none" }}>
                        <Image src={p.coverUrl} alt={p.title} fill className="object-cover" unoptimized />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate" style={{ color: config.theme.colorText, fontFamily: `${config.theme.fontDisplay}, serif` }}>{p.title}</p>
                        <p className="text-xs" style={{ color: config.theme.colorMuted }}>{p.priceFormatted}</p>
                      </div>
                      <div className="text-xs px-2 py-1 rounded-sm flex-shrink-0" style={{ background: config.theme.colorAccent, color: config.theme.colorBg }}>Comprar</div>
                    </div>
                  ) : (
                    <>
                      <div className="relative w-full overflow-hidden mb-2"
                        style={{
                          aspectRatio: "2/3",
                          borderRadius: config.cardStyle === "minimal" ? 6 : config.cardStyle === "bold" ? 0 : 2,
                          boxShadow: config.cardStyle === "editorial" ? "0 4px 12px rgba(0,0,0,0.12)" : "none",
                        }}>
                        <Image src={p.coverUrl} alt={p.title} fill className="object-cover" unoptimized />
                      </div>
                      <p className="text-[10px] font-semibold leading-tight mb-0.5 line-clamp-2" style={{ color: config.theme.colorText, fontFamily: `${config.theme.fontDisplay}, serif` }}>{p.title}</p>
                      <p className="text-[10px] mb-1.5" style={{ color: config.theme.colorMuted }}>{p.priceFormatted}</p>
                      <div className="py-1.5 text-center text-[10px] font-semibold"
                        style={{
                          background: config.theme.colorAccent,
                          color: config.theme.colorBg,
                          borderRadius: config.cardStyle === "minimal" ? 999 : config.cardStyle === "bold" ? 0 : 2,
                        }}>
                        Comprar agora
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
