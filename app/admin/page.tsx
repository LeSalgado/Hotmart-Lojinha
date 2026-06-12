"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MOCK_STORE } from "@/data/mock-store";
import { MOCK_PRODUCTS } from "@/data/mock-products";

interface MeData { authenticated: boolean; email?: string; hasHotmartCredentials?: boolean }

export default function AdminPage() {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [me, setMe] = useState<MeData | null>(null);
  const storeUrl = `lojinha.hotmart.com/${MOCK_STORE.slug}`;

  useEffect(() => {
    document.body.style.background = "#F8F8F8";
    document.documentElement.style.setProperty("--color-bg", "#FFFFFF");
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d: MeData) => setMe(d))
      .catch(() => {});
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth/login");
  }

  function copyLink() {
    navigator.clipboard.writeText(storeUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="min-h-screen" style={{ background: "#F8F8F8" }}>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#B85436] flex items-center justify-center text-white text-sm font-bold">
            {me?.email ? me.email[0].toUpperCase() : "L"}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{me?.email ?? MOCK_STORE.name}</p>
            <p className="text-xs text-gray-400">Sua loja</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/${MOCK_STORE.slug}`}
            className="text-sm font-medium px-3 py-1.5 rounded border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
            target="_blank"
          >
            Ver loja →
          </Link>
          <button
            onClick={logout}
            className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1.5"
          >
            Sair
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Credentials setup banner */}
        {me && !me.hasHotmartCredentials && (
          <Link
            href="/admin/api-setup"
            className="flex items-center justify-between bg-[#B85436]/5 border border-[#B85436]/20 rounded-lg p-4 mb-6 hover:bg-[#B85436]/10 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">🔑</span>
              <div>
                <p className="text-sm font-semibold text-[#B85436]">Configure sua integração Hotmart</p>
                <p className="text-xs text-[#B85436]/70 mt-0.5">Cole suas chaves de API para criar e vender produtos</p>
              </div>
            </div>
            <span className="text-sm font-medium text-[#B85436]">Configurar →</span>
          </Link>
        )}

        {/* Stats */}
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Visão geral</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-2">
          {[
            { label: "Produtos", value: MOCK_PRODUCTS.length },
            { label: "Visitas hoje", value: "892" },
            { label: "Cliques CTA", value: "134" },
            { label: "Taxa de clique", value: "15%" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-lg p-4 border border-gray-100">
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mb-8">
          ⓘ Dados de demonstração — conecte à API Hotmart para dados reais
        </p>

        {/* Store link */}
        <div className="bg-white rounded-lg border border-gray-100 p-5 mb-8">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Link da sua loja</h3>
          <div className="flex items-center gap-2 bg-gray-50 rounded px-3 py-2 mb-3">
            <span className="text-sm text-gray-700 flex-1 font-mono">{storeUrl}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={copyLink}
              className="px-4 py-2 text-sm font-medium rounded border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              {copied ? "Copiado!" : "Copiar link"}
            </button>
            <Link
              href={`/${MOCK_STORE.slug}`}
              target="_blank"
              className="px-4 py-2 text-sm font-medium rounded bg-[#B85436] text-white hover:opacity-85 transition-opacity"
            >
              Ver loja
            </Link>
          </div>
        </div>

        {/* Record catalog CTA */}
        <Link
          href="/admin/record"
          className="flex items-center justify-between bg-white border border-gray-200 rounded-lg p-5 mb-4 hover:bg-gray-50 transition-colors"
        >
          <div>
            <p className="font-semibold text-gray-900">Catálogo Editora Record</p>
            <p className="text-sm text-gray-400 mt-0.5">Importar livros da Record e exportar para a Hotmart</p>
          </div>
          <span className="text-xl text-gray-400">→</span>
        </Link>

        {/* Import CTA */}
        <Link
          href="/admin/import"
          className="flex items-center justify-between bg-white border border-gray-200 rounded-lg p-5 mb-4 hover:bg-gray-50 transition-colors"
        >
          <div>
            <p className="font-semibold text-gray-900">Importar produtos via Excel</p>
            <p className="text-sm text-gray-400 mt-0.5">Suba uma planilha e publique todos os produtos de uma vez</p>
          </div>
          <span className="text-xl text-gray-400">→</span>
        </Link>

        {/* Customize CTA */}
        <Link
          href="/admin/customize"
          className="flex items-center justify-between bg-[#B85436] text-white rounded-lg p-5 mb-8 hover:opacity-90 transition-opacity"
        >
          <div>
            <p className="font-semibold">Personalizar aparência</p>
            <p className="text-sm opacity-80 mt-0.5">Edite cores, fontes e identidade da loja</p>
          </div>
          <span className="text-xl">→</span>
        </Link>

        {/* Product table */}
        <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700">Seus produtos</h3>
            <button className="text-sm font-medium px-3 py-1.5 rounded bg-gray-100 text-gray-500 cursor-default">
              + Adicionar produto
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">Produto</th>
                  <th className="text-left px-3 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide hidden md:table-cell">Categoria</th>
                  <th className="text-left px-3 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">Preço</th>
                  <th className="text-left px-3 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide hidden sm:table-cell">Tag</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {MOCK_PRODUCTS.map((p) => (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative rounded-sm overflow-hidden flex-shrink-0" style={{ width: 28, height: 42 }}>
                          <Image src={p.coverUrl} alt={p.title} fill className="object-cover" unoptimized />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-xs leading-snug">{p.title}</p>
                          <p className="text-xs text-gray-400">{p.author}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-gray-500 text-xs hidden md:table-cell">{p.category}</td>
                    <td className="px-3 py-3 text-gray-700 text-xs font-medium">{p.priceFormatted}</td>
                    <td className="px-3 py-3 hidden sm:table-cell">
                      {p.tags[0] && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-orange-50 text-orange-600">{p.tags[0]}</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <button className="text-xs text-gray-400 hover:text-gray-600 transition-colors">Editar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
