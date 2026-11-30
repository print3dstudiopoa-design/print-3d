import { prisma } from "@/lib/prisma";
import { TabelaDespesas } from "@/components/despesas/tabela-despesa";
import { FiltroPeriodo } from "@/components/filtro-periodo";
import DespesasClient from "./despesa-client";

export const dynamic = "force-dynamic";

export default async function DespesaPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; ano?: string }>;
}) {
  const { mes: mesParam, ano: anoParam } = await searchParams;

  const hoje = new Date();

  const mes =
    Number(mesParam) >= 1 && Number(mesParam) <= 12
      ? Number(mesParam)
      : hoje.getMonth() + 1;

  const ano =
    Number(anoParam) >= 2000 && Number(anoParam) <= 2100
      ? Number(anoParam)
      : hoje.getFullYear();

  const inicioMes = new Date(ano, mes - 1, 1);
  const fimMes = new Date(ano, mes, 0, 23, 59, 59, 999);

  const anoAtual = hoje.getFullYear();
  const anos = Array.from({ length: 6 }, (_, i) => anoAtual - 4 + i);

  const despesas = await prisma.despesa.findMany({
    where: {
      data: {
        gte: inicioMes,
        lte: fimMes,
      },
    },
    orderBy: {
      data: "asc",
    },
  });

  const despesasTela = despesas.map((despesa) => ({
    ...despesa,
    valor: Number(despesa.valor),
    data: despesa.data.toISOString(),
  }));

  const totalMes = despesasTela.reduce(
    (total, despesa) => total + despesa.valor,
    0
  );

  return (
    <div className="mx-auto w-full px-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="mt-2 text-5xl font-bold">Despesas</h1>

          <p className="mt-3 text-stone-500">
            Cadastre as despesas da empresa.
          </p>
        </div>

        <DespesasClient />
      </div>

      <div className="mb-6 flex items-center justify-between">
        <FiltroPeriodo mes={mes} ano={ano} anos={anos} />

        <div className="rounded-2xl border p-4 text-center">
          <div className="text-xs uppercase text-stone-500">
            Total de Despesas no Mês
          </div>

          <div className="text-2xl font-bold">
            R${" "}
            {totalMes.toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
        </div>
      </div>

      <TabelaDespesas despesas={despesasTela} />
    </div>
  );
}