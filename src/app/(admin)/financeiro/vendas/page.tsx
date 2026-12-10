import { prisma } from "@/lib/prisma";
import VendasClient from "./vendas-client";
import { TabelaVendas } from "@/components/vendas/tabela-vendas";
import { FiltroPeriodo } from "../../../../components/filtro-periodo";
import {
  ValoresOcultosProvider,
  BotaoOcultarValores,
  Valor,
} from "@/components/vendas/valores-ocultos";

export const dynamic = "force-dynamic";

export default async function VendasPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; ano?: string }>;
}) {
  const { mes: mesParam, ano: anoParam } = await searchParams;

  const hoje = new Date();

    const mes = Number(mesParam) >= 1 && Number(mesParam) <= 12
      ? Number(mesParam)
      : hoje.getMonth() + 1;

    const ano = Number(anoParam) >= 2000 && Number(anoParam) <= 2100
      ? Number(anoParam)
      : hoje.getFullYear();

    const inicioMes = new Date(ano, mes - 1, 1);
    const fimMes = new Date(ano, mes, 0, 23, 59, 59, 999);
    const anoAtual = hoje.getFullYear();
    const anos = Array.from({ length: 6 }, (_, i) => anoAtual - 4 + i);

  const vendas =
    await prisma.venda.findMany({
      include: {
        itens: {
          include: {
            produto: true,
          },
        },
      },

      where: {
        dataPedido: {
          gte: inicioMes,
          lte: fimMes,
        },
      },

      orderBy: {
        dataPedido: "desc",
      },
    });

  const totalMes =
    vendas.reduce(
      (total, venda) =>
        total +
        Number(venda.valorTotal),
      0
    );

  const pessoas =
    await prisma.pessoa.findMany({
      orderBy: {
        nome: "asc",
      },
    });

  const quantidadePedidos = vendas.length;

  const ticketMedio =
    quantidadePedidos > 0
      ? totalMes /
        quantidadePedidos
      : 0;

  const produtos =
    await prisma.produto.findMany({
      where: {
        ativo: true,
      },
      orderBy: {
        nome: "asc",
      },
    });

  const totalItens =
    vendas.reduce(
      (total, venda) =>
        total +
        venda.itens.reduce(
          (soma, item) =>
            soma + item.quantidade,
          0
        ),
      0
    );

  const vendasTabela = vendas.map((venda) => ({
    id: venda.id,
    codigo: venda.codigo,
    dataPedido: venda.dataPedido.toISOString(),
    cliente: venda.cliente,
    formaPagamento: venda.formaPagamento,
    valorTotal: Number(venda.valorTotal),

    itens: venda.itens.map((item) => ({
      id: item.id,
      quantidade: item.quantidade,
      produto: {
        nome: item.produto?.nome ?? "Produto removido",
      },
    })),
  }));

  return (
    <ValoresOcultosProvider>

      <div className="mx-auto w-full max-w-8xl">

        {/* Cabeçalho */}

        <div className="mb-8 flex items-start justify-between">

          <div>

            <p className="text-xs uppercase tracking-[0.3em] text-stone-500">
              Financeiro
            </p>

            <h1 className="mt-2 text-5xl font-bold">
              Vendas
            </h1>

          </div>

          <VendasClient
              produtos={produtos.map(
                (produto) => ({
                  id: produto.id,
                  nome: produto.nome,
                  valor: Number(
                    produto.valorPadrao
                  ),
                  valorCusto: Number(
                    produto.valorCusto
                  ),
                  filamentoGramas: Number(
                    produto.filamentoGramas
                  )
                })
              )}

              pessoas={pessoas.map(
                (pessoa) => ({
                  id: pessoa.id,
                  nome: pessoa.nome,
                })
              )}

            />

        </div>

        {/* Filtros e Resumo */}

        <div className="mb-6 flex items-center justify-between">  

              <div className="flex items-center gap-3">
                <FiltroPeriodo mes={mes} ano={ano} anos={anos} />
                <BotaoOcultarValores />
              </div>      

          <div className="grid grid-cols-4 gap-3">

            <div className="rounded-2xl border p-4 text-center">

              <div className="text-xs uppercase text-stone-500">
                Pedidos
              </div>

              <div className="text-2xl font-bold">
                <Valor mascara="•••">
                  {quantidadePedidos}
                </Valor>
              </div>

            </div>

            <div className="rounded-2xl border p-4 text-center">

              <div className="text-xs uppercase text-stone-500">
                Itens Vendidos
              </div>

              <div className="text-2xl font-bold">
                <Valor mascara="•••">
                  {totalItens}
                </Valor>
              </div>

            </div>

            <div className="rounded-2xl border p-4 text-center">

              <div className="text-xs uppercase text-stone-500">
                Ticket Médio
              </div>

              <div className="text-2xl font-bold">
                <Valor>
                  R$ {ticketMedio.toLocaleString(
                    "pt-BR",
                    {
                      minimumFractionDigits: 2,
                    }
                  )}
                </Valor>
              </div>
            </div>

            <div className="rounded-2xl border p-4 text-center">

              <div className="text-xs uppercase text-stone-500">
                Total do Mês
              </div>

              <div className="text-2xl font-bold">
                <Valor>
                  R$ {totalMes.toLocaleString(
                    "pt-BR",
                    {
                      minimumFractionDigits: 2,
                    }
                  )}
                </Valor>
              </div>
            </div>
          </div>
        </div>

        <TabelaVendas
          vendas={vendasTabela}
        />

      </div>
    </ValoresOcultosProvider>
  );
    
}