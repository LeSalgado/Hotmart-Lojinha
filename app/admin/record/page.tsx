"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface Counts { total: number; exported: number; draft: number; error: number }
interface ExportResult { id: string; title: string; status: "exported" | "error"; ucode?: string; checkoutUrl?: string; error?: string }

export default function RecordAdminPage() {
  const [counts, setCounts] = useState<Counts>({ total: 0, exported: 0, draft: 0, error: 0 });
  const [syncing, setSyncing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [syncLimit, setSyncLimit] = useState(50);
  const [exportLimit, setExportLimit] = useState(10);
  const [log, setLog] = useState<string[]>([]);
  const [results, setResults] = useState<ExportResult[]>([]);
  const [env, setEnv] = useState<string>("sandbox");

  const addLog = (m: string) => setLog((l) => [`${new Date().toLocaleTimeString("pt-BR")} · ${m}`, ...l].slice(0, 30));

  const refreshCounts = useCallback(async () => {
    const r = await fetch("/api/products?store=record").then((r) => r.json());
    if (r.counts) setCounts(r.counts);
  }, []);

  useEffect(() => { refreshCounts(); }, [refreshCounts]);

  async function runSync() {
    setSyncing(true);
    addLog(`Sincronizando até ${syncLimit} produtos da Record…`);
    try {
      const r = await fetch(`/api/record/sync?limit=${syncLimit}`, { method: "POST" }).then((r) => r.json());
      if (r.error) { addLog(`❌ ${r.error}`); }
      else { addLog(`✓ ${r.fetched} buscados · ${r.inserted} novos · ${r.updated} atualizados`); setCounts(r.counts); }
    } catch { addLog("❌ Erro de rede na sincronização."); }
    setSyncing(false);
  }

  async function runReset() {
    if (!confirm("Isso vai resetar todos os produtos exportados de volta para rascunho. Continuar?")) return;
    setResetting(true);
    addLog("Resetando produtos para rascunho…");
    try {
      const r = await fetch("/api/record/reset", { method: "POST" }).then((r) => r.json());
      addLog(`✓ ${r.reset} produtos resetados para rascunho`);
      await refreshCounts();
    } catch { addLog("❌ Erro ao resetar."); }
    setResetting(false);
  }

  async function runExport() {
    setExporting(true);
    addLog(`Exportando ${exportLimit} produtos para a Hotmart…`);
    try {
      const r = await fetch(`/api/record/export?limit=${exportLimit}`, { method: "POST" }).then((r) => r.json());
      if (r.error) { addLog(`❌ ${r.error}`); }
      else {
        setEnv(r.env ?? "sandbox");
        setResults(r.results ?? []);
        addLog(`✓ ${r.exported} exportados · ${r.failed} erros (${r.env})`);
        if (r.counts) setCounts(r.counts);
      }
    } catch { addLog("❌ Erro de rede na exportação."); }
    setExporting(false);
  }

  const pct = counts.total ? Math.round((counts.exported / counts.total) * 100) : 0;

  return (
    <div className="min-h-screen" style={{ background: "#F8F8F8" }}>
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1.5">← Dashboard</Link>
        <p className="text-sm font-semibold text-gray-900">Catálogo Editora Record</p>
        <Link href="/livraria-marola" target="_blank" className="text-xs text-gray-500 border border-gray-200 rounded px-3 py-1.5 hover:bg-gray-50">Ver loja ↗</Link>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "No catálogo", value: counts.total, color: "#1A1714" },
            { label: "Exportados", value: counts.exported, color: "#16a34a" },
            { label: "Rascunhos", value: counts.draft, color: "#d97706" },
            { label: "Erros", value: counts.error, color: "#dc2626" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-lg border border-gray-100 p-4">
              <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Sandbox warning — shown when all exports have the fixed test ucode */}
        {env === "sandbox" && counts.exported > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
            <span className="text-xl flex-shrink-0">⚠️</span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-800">Você está no Sandbox — checkout links são falsos</p>
              <p className="text-sm text-amber-700 mt-1">
                O sandbox da Hotmart retorna um ucode fixo de teste (<code className="font-mono text-xs bg-amber-100 px-1 rounded">f5c44f22…</code>)
                para todos os produtos. Links de checkout reais só existem em <strong>produção</strong>.
              </p>
              <div className="flex items-center gap-3 mt-3">
                <button
                  onClick={runReset}
                  disabled={resetting}
                  className="px-3 py-1.5 rounded text-xs font-medium border border-amber-300 text-amber-800 hover:bg-amber-100 transition-colors disabled:opacity-50"
                >
                  {resetting ? "Resetando…" : "↺ Resetar para re-exportar em produção"}
                </button>
                <span className="text-xs text-amber-600">
                  Depois troque <code className="font-mono bg-amber-100 px-1 rounded">HOTMART_ENV=production</code> no .env.local e reinicie.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Progress bar */}
        {counts.total > 0 && (
          <div className="bg-white rounded-lg border border-gray-100 p-4">
            <div className="flex justify-between text-xs text-gray-500 mb-2">
              <span>Progresso de exportação para a Hotmart</span><span>{pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
              <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: "#B85436" }} />
            </div>
          </div>
        )}

        {/* Step 1 — Sync */}
        <div className="bg-white rounded-lg border border-gray-100 p-5">
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-[#B85436] text-white flex items-center justify-center text-sm font-bold flex-shrink-0">1</div>
            <div className="flex-1">
              <h2 className="text-base font-semibold text-gray-900">Importar catálogo da Record</h2>
              <p className="text-sm text-gray-500 mt-0.5 mb-3">Busca os livros direto do site da Record (record.com.br) e salva localmente.</p>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-500">Qtd:</label>
                <input type="number" min={1} max={1000} value={syncLimit} onChange={(e) => setSyncLimit(Math.min(1000, parseInt(e.target.value) || 1))}
                  className="w-20 text-sm border border-gray-200 rounded px-2 py-1.5 outline-none" />
                <button onClick={runSync} disabled={syncing}
                  className="px-4 py-1.5 rounded text-sm font-medium text-white transition-opacity disabled:opacity-50"
                  style={{ background: "#B85436" }}>
                  {syncing ? "Sincronizando…" : "Sincronizar"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Step 2 — Export */}
        <div className="bg-white rounded-lg border border-gray-100 p-5">
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-[#B85436] text-white flex items-center justify-center text-sm font-bold flex-shrink-0">2</div>
            <div className="flex-1">
              <h2 className="text-base font-semibold text-gray-900">Exportar para a Hotmart</h2>
              <p className="text-sm text-gray-500 mt-0.5 mb-3">
                Cria cada livro na Hotmart (ambiente <strong>{env}</strong>) e gera o link de checkout.
              </p>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-500">Qtd:</label>
                <input type="number" min={1} max={250} value={exportLimit} onChange={(e) => setExportLimit(Math.min(250, parseInt(e.target.value) || 1))}
                  className="w-20 text-sm border border-gray-200 rounded px-2 py-1.5 outline-none" />
                <button onClick={runExport} disabled={exporting || counts.draft === 0}
                  className="px-4 py-1.5 rounded text-sm font-medium text-white transition-opacity disabled:opacity-50"
                  style={{ background: "#1A1714" }}>
                  {exporting ? "Exportando…" : `Exportar ${Math.min(exportLimit, counts.draft)} produtos`}
                </button>
              </div>
              {env === "sandbox" && (
                <p className="text-xs text-amber-600 mt-2">⚠ Sandbox: o ucode é fixo de teste. Links reais só com credenciais de produção.</p>
              )}
            </div>
          </div>
        </div>

        {/* Export results */}
        {results.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
            <p className="px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide border-b border-gray-100">Últimos exportados</p>
            <ul className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
              {results.map((r) => (
                <li key={r.id} className="px-5 py-3 flex items-center gap-3">
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: r.status === "exported" ? "#16a34a18" : "#dc262618", color: r.status === "exported" ? "#16a34a" : "#dc2626" }}>
                    {r.status === "exported" ? "✓" : "✕"}
                  </span>
                  <span className="text-sm text-gray-800 flex-1 truncate">{r.title}</span>
                  {r.checkoutUrl && <a href={r.checkoutUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-[#B85436] underline truncate max-w-[200px]">{r.checkoutUrl.replace("https://", "")}</a>}
                  {r.error && <span className="text-xs text-red-500 truncate max-w-[240px]">{r.error}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Activity log */}
        {log.length > 0 && (
          <div className="bg-gray-900 rounded-lg p-4 font-mono text-xs space-y-1 max-h-48 overflow-y-auto">
            {log.map((l, i) => <div key={i} className="text-gray-300">{l}</div>)}
          </div>
        )}
      </div>
    </div>
  );
}
