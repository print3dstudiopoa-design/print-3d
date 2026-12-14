"use client";

import { useState } from "react";

export function LoginForm({ voltar }: { voltar?: string }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);

  // Só aceita caminhos internos (evita redirecionar para sites externos)
  const destino =
    voltar && voltar.startsWith("/") && !voltar.startsWith("//") ? voltar : "/";

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setEntrando(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });

      if (response.ok) {
        window.location.assign(destino);
        return;
      }

      const dados = await response.json().catch(() => null);
      setErro(dados?.error ?? "Não foi possível entrar.");
    } catch {
      setErro("Erro de conexão. Tente novamente.");
    } finally {
      setEntrando(false);
    }
  }

  return (
    <form onSubmit={entrar} className="space-y-4">
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
          E-mail
        </label>

        <input
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full rounded-xl border p-3"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
          Senha
        </label>

        <input
          type="password"
          autoComplete="current-password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
          className="w-full rounded-xl border p-3"
        />
      </div>

      {erro && <p className="text-sm text-red-600">{erro}</p>}

      <button
        type="submit"
        disabled={entrando}
        className="w-full rounded-xl bg-orange-700 px-5 py-3 text-white disabled:opacity-60"
      >
        {entrando ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}