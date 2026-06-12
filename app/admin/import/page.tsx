"use client";
import { useState, useRef, useCallback } from "react";
import Link from "next/link";

type RowStatus = "success" | "error" | "skipped";

interface RowResult {
  rowIndex: number;
  status: RowStatus;
  name: string;
  meta: { price: number; priceFormatted: string; author?: string; tags: string[]; image_src: string };
  ucode?: string;
  sku?: string;
  product_url?: string;
  hotmartCheckoutUrl?: string;
  error?: string;
  reason?: string;
}

interface ImportResponse {
  warning?: string;
  error?: string;
  summary?: { total: number; success: number; failed: number; skipped: number };
  parseErrors?: { rowIndex: number; message: string }[];
  results?: RowResult[];
}

type Stage = "idle" | "uploading" | "done" | "fatal";

export default function ImportPage() {
  const [stage, setStage]             = useState<Stage>("idle");
  const [dragging, setDragging]       = useState(false);
  const [response, setResponse]       = useState<ImportResponse | null>(null);
  const [fatalError, setFatalError]   = useState("");
  const [dryRun, setDryRun]           = useState(false);
  const fileInputRef                  = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    if (!file.name.match(/\.(xlsx|xls)$/i)) {
      setFatalError("Envie um arquivo .xlsx ou .xls.");
      setStage("fatal");
      return;
    }
    setStage("uploading");
    setResponse(null);
    setFatalError("");

    const form = new FormData();
    form.append("file", file);

    try {
      const url = dryRun ? "/api/import?dryRun=true" : "/api/import";
      const res = await fetch(url, { method: "POST", body: form });
      const data: ImportResponse = await res.json();
      setResponse(data);
      setStage("done");
    } catch {
      setFatalError("Erro de rede ao enviar o arquivo. Tente novamente.");
      setStage("fatal");
    }
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  const statusColor: Record<RowStatus, string> = {
    success: "#16a34a",
    error:   "#dc2626",
    skipped: "#d97706",
  };
  const statusLabel: Record<RowStatus, string> = {
    success: "Exportado",
    error:   "Erro",
    skipped: "Pulado",
  };

  return (
    <div className="min-h-screen" style={{ background: "#F8F8F8" }}>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
          ← Dashboard
        </Link>
        <p className="text-sm font-semibold text-gray-900">Importar produtos via Excel</p>
        <a
          href="/api/import/template"
          download
          className="text-sm font-medium px-3 py-1.5 rounded border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-1.5"
        >
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
          Baixar template
        </a>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-10">

        {/* Instrução */}
        <div className="bg-white rounded-lg border border-gray-100 p-5 mb-6">
          <h2 className="text-base font-semibold text-gray-900 mb-3">Como funciona</h2>
          <ol className="text-sm text-gray-600 space-y-2 list-decimal list-inside">
            <li>Baixe o template Excel acima.</li>
            <li>Preencha uma linha por produto — nome, descrição, URL da foto, preço, dimensões etc.</li>
            <li>Faça o upload aqui. Cada linha será exportada para a Hotmart automaticamente.</li>
            <li>Ao final você recebe os links de checkout prontos para colar na loja.</li>
          </ol>
        </div>

        {/* Dry run toggle */}
        {(stage === "idle" || stage === "fatal") && (
          <div className="flex items-center justify-between bg-white rounded-lg border border-gray-100 px-4 py-3 mb-4">
            <div>
              <p className="text-sm font-medium text-gray-800">Modo simulação (dry run)</p>
              <p className="text-xs text-gray-400 mt-0.5">Valida a planilha sem exportar para a Hotmart</p>
            </div>
            <button
              onClick={() => setDryRun((v) => !v)}
              className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
              style={{ background: dryRun ? "#B85436" : "#D1D5DB" }}
            >
              <span
                className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                style={{ transform: dryRun ? "translateX(20px)" : "translateX(0)" }}
              />
            </button>
          </div>
        )}

        {/* Drop zone */}
        {(stage === "idle" || stage === "fatal") && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors"
            style={{ borderColor: dragging ? "#B85436" : "#D1C9C0", background: dragging ? "#FDF5F3" : "#FAFAF9" }}
          >
            <svg className="mx-auto mb-3 w-10 h-10" style={{ color: "#B85436" }} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
            </svg>
            <p className="text-sm font-medium text-gray-700">Arraste seu arquivo .xlsx aqui</p>
            <p className="text-xs text-gray-400 mt-1">ou clique para selecionar</p>
            <input ref={fileInputRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
          </div>
        )}

        {stage === "fatal" && (
          <p className="mt-3 text-sm text-red-600 text-center">{fatalError}</p>
        )}

        {/* Uploading */}
        {stage === "uploading" && (
          <div className="bg-white rounded-lg border border-gray-100 p-10 text-center">
            <div className="inline-block w-8 h-8 border-2 border-[#B85436] border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm text-gray-600">Processando planilha e exportando para a Hotmart…</p>
          </div>
        )}

        {/* Results */}
        {stage === "done" && response && (
          <div className="space-y-4">
            {/* Fatal error */}
            {response.error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">{response.error}</div>
            )}

            {/* Warning (credenciais não configuradas) */}
            {response.warning && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm font-medium text-amber-800 mb-1">⚠ Exportação para a Hotmart não realizada</p>
                <p className="text-xs text-amber-700">{response.warning}</p>
                <p className="text-xs text-amber-700 mt-1">Configure <code className="bg-amber-100 px-1 rounded">.env.local</code> com suas credenciais Sandbox e tente novamente.</p>
              </div>
            )}

            {/* Summary */}
            {response.summary && (
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: "Total",     value: response.summary.total,   color: "#1A1714" },
                  { label: "Exportados", value: response.summary.success, color: "#16a34a" },
                  { label: "Erros",     value: response.summary.failed,  color: "#dc2626" },
                  { label: "Pulados",   value: response.summary.skipped, color: "#d97706" },
                ].map((s) => (
                  <div key={s.label} className="bg-white rounded-lg border border-gray-100 p-4 text-center">
                    <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Parse errors */}
            {response.parseErrors && response.parseErrors.length > 0 && (
              <div className="bg-red-50 border border-red-100 rounded-lg p-4">
                <p className="text-xs font-semibold text-red-700 uppercase tracking-wide mb-2">Linhas com erro de validação (não exportadas)</p>
                <ul className="space-y-1">
                  {response.parseErrors.map((e) => (
                    <li key={e.rowIndex} className="text-xs text-red-600">
                      <span className="font-mono bg-red-100 px-1 rounded mr-1.5">Linha {e.rowIndex}</span>
                      {e.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Row results */}
            {response.results && response.results.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
                <p className="px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide border-b border-gray-100">
                  Resultado por produto
                </p>
                <ul className="divide-y divide-gray-50">
                  {response.results.map((r) => (
                    <li key={r.rowIndex} className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        {/* Foto */}
                        {r.meta.image_src && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={r.meta.image_src} alt={r.name} className="w-10 h-14 object-cover rounded-sm flex-shrink-0 shadow-sm" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold text-gray-900 truncate">{r.name}</p>
                            {r.meta.author && <span className="text-xs text-gray-400">{r.meta.author}</span>}
                            <span className="ml-auto text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: `${statusColor[r.status]}18`, color: statusColor[r.status] }}>
                              {statusLabel[r.status]}
                            </span>
                          </div>

                          {r.meta.priceFormatted !== "—" && (
                            <p className="text-xs text-gray-500 mt-0.5">{r.meta.priceFormatted}</p>
                          )}

                          {/* Links de checkout */}
                          {r.status === "success" && r.hotmartCheckoutUrl && (
                            <div className="mt-2 space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-400 w-24 flex-shrink-0">Checkout:</span>
                                <a href={r.hotmartCheckoutUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-[#B85436] underline truncate">
                                  {r.hotmartCheckoutUrl}
                                </a>
                                <button
                                  onClick={() => navigator.clipboard.writeText(r.hotmartCheckoutUrl!)}
                                  className="text-xs text-gray-400 hover:text-gray-600 flex-shrink-0"
                                  title="Copiar link"
                                >
                                  ⎘
                                </button>
                              </div>
                              {r.product_url && (
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-gray-400 w-24 flex-shrink-0">Hotmart:</span>
                                  <a href={r.product_url} target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-blue-600 underline truncate">
                                    {r.product_url}
                                  </a>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Erro */}
                          {(r.error || r.reason) && (
                            <p className="mt-1 text-xs text-red-600">{r.error ?? r.reason}</p>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Re-upload */}
            <button
              onClick={() => { setStage("idle"); setResponse(null); }}
              className="w-full py-2.5 text-sm font-medium rounded border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Importar outro arquivo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
