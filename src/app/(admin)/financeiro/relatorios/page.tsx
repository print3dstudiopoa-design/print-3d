import { prisma } from "@/lib/prisma";
import { FiltroRelatorio } from "@/components/relatorios/filtro-relatorio";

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

const mesesCurtos = [
  "jan", "fev", "mar", "abr", "mai", "jun",
  "jul", "ago", "set", "out", "nov", "dez",
];

function moeda(valor: number) {
  return `R$ ${valor.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function paraISO(d: Date) {
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function lerData(texto: string | undefined, padrao: Date) {
  if (texto && /^\d{4}-\d{2}-\d{2}$/.test(texto)) {
    const d = new Date(`${texto}T12:00:00`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return padrao;
}

function formatarData(d: Date) {
  return d.toLocaleDateString("pt-BR");
}

interface MesSerie {
  chave: string;
  rotulo: string;
  vendas: number;
  despesas: number;
}

function chaveMes(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}`;
}

function serieMensal(
  inicio: Date,
  fim: Date,
  vendas: { data: Date; valor: number }[],
  despesas: { data: Date; valor: number }[]
): MesSerie[] {
  const meses: MesSerie[] = [];
  const cursor = new Date(inicio.getFullYear(), inicio.getMonth(), 1);

  while (cursor <= fim) {
    meses.push({
      chave: chaveMes(cursor),
      rotulo: `${mesesCurtos[cursor.getMonth()]}/${String(
        cursor.getFullYear()
      ).slice(2)}`,
      vendas: 0,
      despesas: 0,
    });

    cursor.setMonth(cursor.getMonth() + 1);
  }

  const mapa = new Map(meses.map((m) => [m.chave, m]));

  for (const v of vendas) {
    const mes = mapa.get(chaveMes(v.data));
    if (mes) mes.vendas += v.valor;
  }

  for (const d of despesas) {
    const mes = mapa.get(chaveMes(d.data));
    if (mes) mes.despesas += d.valor;
  }

  return meses;
}

export default async function RelatoriosPage({
  searchParams,
}: {
  searchParams: Promise<{ de?: string; ate?: string }>;
}) {
  const { de: deParam, ate: ateParam } = await searchParams;

  const hoje = new Date();

  let dataInicio = lerData(
    deParam,
    new Date(hoje.getFullYear(), hoje.getMonth(), 1)
  );
  let dataFim = lerData(ateParam, hoje);

  if (dataInicio > dataFim) {
    [dataInicio, dataFim] = [dataFim, dataInicio];
  }

  const inicio = new Date(
    dataInicio.getFullYear(),
    dataInicio.getMonth(),
    dataInicio.getDate(),
    0, 0, 0, 0
  );

  const fim = new Date(
    dataFim.getFullYear(),
    dataFim.getMonth(),
    dataFim.getDate(),
    23, 59, 59, 999
  );

  // Últimos 6 meses (incluindo o atual)
  const inicio6 = new Date(hoje.getFullYear(), hoje.getMonth() - 5, 1);
  const fim6 = new Date(
    hoje.getFullYear(),
    hoje.getMonth() + 1,
    0,
    23, 59, 59, 999
  );

  const [vendas6, despesas6, vendasPeriodo, despesasPeriodo] =
    await Promise.all([
      prisma.venda.findMany({
        where: { dataPedido: { gte: inicio6, lte: fim6 } },
        select: { dataPedido: true, valorTotal: true },
      }),

      prisma.despesa.findMany({
        where: { data: { gte: inicio6, lte: fim6 } },
        select: { data: true, valor: true },
      }),

      prisma.venda.findMany({
        where: { dataPedido: { gte: inicio, lte: fim } },
        include: { itens: { include: { produto: true } } },
      }),

      prisma.despesa.findMany({
        where: { data: { gte: inicio, lte: fim } },
        select: { data: true, valor: true, categoria: true },
      }),
    ]);

  // ---------- Gráfico dos 6 meses ----------
  const seisMeses = serieMensal(
    inicio6,
    fim6,
    vendas6.map((v) => ({ data: v.dataPedido, valor: Number(v.valorTotal) })),
    despesas6.map((d) => ({ data: d.data, valor: Number(d.valor) }))
  );

  // ---------- Relatório do período ----------
  const totalVendas = vendasPeriodo.reduce(
    (soma, v) => soma + Number(v.valorTotal),
    0
  );

  const totalDespesas = despesasPeriodo.reduce(
    (soma, d) => soma + Number(d.valor),
    0
  );

  const resultado = totalVendas - totalDespesas;
  const pedidos = vendasPeriodo.length;
  const ticketMedio = pedidos > 0 ? totalVendas / pedidos : 0;

  const mesesPeriodo = serieMensal(
    inicio,
    fim,
    vendasPeriodo.map((v) => ({ data: v.dataPedido, valor: Number(v.valorTotal) })),
    despesasPeriodo.map((d) => ({ data: d.data, valor: Number(d.valor) }))
  );

  // Despesas por categoria
  const porCategoria = new Map<string, number>();
  for (const d of despesasPeriodo) {
    const chave = d.categoria as string;
    porCategoria.set(chave, (porCategoria.get(chave) ?? 0) + Number(d.valor));
  }
  const categorias = [...porCategoria.entries()]
    .map(([categoria, total]) => ({ categoria, total }))
    .sort((a, b) => b.total - a.total);

  // Vendas por forma de pagamento
  const porPagamento = new Map<string, { total: number; qtd: number }>();
  for (const v of vendasPeriodo) {
    const chave = v.formaPagamento as string;
    const atual = porPagamento.get(chave) ?? { total: 0, qtd: 0 };
    atual.total += Number(v.valorTotal);
    atual.qtd += 1;
    porPagamento.set(chave, atual);
  }
  const pagamentos = [...porPagamento.entries()]
    .map(([forma, dados]) => ({ forma, ...dados }))
    .sort((a, b) => b.total - a.total);

  // Produtos mais vendidos
  const porProduto = new Map<string, { quantidade: number; total: number }>();
  for (const v of vendasPeriodo) {
    for (const item of v.itens) {
      const nome = item.produto?.nome ?? "Produto removido";
      const atual = porProduto.get(nome) ?? { quantidade: 0, total: 0 };
      atual.quantidade += item.quantidade;
      atual.total += Number(item.valorTotal);
      porProduto.set(nome, atual);
    }
  }
  const produtos = [...porProduto.entries()]
    .map(([nome, dados]) => ({ nome, ...dados }))
    .sort((a, b) => b.quantidade - a.quantidade)
    .slice(0, 5);

  // Melhores clientes
  const porCliente = new Map<string, { pedidos: number; total: number }>();
  for (const v of vendasPeriodo) {
    const atual = porCliente.get(v.cliente) ?? { pedidos: 0, total: 0 };
    atual.pedidos += 1;
    atual.total += Number(v.valorTotal);
    porCliente.set(v.cliente, atual);
  }
  const clientes = [...porCliente.entries()]
    .map(([nome, dados]) => ({ nome, ...dados }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const periodoTexto = `${formatarData(inicio)} a ${formatarData(fim)}`;

  return (
    <div className="mx-auto w-full max-w-7xl px-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.3em] text-stone-500">
          Financeiro
        </p>

        <h1 className="mt-2 text-5xl font-bold">Relatórios</h1>

        <p className="mt-3 text-stone-500">
          Compare vendas e despesas e gere o resumo de qualquer período.
        </p>
      </div>

      {/* Últimos 6 meses */}
      <section className="mb-8 rounded-3xl border bg-white p-6 break-inside-avoid">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Vendas × Despesas (últimos 6 meses)
          </h2>

          <div className="flex gap-4 text-xs text-stone-600">
            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded bg-orange-600" />
              Vendas
            </span>

            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded bg-stone-400" />
              Despesas
            </span>
          </div>
        </div>

        <GraficoMensal meses={seisMeses} />
      </section>

      {/* Filtro do relatório por período */}
      <FiltroRelatorio de={paraISO(inicio)} ate={paraISO(fim)} />

      <section className="rounded-3xl border bg-white p-6">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold">Relatório financeiro</h2>
            <p className="text-sm text-stone-500">Período: {periodoTexto}</p>
          </div>

          <p className="text-xs text-stone-400">
            Gerado em {formatarData(hoje)}
          </p>
        </div>

        {/* Resumo */}
        <div className="mb-6 grid grid-cols-4 gap-3">
          <Resumo titulo="Vendas" valor={moeda(totalVendas)} />
          <Resumo titulo="Despesas" valor={moeda(totalDespesas)} />
          <Resumo
            titulo="Resultado"
            valor={moeda(resultado)}
            cor={resultado >= 0 ? "text-green-700" : "text-red-700"}
          />
          <Resumo
            titulo="Pedidos"
            valor={String(pedidos)}
            detalhe={`Ticket médio ${moeda(ticketMedio)}`}
          />
        </div>

        {/* Mês a mês */}
        <h3 className="mb-2 font-semibold">Mês a mês</h3>
        <TabelaMeses meses={mesesPeriodo} />

        <div className="mt-8 grid grid-cols-2 gap-8">
          {/* Despesas por categoria */}
          <div className="break-inside-avoid">
            <h3 className="mb-3 font-semibold">Despesas por categoria</h3>

            {categorias.length === 0 ? (
              <Vazio />
            ) : (
              <ul className="space-y-3">
                {categorias.map((c) => (
                  <li key={c.categoria}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>
                        {nomesCategoria[c.categoria] ?? c.categoria}
                      </span>
                      <span className="text-stone-600">{moeda(c.total)}</span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-orange-600"
                        style={{
                          width: `${
                            totalDespesas > 0
                              ? (c.total / totalDespesas) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Forma de pagamento */}
          <div className="break-inside-avoid">
            <h3 className="mb-3 font-semibold">Vendas por forma de pagamento</h3>

            {pagamentos.length === 0 ? (
              <Vazio />
            ) : (
              <ul className="space-y-3">
                {pagamentos.map((p) => (
                  <li key={p.forma}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>
                        {nomesPagamento[p.forma] ?? p.forma}{" "}
                        <span className="text-stone-400">({p.qtd})</span>
                      </span>
                      <span className="text-stone-600">{moeda(p.total)}</span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-sky-600"
                        style={{
                          width: `${
                            totalVendas > 0 ? (p.total / totalVendas) * 100 : 0
                          }%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Produtos mais vendidos */}
          <div className="break-inside-avoid">
            <h3 className="mb-3 font-semibold">Produtos mais vendidos</h3>

            {produtos.length === 0 ? (
              <Vazio />
            ) : (
              <ul>
                {produtos.map((p, i) => (
                  <li
                    key={p.nome}
                    className="flex justify-between border-b py-2 text-sm last:border-b-0"
                  >
                    <span>
                      {i + 1}. {p.nome}
                    </span>
                    <span className="text-stone-600">
                      {p.quantidade} un · {moeda(p.total)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Melhores clientes */}
          <div className="break-inside-avoid">
            <h3 className="mb-3 font-semibold">Melhores clientes</h3>

            {clientes.length === 0 ? (
              <Vazio />
            ) : (
              <ul>
                {clientes.map((c, i) => (
                  <li
                    key={c.nome}
                    className="flex justify-between border-b py-2 text-sm last:border-b-0"
                  >
                    <span>
                      {i + 1}. {c.nome}
                    </span>
                    <span className="text-stone-600">
                      {c.pedidos} pedido{c.pedidos > 1 ? "s" : ""} ·{" "}
                      {moeda(c.total)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function Vazio() {
  return <p className="text-sm text-stone-500">Sem dados no período.</p>;
}

function Resumo({
  titulo,
  valor,
  detalhe,
  cor,
}: {
  titulo: string;
  valor: string;
  detalhe?: string;
  cor?: string;
}) {
  return (
    <div className="rounded-2xl border bg-stone-50 p-4 text-center">
      <div className="text-xs uppercase tracking-wider text-stone-500">
        {titulo}
      </div>

      <div className={`mt-1 text-2xl font-bold ${cor ?? ""}`}>{valor}</div>

      {detalhe && <div className="mt-1 text-xs text-stone-500">{detalhe}</div>}
    </div>
  );
}

function GraficoMensal({ meses }: { meses: MesSerie[] }) {
  const maximo = Math.max(1, ...meses.flatMap((m) => [m.vendas, m.despesas]));

  function altura(valor: number) {
    if (valor <= 0) return "0%";
    return `${Math.max(2, (valor / maximo) * 100)}%`;
  }

  return (
    <>
      <div className="flex gap-4">
        {meses.map((m) => (
          <div
            key={m.chave}
            className="flex flex-1 flex-col items-center gap-2"
          >
            <div className="flex h-44 w-full items-end justify-center gap-1 border-b">
              <div
                title={`Vendas: ${moeda(m.vendas)}`}
                className="w-2/5 rounded-t bg-orange-600"
                style={{ height: altura(m.vendas) }}
              />

              <div
                title={`Despesas: ${moeda(m.despesas)}`}
                className="w-2/5 rounded-t bg-stone-400"
                style={{ height: altura(m.despesas) }}
              />
            </div>

            <span className="text-xs font-semibold uppercase text-stone-500">
              {m.rotulo}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <TabelaMeses meses={meses} />
      </div>
    </>
  );
}

function TabelaMeses({ meses }: { meses: MesSerie[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-stone-50 text-xs uppercase text-stone-500">
            <th className="px-4 py-2 text-left">Mês</th>
            <th className="px-4 py-2 text-right">Vendas</th>
            <th className="px-4 py-2 text-right">Despesas</th>
            <th className="px-4 py-2 text-right">Resultado</th>
          </tr>
        </thead>

        <tbody>
          {meses.map((m) => {
            const saldo = m.vendas - m.despesas;

            return (
              <tr key={m.chave} className="border-b last:border-b-0">
                <td className="px-4 py-2 uppercase">{m.rotulo}</td>
                <td className="px-4 py-2 text-right">{moeda(m.vendas)}</td>
                <td className="px-4 py-2 text-right">{moeda(m.despesas)}</td>
                <td
                  className={`px-4 py-2 text-right font-semibold ${
                    saldo >= 0 ? "text-green-700" : "text-red-700"
                  }`}
                >
                  {moeda(saldo)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}