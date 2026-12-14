import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ValoresOcultosProvider, BotaoOcultarValores, Valor, } from "@/components/valores-ocultos";

export const dynamic = "force-dynamic";

const nomesCategoria: Record<string, string> = {
  ADMINISTRATIVO: "Administrativo",
  DECORACAO: "Decoração",
  FILAMENTO: "Filamento",
  MANUTENCAO_MAQUINA: "Manutenção Máquina",
  ITENS_TRABALHO: "Itens de Trabalho",
  OUTROS: "Outros",
};

const nomesPagamento: Record<string, string> = {
  PIX: "Pix",
  DINHEIRO: "Dinheiro",
  CARTAO_DEBITO: "Cartão Débito",
  CARTAO_CREDITO: "Cartão Crédito",
};

function moeda(valor: number) {
  return `R$ ${valor.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatarTempo(minutos: number) {
  const h = Math.floor(minutos / 60);
  const m = Math.round(minutos % 60);

  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}min`;
}

function formatarData(data: Date) {
  return data.toLocaleDateString("pt-BR");
}

export default async function DashboardPage() {
  const hoje = new Date();
  const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());

  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0, 23, 59, 59, 999);

  const inicioMesAnterior = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
  const fimMesAnterior = new Date(hoje.getFullYear(), hoje.getMonth(), 0, 23, 59, 59, 999);

  const [
    vendasMes,
    vendasMesAnterior,
    despesasPorCategoria,
    encomendasAtivas,
    ultimasVendas,
  ] = await Promise.all([
    prisma.venda.aggregate({
      _sum: { valorTotal: true },
      _count: true,
      where: { dataPedido: { gte: inicioMes, lte: fimMes } },
    }),

    prisma.venda.aggregate({
      _sum: { valorTotal: true },
      where: { dataPedido: { gte: inicioMesAnterior, lte: fimMesAnterior } },
    }),

    prisma.despesa.groupBy({
      by: ["categoria"],
      _sum: { valor: true },
      _count: { _all: true },
      where: { data: { gte: inicioMes, lte: fimMes } },
    }),

    prisma.encomenda.findMany({
      where: { status: { in: ["EM_FILA", "EM_PRODUCAO"] } },
      include: { itens: { include: { produto: true } } },
    }),

    prisma.venda.findMany({
      orderBy: { dataPedido: "desc" },
      take: 5,
    }),
  ]);

  // ---------- Vendas ----------
  const totalVendas = Number(vendasMes._sum.valorTotal ?? 0);
  const pedidos = vendasMes._count;
  const ticketMedio = pedidos > 0 ? totalVendas / pedidos : 0;

  const totalAnterior = Number(vendasMesAnterior._sum.valorTotal ?? 0);
  const variacao =
    totalAnterior > 0
      ? ((totalVendas - totalAnterior) / totalAnterior) * 100
      : null;

  // ---------- Custos ----------
  const categorias = despesasPorCategoria
    .map((c) => ({
      categoria: c.categoria as string,
      total: Number(c._sum.valor ?? 0),
      lancamentos: c._count._all,
    }))
    .sort((a, b) => b.total - a.total);

  const totalCustos = categorias.reduce((soma, c) => soma + c.total, 0);
  const lancamentos = categorias.reduce((soma, c) => soma + c.lancamentos, 0);
  const maiorGasto = categorias[0];

  // ---------- Lucro ----------
  const lucro = totalVendas - totalCustos;
  const margem = totalVendas > 0 ? (lucro / totalVendas) * 100 : 0;

  // ---------- Fila de impressão ----------
  const ordemStatus: Record<string, number> = { EM_PRODUCAO: 1, EM_FILA: 2 };

  const fila = encomendasAtivas
    .map((e) => ({
      id: e.id,
      cliente: e.nomeCliente,
      status: e.status as string,
      dataEntrega: e.dataEntrega,
      minutos: e.itens.reduce(
        (soma, item) =>
          soma + item.quantidade * (item.produto?.tempoEstimadoMinutos ?? 0),
        0
      ),
      resumo: e.itens
        .map((item) => `${item.quantidade}x ${item.produto?.nome ?? "Produto removido"}`)
        .join(", "),
    }))
    .sort((a, b) => {
      const sa = ordemStatus[a.status] ?? 99;
      const sb = ordemStatus[b.status] ?? 99;
      if (sa !== sb) return sa - sb;

      const da = a.dataEntrega ? a.dataEntrega.getTime() : Infinity;
      const db = b.dataEntrega ? b.dataEntrega.getTime() : Infinity;
      return da - db;
    });

  const minutosTotais = fila.reduce((soma, e) => soma + e.minutos, 0);

  const atrasadas = fila.filter(
    (e) => e.dataEntrega && e.dataEntrega < inicioHoje
  ).length;

  const proximaEntrega = fila
    .filter((e) => e.dataEntrega && e.dataEntrega >= inicioHoje)
    .sort((a, b) => a.dataEntrega!.getTime() - b.dataEntrega!.getTime())[0]
    ?.dataEntrega;

  const mesAno = hoje.toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  return (
    <ValoresOcultosProvider>
      <div className="mx-auto w-full max-w-7xl px-8">
        {/* Cabeçalho */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-stone-500">
              {mesAno}
            </p>

            <h1 className="mt-2 text-5xl font-bold">Visão geral</h1>

            <p className="mt-3 max-w-xl text-stone-500">
              Aqui está o que entrou, o que saiu e o que está na bancada
              esperando a impressora.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <BotaoOcultarValores />

            <Link
              href="/financeiro/vendas"
              className="rounded-full bg-orange-700 px-6 py-3 text-white"
            >
              + Nova Venda
            </Link>
          </div>
        </div>

        {/* Cards */}
        <div className="mb-8 grid grid-cols-4 gap-4">
          <Card titulo="Vendas no mês" cor="bg-orange-50 border-orange-200">
            <p className="text-3xl font-bold text-orange-800">
              <Valor>{moeda(totalVendas)}</Valor>
            </p>

            {variacao !== null && (
              <p
                className={`mt-1 text-xs font-semibold ${
                  variacao >= 0 ? "text-green-700" : "text-red-700"
                }`}
              >
                <Valor mascara="•••">
                  {variacao >= 0 ? "▲" : "▼"} {Math.abs(variacao).toFixed(0)}% vs
                  mês anterior
                </Valor>
              </p>
            )}

            <Linhas
              itens={[
                ["Pedidos", String(pedidos)],
                ["Ticket médio", <Valor key="t">{moeda(ticketMedio)}</Valor>],
              ]}
            />
          </Card>

          <Card titulo="Custos do mês" cor="bg-green-50 border-green-200">
            <p className="text-3xl font-bold text-green-900">
              <Valor>{moeda(totalCustos)}</Valor>
            </p>

            <Linhas
              itens={[
                ["Lançamentos", String(lancamentos)],
                [
                  "Maior gasto",
                  maiorGasto
                    ? nomesCategoria[maiorGasto.categoria] ?? maiorGasto.categoria
                    : "-",
                ],
              ]}
            />
          </Card>

          <Card titulo="Lucro líquido" cor="bg-sky-50 border-sky-200">
            <p
              className={`text-3xl font-bold ${
                lucro >= 0 ? "text-sky-900" : "text-red-700"
              }`}
            >
              <Valor>{moeda(lucro)}</Valor>
            </p>

            <Linhas
              itens={[
                ["Margem", <Valor key="m" mascara="••%">{margem.toFixed(0)}%</Valor>],
                ["Período", hoje.toLocaleDateString("pt-BR", { month: "long" })],
              ]}
            />
          </Card>

          <Card titulo="Encomendas na fila" cor="bg-amber-50 border-amber-200">
            <p className="text-3xl font-bold text-amber-900">{fila.length}</p>

            {atrasadas > 0 && (
              <p className="mt-1 text-xs font-semibold text-red-700">
                {atrasadas} {atrasadas === 1 ? "atrasada" : "atrasadas"}
              </p>
            )}

            <Linhas
              itens={[
                ["Impressão", formatarTempo(minutosTotais)],
                [
                  "Próxima entrega",
                  proximaEntrega ? formatarData(proximaEntrega) : "-",
                ],
              ]}
            />
          </Card>
        </div>

        {/* Fila e últimas vendas */}
        <div className="mb-8 grid grid-cols-2 gap-6">
          <section className="rounded-3xl border bg-white p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Fila de impressão</h2>

              <Link href="/encomendas" className="text-sm text-orange-700">
                Ver todas ↗
              </Link>
            </div>

            {fila.length === 0 ? (
              <p className="py-6 text-center text-sm text-stone-500">
                Nenhuma encomenda na fila.
              </p>
            ) : (
              <ul>
                {fila.slice(0, 5).map((e) => {
                  const atrasada = e.dataEntrega && e.dataEntrega < inicioHoje;

                  return (
                    <li
                      key={e.id}
                      className="flex items-center justify-between gap-4 border-b py-3 last:border-b-0"
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 font-medium">
                          {e.cliente}

                          {e.status === "EM_PRODUCAO" && (
                            <span className="rounded-lg border border-yellow-300 bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-800">
                              Em produção
                            </span>
                          )}
                        </p>

                        <p className="truncate text-sm text-stone-500">
                          {e.resumo}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="font-medium">{formatarTempo(e.minutos)}</p>

                        <p
                          className={`text-xs ${
                            atrasada ? "font-semibold text-red-700" : "text-stone-500"
                          }`}
                        >
                          {e.dataEntrega
                            ? `entrega ${formatarData(e.dataEntrega)}`
                            : "sem data de entrega"}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-3xl border bg-white p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Últimas vendas</h2>

              <Link href="/financeiro/vendas" className="text-sm text-orange-700">
                Ver todas ↗
              </Link>
            </div>

            {ultimasVendas.length === 0 ? (
              <p className="py-6 text-center text-sm text-stone-500">
                Nenhuma venda registrada.
              </p>
            ) : (
              <ul>
                {ultimasVendas.map((v) => (
                  <li
                    key={v.id}
                    className="flex items-center justify-between gap-4 border-b py-3 last:border-b-0"
                  >
                    <div>
                      <p className="font-medium">{v.cliente}</p>

                      <p className="text-sm text-stone-500">
                        {formatarData(v.dataPedido)} ·{" "}
                        {nomesPagamento[v.formaPagamento as string] ??
                          (v.formaPagamento as string)}
                      </p>
                    </div>

                    <p className="font-medium">
                      <Valor>{moeda(Number(v.valorTotal))}</Valor>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Despesas por categoria */}
        <section className="mb-8 rounded-3xl border bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Despesas do mês por categoria</h2>

            <Link href="/financeiro/despesas" className="text-sm text-orange-700">
              Ver despesas ↗
            </Link>
          </div>

          {categorias.length === 0 ? (
            <p className="py-6 text-center text-sm text-stone-500">
              Nenhuma despesa lançada neste mês.
            </p>
          ) : (
            <ul className="space-y-3">
              {categorias.map((c) => {
                const percentual =
                  totalCustos > 0 ? (c.total / totalCustos) * 100 : 0;

                return (
                  <li key={c.categoria}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{nomesCategoria[c.categoria] ?? c.categoria}</span>

                      <span className="text-stone-600">
                        <Valor>{moeda(c.total)}</Valor>
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-orange-600"
                        style={{ width: `${percentual}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </ValoresOcultosProvider>
  );
}

function Card({
  titulo,
  cor,
  children,
}: {
  titulo: string;
  cor: string;
  children: React.ReactNode;
}) {
  return (
    <article className={`rounded-3xl border p-5 ${cor}`}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-500">
        {titulo}
      </p>

      {children}
    </article>
  );
}

function Linhas({ itens }: { itens: [string, React.ReactNode][] }) {
  return (
    <div className="mt-4 space-y-1 border-t border-black/5 pt-3 text-sm">
      {itens.map(([rotulo, valor]) => (
        <div key={rotulo} className="flex justify-between">
          <span className="text-stone-500">{rotulo}</span>
          <span className="font-medium">{valor}</span>
        </div>
      ))}
    </div>
  );
}