"use client";

import { useState } from "react";
import { EditarIdeia } from "./editar-ideia";
import { ExcluirIdeia } from "./excluir-ideia";
import { SITUACOES_IDEIA, nomeTipo, nomeSituacao } from "@/lib/ideias";

interface Ideia {
  id: string;
  codigo: number;
  titulo: string;
  tipo: string;
  situacao: string;
  descricao: string | null;
  createdAt: string;
}

interface Props {
  ideias: Ideia[];
}

const ordemSituacao: Record<string, number> = {
  EM_ANDAMENTO: 1,
  PLANEJANDO: 2,
  IDEIA: 3,
  CONCLUIDA: 4,
  ARQUIVADA: 5,
};

const corSituacao: Record<string, string> = {
  IDEIA: "bg-stone-100 text-stone-700 border-stone-300",
  PLANEJANDO: "bg-blue-100 text-blue-800 border-blue-300",
  EM_ANDAMENTO: "bg-yellow-100 text-yellow-800 border-yellow-300",
  CONCLUIDA: "bg-green-100 text-green-800 border-green-300",
  ARQUIVADA: "bg-gray-100 text-gray-500 border-gray-300",
};

const faixaSituacao: Record<string, string> = {
  IDEIA: "bg-stone-300",
  PLANEJANDO: "bg-blue-400",
  EM_ANDAMENTO: "bg-yellow-400",
  CONCLUIDA: "bg-green-500",
  ARQUIVADA: "bg-gray-300",
};

export function ListaIdeias({ ideias }: Props) {
  const [pesquisa, setPesquisa] = useState("");
  const [filtro, setFiltro] = useState("TODAS");

  const texto = pesquisa.toLowerCase();

  const ideiasFiltradas = ideias
    .filter((ideia) => {
      if (filtro !== "TODAS" && ideia.situacao !== filtro) return false;

      return (
        ideia.titulo.toLowerCase().includes(texto) ||
        (ideia.descricao ?? "").toLowerCase().includes(texto)
      );
    })
    .sort((a, b) => {
      const sa = ordemSituacao[a.situacao] ?? 99;
      const sb = ordemSituacao[b.situacao] ?? 99;

      if (sa !== sb) return sa - sb;

      return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });

  function contar(situacao: string) {
    return situacao === "TODAS"
      ? ideias.length
      : ideias.filter((i) => i.situacao === situacao).length;
  }

  const abas = [{ valor: "TODAS", nome: "Todas" }, ...SITUACOES_IDEIA];

  return (
    <>
      <input
        type="text"
        placeholder="Pesquisar ideia..."
        value={pesquisa}
        onChange={(e) => setPesquisa(e.target.value)}
        className="mb-4 w-full max-w-md rounded-xl border border-stone-300 bg-white px-4 py-1"
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {abas.map((aba) => (
          <button
            key={aba.valor}
            type="button"
            onClick={() => setFiltro(aba.valor)}
            className={`rounded-full border px-4 py-1 text-sm ${
              filtro === aba.valor
                ? "border-orange-700 bg-orange-700 text-white"
                : "bg-white text-stone-600 hover:bg-stone-50"
            }`}
          >
            {aba.nome} ({contar(aba.valor)})
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border bg-white">
        {ideiasFiltradas.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            {ideias.length === 0
              ? "Nenhuma ideia anotada ainda. Clique em “+ Nova Ideia” para começar."
              : "Nenhuma ideia encontrada."}
          </div>
        ) : (
          <ul>
            {ideiasFiltradas.map((ideia) => (
              <li
                key={ideia.id}
                className="flex items-stretch gap-4 border-b last:border-b-0"
              >
                <div
                  className={`w-1.5 shrink-0 ${
                    faixaSituacao[ideia.situacao] ?? "bg-stone-300"
                  }`}
                />

                <div className="min-w-0 flex-1 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{ideia.titulo}</h3>

                    <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs uppercase tracking-wider text-stone-500">
                      {nomeTipo(ideia.tipo)}
                    </span>

                    <span
                      className={`rounded-lg border px-2 py-0.5 text-xs font-semibold ${
                        corSituacao[ideia.situacao] ?? ""
                      }`}
                    >
                      {nomeSituacao(ideia.situacao)}
                    </span>
                  </div>

                  {ideia.descricao && (
                    <p className="mt-1 line-clamp-2 text-sm text-stone-600">
                      {ideia.descricao}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 pr-5">
                  <EditarIdeia ideia={ideia} />
                  <ExcluirIdeia id={ideia.id} titulo={ideia.titulo} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}