"use client";

import { useRouter } from "next/navigation";

const meses = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

interface Props {
  mes: number; // 1 a 12
  ano: number;
  anos: number[];
}

export function FiltroPeriodo({ mes, ano, anos }: Props) {
  const router = useRouter();

  function alterar(novoMes: number, novoAno: number) {
    router.push(`?mes=${novoMes}&ano=${novoAno}`);
  }

  return (
    <div className="flex gap-3">
      <select
        value={mes}
        onChange={(e) => alterar(Number(e.target.value), ano)}
        className="rounded-xl border px-4 py-2"
      >
        {meses.map((nome, i) => (
          <option key={nome} value={i + 1}>
            {nome}
          </option>
        ))}
      </select>

      <select
        value={ano}
        onChange={(e) => alterar(mes, Number(e.target.value))}
        className="rounded-xl border px-4 py-2"
      >
        {anos.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </select>
    </div>
  );
}