"use client";
import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError("As senhas não coincidem."); return; }
    setLoading(true);
    try {
      const r = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await r.json() as { ok?: boolean; error?: string };
      if (!r.ok) { setError(data.error ?? "Erro ao criar conta."); return; }
      // Send to wizard on first login
      router.push("/admin/api-setup");
    } catch {
      setError("Erro de rede. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  const strength = password.length === 0 ? 0 : password.length < 8 ? 1 : password.length < 12 ? 2 : 3;
  const strengthLabel = ["", "Fraca", "Boa", "Forte"];
  const strengthColor = ["", "#dc2626", "#d97706", "#16a34a"];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: "#F8F8F8" }}>
      {/* Logo */}
      <div className="mb-8 flex flex-col items-center gap-2">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-base font-bold"
          style={{ background: "#B85436" }}
        >
          L
        </div>
        <span className="text-sm font-semibold text-gray-500">Hotmart Lojinha</span>
      </div>

      <div className="w-full max-w-sm bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900 mb-1">Criar conta</h1>
        <p className="text-sm text-gray-400 mb-6">Monte sua loja em minutos</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">E-mail</label>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#B85436] transition-colors"
              placeholder="voce@exemplo.com"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Senha</label>
            <input
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#B85436] transition-colors"
              placeholder="mínimo 8 caracteres"
            />
            {password.length > 0 && (
              <div className="flex items-center gap-2 mt-1.5">
                <div className="flex-1 h-1 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${(strength / 3) * 100}%`, background: strengthColor[strength] }}
                  />
                </div>
                <span className="text-xs font-medium" style={{ color: strengthColor[strength] }}>
                  {strengthLabel[strength]}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Confirmar senha</label>
            <input
              type="password"
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={`w-full border rounded-lg px-3 py-2.5 text-sm outline-none transition-colors ${
                confirm && confirm !== password ? "border-red-300" : "border-gray-200 focus:border-[#B85436]"
              }`}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity disabled:opacity-50"
            style={{ background: "#B85436" }}
          >
            {loading ? "Criando conta…" : "Criar conta"}
          </button>
        </form>

        <p className="text-xs text-gray-400 text-center mt-6">
          Já tem conta?{" "}
          <Link href="/auth/login" className="text-[#B85436] font-medium hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
