"use client";
import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Env = "sandbox" | "production";

interface Step {
  id: number;
  title: string;
  subtitle: string;
}

const STEPS: Step[] = [
  { id: 1, title: "Conta Hotmart",      subtitle: "Verifique que sua conta está ativa" },
  { id: 2, title: "Central de APIs",    subtitle: "Acesse as configurações de API" },
  { id: 3, title: "Gerar credenciais",  subtitle: "Crie um par Client ID / Secret" },
  { id: 4, title: "Colar credenciais",  subtitle: "Cole aqui para ativar sua loja" },
];

export default function ApiSetupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [env, setEnv] = useState<Env>("sandbox");
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function next() { setStep((s) => Math.min(s + 1, STEPS.length)); }
  function back() { setStep((s) => Math.max(s - 1, 1)); }

  async function saveCredentials(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const r = await fetch("/api/creator/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: clientId.trim(), clientSecret: clientSecret.trim(), env }),
      });
      const data = await r.json() as { ok?: boolean; error?: string };
      if (!r.ok) { setError(data.error ?? "Erro ao salvar credenciais."); return; }
      router.push("/admin");
    } catch {
      setError("Erro de rede. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#F8F8F8" }}>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-[#B85436] flex items-center justify-center text-white text-xs font-bold">L</div>
          <span className="text-sm font-semibold text-gray-800">Configurar integração Hotmart</span>
        </div>
        <Link href="/admin" className="text-xs text-gray-400 hover:text-gray-600">Pular por enquanto →</Link>
      </header>

      <div className="flex-1 flex flex-col items-center px-4 py-10">
        {/* Stepper */}
        <div className="flex items-center gap-0 mb-10 w-full max-w-lg">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-shrink-0">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                  style={{
                    background: s.id < step ? "#16a34a" : s.id === step ? "#B85436" : "#e5e7eb",
                    color: s.id <= step ? "white" : "#9ca3af",
                  }}
                >
                  {s.id < step ? "✓" : s.id}
                </div>
                <span
                  className="text-[10px] font-medium mt-1 text-center leading-tight max-w-[64px]"
                  style={{ color: s.id === step ? "#B85436" : "#9ca3af" }}
                >
                  {s.title}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className="flex-1 h-0.5 mx-1 mb-5 transition-colors"
                  style={{ background: s.id < step ? "#16a34a" : "#e5e7eb" }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className="w-full max-w-lg bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">

          {/* ── Step 1 ── */}
          {step === 1 && (
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-[#FF6820]/10 flex items-center justify-center text-xl">🔥</div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Conta Hotmart</h2>
                  <p className="text-sm text-gray-400">Antes de começar, confirme o acesso</p>
                </div>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  { icon: "✅", text: "Você tem uma conta na Hotmart como produtor" },
                  { icon: "✅", text: "Sua conta está ativa e com e-mail verificado" },
                  { icon: "✅", text: "Você tem acesso ao painel de produtor" },
                ].map((item) => (
                  <li key={item.text} className="flex items-start gap-3 text-sm text-gray-700">
                    <span className="text-base leading-5">{item.icon}</span>
                    {item.text}
                  </li>
                ))}
              </ul>
              <div className="bg-orange-50 border border-orange-100 rounded-lg p-4 mb-8">
                <p className="text-sm text-orange-800">
                  <strong>Não tem conta?</strong>{" "}
                  <a
                    href="https://app.hotmart.com/signup"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-medium"
                  >
                    Cadastre-se gratuitamente em hotmart.com
                  </a>
                  {" "}— o cadastro é gratuito.
                </p>
              </div>
              <div className="flex justify-end">
                <button
                  onClick={next}
                  className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white"
                  style={{ background: "#B85436" }}
                >
                  Tenho conta, continuar →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 2 ── */}
          {step === 2 && (
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-xl">⚙️</div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Central de APIs</h2>
                  <p className="text-sm text-gray-400">Onde ficam suas credenciais de integração</p>
                </div>
              </div>
              <ol className="space-y-4 mb-8">
                {[
                  { n: "1", text: 'Acesse o painel da Hotmart e clique no seu avatar (canto superior direito)' },
                  { n: "2", text: 'Vá em "Configurações" → "Desenvolvedores" → "Credenciais de API"' },
                  { n: "3", text: 'Você verá a tela de gerenciamento de credenciais' },
                ].map((item) => (
                  <li key={item.n} className="flex items-start gap-3 text-sm text-gray-700">
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                      style={{ background: "#B85436", color: "white" }}
                    >
                      {item.n}
                    </span>
                    {item.text}
                  </li>
                ))}
              </ol>
              <div className="rounded-lg overflow-hidden border border-gray-200 mb-8">
                <div className="bg-gray-800 px-4 py-2.5 flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <span className="text-xs text-gray-400 ml-2">developers.hotmart.com</span>
                </div>
                <div className="bg-gray-50 px-4 py-6 flex flex-col items-center gap-2">
                  <div className="text-4xl mb-1">🔑</div>
                  <p className="text-xs font-mono text-gray-500">Hotmart → Configurações → Desenvolvedores</p>
                  <a
                    href="https://developers.hotmart.com/start"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 underline mt-1"
                  >
                    Abrir portal de desenvolvedores ↗
                  </a>
                </div>
              </div>
              <div className="flex justify-between">
                <button onClick={back} className="px-4 py-2.5 rounded-lg text-sm text-gray-500 border border-gray-200 hover:bg-gray-50">
                  ← Voltar
                </button>
                <button onClick={next} className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white" style={{ background: "#B85436" }}>
                  Achei, continuar →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 3 ── */}
          {step === 3 && (
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-xl">🛡️</div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Gerar credenciais</h2>
                  <p className="text-sm text-gray-400">Crie um par de chaves para a lojinha</p>
                </div>
              </div>

              {/* Env selector */}
              <div className="mb-6">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Ambiente</p>
                <div className="flex gap-2">
                  {(["sandbox", "production"] as Env[]).map((e) => (
                    <button
                      key={e}
                      onClick={() => setEnv(e)}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-all ${
                        env === e ? "border-[#B85436] bg-[#B85436]/5 text-[#B85436]" : "border-gray-200 text-gray-500 hover:bg-gray-50"
                      }`}
                    >
                      {e === "sandbox" ? "🧪 Sandbox (testes)" : "🚀 Produção"}
                    </button>
                  ))}
                </div>
                {env === "sandbox" && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mt-2">
                    Sandbox: os produtos são criados em ambiente de teste. Perfeito para validar tudo antes de ir ao ar.
                  </p>
                )}
              </div>

              <ol className="space-y-4 mb-8">
                {[
                  { n: "1", text: 'Na tela de credenciais, clique em "Gerar credenciais" ou "New Application"' },
                  { n: "2", text: `Selecione o ambiente ${env === "sandbox" ? '"Sandbox"' : '"Production"'}` },
                  { n: "3", text: 'Dê um nome como "Lojinha" — e confirme' },
                  { n: "4", text: 'Anote o Client ID e o Client Secret que aparecerem (o secret só aparece uma vez!)' },
                ].map((item) => (
                  <li key={item.n} className="flex items-start gap-3 text-sm text-gray-700">
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                      style={{ background: "#B85436", color: "white" }}
                    >
                      {item.n}
                    </span>
                    {item.text}
                  </li>
                ))}
              </ol>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-8 font-mono text-xs space-y-1.5">
                <div className="text-gray-400">// Exemplo do que você vai ver:</div>
                <div><span className="text-purple-600">client_id:</span> <span className="text-green-700">xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx</span></div>
                <div><span className="text-purple-600">client_secret:</span> <span className="text-green-700">xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx</span></div>
              </div>

              <div className="flex justify-between">
                <button onClick={back} className="px-4 py-2.5 rounded-lg text-sm text-gray-500 border border-gray-200 hover:bg-gray-50">
                  ← Voltar
                </button>
                <button onClick={next} className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white" style={{ background: "#B85436" }}>
                  Tenho as chaves →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 4 — Paste credentials ── */}
          {step === 4 && (
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-xl">🔗</div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Conectar à Hotmart</h2>
                  <p className="text-sm text-gray-400">Cole suas credenciais — ambiente <strong>{env}</strong></p>
                </div>
              </div>

              <form onSubmit={saveCredentials} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Client ID</label>
                  <input
                    type="text"
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-mono outline-none focus:border-[#B85436] transition-colors"
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Client Secret</label>
                  <input
                    type="password"
                    required
                    value={clientSecret}
                    onChange={(e) => setClientSecret(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-mono outline-none focus:border-[#B85436] transition-colors"
                    placeholder="••••••••••••••••••••••••••••••••••••"
                    autoComplete="off"
                  />
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
                  <p className="text-xs text-blue-700">
                    🔒 Suas credenciais são <strong>cifradas com AES-256-GCM</strong> antes de serem salvas.
                    Nunca ficam em texto puro no banco de dados.
                  </p>
                </div>

                {error && (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    onClick={back}
                    className="px-4 py-2.5 rounded-lg text-sm text-gray-500 border border-gray-200 hover:bg-gray-50"
                  >
                    ← Voltar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity disabled:opacity-50"
                    style={{ background: "#B85436" }}
                  >
                    {loading ? "Verificando e salvando…" : "Conectar minha loja ✓"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Bottom hint */}
        <p className="text-xs text-gray-400 mt-6 text-center max-w-sm">
          Precisa de ajuda?{" "}
          <a
            href="https://developers.hotmart.com/docs/pt-BR/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-gray-600"
          >
            Documentação da Hotmart
          </a>
        </p>
      </div>
    </div>
  );
}
