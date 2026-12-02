"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { CalculadoraPrecoModal } from "./calculadora-preco-modal";

interface Produto {
  id: string;
  codigo: number;
  nome: string;
  tempoEstimadoMinutos: number;
  filamentoGramas: number;
  corPadrao: string | null;
  valorPadrao: number;
  valorCusto: number;
  observacao: string | null;
}

interface ProdutoModalProps {
  open: boolean;
  onClose: () => void;

  produto?: Produto;
}

export function ProdutoModal({
  open,
  onClose,
  produto,
}: ProdutoModalProps){

    const router = useRouter();
    const [nome, setNome] = useState(produto?.nome ?? "");
    const [tempo, setTempo] = useState(produto?.tempoEstimadoMinutos?.toString() ?? "");
    const [cor, setCor] = useState(produto?.corPadrao ?? "");
    const [valor, setValor] = useState(produto?.valorPadrao?.toString() ?? "" );
    const [filamentoGramas, setFilamentoGramas] = useState(produto?.filamentoGramas?.toString() ?? "");
    const [observacao, setObservacao] = useState(produto?.observacao ?? "");
    const [salvando, setSalvando] = useState(false);
    const [valorCusto, setValorCusto] = useState(produto?.valorCusto?.toString() ?? "" );

    
    const [calcAberta, setCalcAberta] = useState(false);

  useEffect(() => {
    if (produto) {
      setNome(produto.nome ?? "");
      setTempo(produto.tempoEstimadoMinutos?.toString() ?? "");
      setFilamentoGramas(produto.filamentoGramas?.toString() ?? "");
      setCor(produto.corPadrao ?? "");
      setValor(produto.valorPadrao?.toString() ?? "");
      setValorCusto(produto.valorCusto?.toString() ?? "");
      setObservacao(produto.observacao ?? "");
    } else {
      setNome("");
      setTempo("");
      setFilamentoGramas("");
      setCor("");
      setValor("");
      setValorCusto("");
      setObservacao("");
    }
  }, [produto, open]);
  
    return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onClose();
        }
      }}
    >
      <DialogContent className="!w-[90vw] !max-w-[1000px]">
        <DialogHeader>
          <DialogTitle className="mb-2 block text-lx font-bold uppercase text-stone-500">
            {produto
                ? "Editar Produto"
                : "Novo Produto"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div className="grid grid-cols-12 gap-4">

            <div className="col-span-2">

              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Código
              </label>

              <input
                disabled
                value={
                  produto
                    ? String(produto.codigo)
                    : "Automático"
                }
                className="w-full rounded-xl border p-3"
              />

            </div>

            <div className="col-span-10">

              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Nome do Objeto
              </label>

              <input
                value={nome}
                onChange={(e) =>
                  setNome(
                    e.target.value.toUpperCase()
                  )
                }
                className="w-full rounded-xl border p-3"
              />

            </div>

          </div>

          <div className="grid grid-cols-5 gap-4">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Tempo Estimado (min)
              </label>

              <input
                value={tempo}
                type="number"
                onChange={(e) =>
                    setTempo(e.target.value)
                }
                className="w-full rounded-xl border p-3"
                />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Filamento (g)
              </label>

              <input
                value={filamentoGramas}
                type="number"
                onChange={(e) =>
                    setFilamentoGramas(e.target.value)
                }
                className="w-full rounded-xl border p-3"
                />
            </div>
          

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Valor de Custo
              </label>

              <input
                type="number"
                step="0.01"
                value={valorCusto}
                onChange={(e) =>
                  setValorCusto(e.target.value)
                }
                className="w-full rounded-xl border p-3"
              />
            </div>
            <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Valor Padrão (R$)
                </label>

                <div className="flex gap-2">
                  <input
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    className="w-full rounded-xl border p-3"
                  />

                  <button
                    type="button"
                    onClick={() => setCalcAberta(true)}
                    title="Calcular preço de venda"
                    className="rounded-xl border px-3"
                  >
                    🧮
                  </button>
                </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Cor Padrão
              </label>

              <input
                value={cor}
                onChange={(e) =>
                    setCor(e.target.value.toUpperCase())
                }
                className="w-full rounded-xl border p-3"
                />
            </div>
          </div>       

          <div className="gap-4">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Observação
              </label>

              <textarea
                  value={observacao}
                  onChange={(e) =>
                      setObservacao(e.target.value)
                  }
                  rows={2}
                  className="w-full rounded-xl border p-3"
                  />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              type="button"
              className="px-4 py-2 text-stone-600"
            >
              Cancelar
            </button>

            <button
              onClick={salvarProduto}
              disabled={salvando}
              type="button"
              className="
                rounded-xl
                bg-orange-700
                px-5
                py-2
                text-white
                disabled:opacity-60
              "
            >
              {salvando
                ? "Salvando..."
                : "Salvar"}
            </button>
          </div>
        </div>
        <CalculadoraPrecoModal
          open={calcAberta}
          onClose={() => setCalcAberta(false)}
          pesoInicial={Number(filamentoGramas) || 0}
          tempoInicialMinutos={Number(tempo) || 0}
          onAplicar={(preco, custo, pesoComPerda, tempoInicialMinutos) => {
            setValor(preco.toFixed(2));
            setValorCusto(custo.toFixed(2));
            setFilamentoGramas(pesoComPerda.toFixed(1));
            setTempo(tempoInicialMinutos.toString());
            setCalcAberta(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );

  async function salvarProduto() {

    if (!nome.trim()) {
      alert("Informe o nome do objeto.");
      return;
    }

    setSalvando(true);

    const url = produto
      ? `/api/produtos/${produto.id}`
      : "/api/produtos";

    const metodo = produto
      ? "PUT"
      : "POST";

    try {

      const response = await fetch(url, {
        method: metodo,

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
          nome,
          tempoEstimadoMinutos: Number(tempo),
          filamentoGramas: Number(filamentoGramas),
          corPadrao: cor,
          valorPadrao: Number(valor),
          valorCusto: Number(valor), 
          observacao,
        }),
      });

      if (response.ok) {
        setNome("");
        setTempo("");
        setFilamentoGramas("");
        setCor("");
        setValor("");
        setValorCusto("");
        setObservacao("");
        setSalvando(false);
        
        onClose();
        
        router.refresh();
      }
      else {
        alert("Erro ao salvar o produto.");
      }
    } catch {
        alert("Erro de conexão ao salvar o produto.");
    } finally {
      setSalvando(false);
    }
}
}