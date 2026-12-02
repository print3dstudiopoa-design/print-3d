"use client";

import { Eye } from "lucide-react";
import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Props {
  encomenda: {
    id: string;
    codigo: number;
    cliente: string;
    status: string;
    dataEntrega: Date | null;
    observacao: string | null;
    valorTotal: number;

    itens: {
      id: string;
      quantidade: number;

      produto: {
        nome: string;
      };
    }[];
  };
}

const nomesStatus: Record<string, string> = {
  EM_FILA: "EM FILA",
  EM_PRODUCAO: "EM PRODUÇÃO",
  FINALIZADA: "FINALIZADA",
  CANCELADA: "CANCELADA",
};

export function VisualizarEncomenda({ encomenda }: Props) {
  const [open, setOpen] = useState(false);

  const totalPecas = encomenda.itens.reduce(
    (total, item) => total + item.quantidade,
    0
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-stone-500 hover:text-blue-600"
      >
        <Eye size={16} />
      </button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
      >
        <DialogContent className="!max-w-[1000px] w-[95vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="block text-lx font-bold uppercase text-stone-500">
              Visualizar Encomenda
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col h-full">
            <div className="grid grid-cols-5 gap-4 mt-0">
              <div>
                <label className="mb-0 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Código
                </label>

                <input
                  disabled
                  value={String(encomenda.codigo).padStart(3, "0")}
                  className="w-full rounded-xl border p-2 bg-stone-50"
                />
              </div>

              <div className="col-span-2">
                <label className="mb-0 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Nome do Cliente
                </label>

                <input
                  disabled
                  value={encomenda.cliente}
                  className="w-full rounded-xl border p-2 bg-stone-50"
                />
              </div>

              <div>
                <label className="mb-0 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Situação
                </label>

                <input
                  disabled
                  value={nomesStatus[encomenda.status] ?? encomenda.status}
                  className="w-full rounded-xl border p-2 bg-stone-50"
                />
              </div>

              <div>
                <label className="mb-0 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Data Entrega
                </label>

                <input
                  disabled
                  value={
                    encomenda.dataEntrega
                      ? new Date(encomenda.dataEntrega).toLocaleDateString(
                          "pt-BR"
                        )
                      : "-"
                  }
                  className="w-full rounded-xl border p-2 bg-stone-50"
                />
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 p-2 mt-2">
              <div className="mb-1">
                <h3 className="font-semibold">Objetos Solicitados</h3>
              </div>

              <div className="max-h-[220px] overflow-y-auto">
                <div className="mb-2 grid grid-cols-12 gap-1 border-b pb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">
                  <div className="col-span-9">Produto</div>

                  <div className="col-span-3 text-center">Qtd</div>
                </div>

                {encomenda.itens?.length ? (
                  encomenda.itens.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 items-center gap-1 border-b mt-1 py-0 p-1"
                    >
                      <div className="col-span-9">{item.produto.nome}</div>

                      <div className="col-span-3 text-center">
                        {item.quantidade}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-2 text-center text-sm text-stone-500">
                    Nenhum item encontrado.
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500 mt-1">
                Observação
              </label>

              <textarea
                disabled
                rows={3}
                value={encomenda.observacao ?? ""}
                className="w-full rounded-xl border p-1 bg-stone-50"
              />
            </div>

            <div className="flex justify-center mt-0">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-stone-100 p-2 text-center">
                  <div className="text-xs uppercase tracking-wider text-stone-500">
                    Total de Peças
                  </div>

                  <div className="text-2xl font-bold">{totalPecas}</div>
                </div>

                <div className="rounded-2xl bg-stone-100 p-2 text-center">
                  <div className="text-xs uppercase tracking-wider text-stone-500">
                    Valor Total
                  </div>

                  <div className="text-2xl font-bold">
                    R${" "}
                    {Number(encomenda.valorTotal).toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl bg-orange-700 px-5 py-2 text-white"
              >
                Fechar
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}