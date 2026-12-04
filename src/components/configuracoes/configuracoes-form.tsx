"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CONFIG_PADRAO,
  type ConfigCalculadora,
} from "@/lib/configuracao-padrao";

type Chave = keyof ConfigCalculadora;

const GRUPOS: {
  titulo: string;
  campos: { chave: Chave; label: string; step: string }[];
}[] = [
  {
    titulo: "Material",
    campos: [
      { chave: "filamentoPorKg", label: "Filamento (R$/kg)", step: "0.01" },
      { chave: "perdaPercentual", label: "Perda / falha (%)", step: "1" },
    ],
  },
  {
    titulo: "Energia",
    campos: [
      { chave: "potenciaWatts", label: "Potência (W)", step: "1" },
      { chave: "energiaKwh", label: "Energia (R$/kWh)", step: "0.01" },
    ],
  },
];

function paraTexto(config: ConfigCalculadora) {
  return Object.fromEntries(
    Object.entries(config).map(([k, v]) => [k, String(v)])
  ) as Record<Chave, string>;
}

interface Props {
  configInicial: ConfigCalculadora;
}

export function ConfiguracoesForm({ configInicial }: Props) {
  const router = useRouter();
  const [valores, setValores] = useState(paraTexto(configInicial));
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  function alterar(chave: Chave, valor: string) {
    setMensagem("");
    setValores((atual) => ({ ...atual, [chave]: valor }));
  }

  async function salvar() {
    if (Object.values(valores).some((v) => v.trim() === "")) {
      alert("Preencha todos os campos.");
      return;
    }

    setSalvando(true);
    setMensagem("");

    try {
      const body = Object.fromEntries(
        Object.entries(valores).map(([k, v]) => [k, Number(v.replace(",", "."))])
      );

      const response = await fetch("/api/configuracoes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        setMensagem("Configurações salvas.");
        router.refresh();
      } else {
        alert("Erro ao salvar as configurações.");
      }
    } catch {
      alert("Erro de conexão ao salvar as configurações.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {GRUPOS.map((grupo) => (
          <div key={grupo.titulo} className="rounded-xl border bg-white p-4">
            <h3 className="mb-3 font-semibold">{grupo.titulo}</h3>

            <div className="grid grid-cols-2 gap-3">
              {grupo.campos.map((campo) => (
                <div key={campo.chave}>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                    {campo.label}
                  </label>

                  <input
                    type="number"
                    min="0"
                    step={campo.step}
                    value={valores[campo.chave]}
                    onChange={(e) => alterar(campo.chave, e.target.value)}
                    className="w-full rounded-xl border p-2"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end gap-4">
        {mensagem && (
          <span className="text-sm text-green-700">{mensagem}</span>
        )}

        <button
          type="button"
          onClick={() => {
            setMensagem("");
            setValores(paraTexto(CONFIG_PADRAO));
          }}
          className="px-4 py-2 text-stone-600"
        >
          Restaurar padrão
        </button>

        <button
          type="button"
          onClick={salvar}
          disabled={salvando}
          className="rounded-xl bg-orange-700 px-5 py-2 text-white disabled:opacity-60"
        >
          {salvando ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </div>
  );
}