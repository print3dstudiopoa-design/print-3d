"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function paraISO(d: Date) {
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

interface Props {
  de: string;
  ate: string;
}

export function FiltroRelatorio({ de, ate }: Props) {
  const router = useRouter();
  const [inicio, setInicio] = useState(de);
  const [fim, setFim] = useState(ate);

  function gerar(i: string, f: string) {
    if (!i || !f) {
      alert("Informe a data inicial e a data final.");
      return;
    }

    if (i > f) {
      alert("A data inicial não pode ser maior que a data final.");
      return;
    }

    router.push(`?de=${i}&ate=${f}`);
  }

  function atalho(i: Date, f: Date) {
    const inicioISO = paraISO(i);
    const fimISO = paraISO(f);

    setInicio(inicioISO);
    setFim(fimISO);
    gerar(inicioISO, fimISO);
  }

  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = hoje.getMonth();

  const atalhos = [
    {
      nome: "Este mês",
      i: new Date(ano, mes, 1),
      f: hoje,
    },
    {
      nome: "Mês passado",
      i: new Date(ano, mes - 1, 1),
      f: new Date(ano, mes, 0),
    },
    {
      nome: "Últimos 3 meses",
      i: new Date(ano, mes - 2, 1),
      f: hoje,
    },
    {
      nome: "Este ano",
      i: new Date(ano, 0, 1),
      f: hoje,
    },
  ];

  return (
    <div className="print:hidden mb-6 rounded-2xl border bg-white p-4">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
            Data inicial
          </label>

          <input
            type="date"
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
            className="rounded-xl border p-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
            Data final
          </label>

          <input
            type="date"
            value={fim}
            onChange={(e) => setFim(e.target.value)}
            className="rounded-xl border p-2"
          />
        </div>

        <button
          type="button"
          onClick={() => gerar(inicio, fim)}
          className="rounded-xl bg-orange-700 px-5 py-2 text-white"
        >
          Gerar relatório
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-xl border px-5 py-2 text-stone-700 hover:bg-stone-50"
        >
          Imprimir / Salvar PDF
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {atalhos.map((a) => (
          <button
            key={a.nome}
            type="button"
            onClick={() => atalho(a.i, a.f)}
            className="rounded-full border bg-white px-3 py-1 text-xs text-stone-600 hover:bg-stone-50"
          >
            {a.nome}
          </button>
        ))}
      </div>
    </div>
  );
}