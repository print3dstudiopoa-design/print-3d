"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CONFIG_PADRAO,
  type ConfigCalculadora,
} from "@/lib/configuracao-padrao";

interface Props {
  open: boolean;
  onClose: () => void;
  onAplicar: (valor: number, custo: number, pesoTela: number, tempoMinutos: number) => void;
  pesoInicial?: number;
  tempoInicialMinutos?: number;
}

const PADRAO = {
  lote: "1",
  peso: "",
  tempo: "",
  maquina: "0",
  acabamento: "0.5",
  trabalho: "0",
  embalagem: "1",
  margem: "200",
};

type Chave = keyof typeof PADRAO;

const CAMPOS: { chave: Chave; label: string; step: string }[] = [
  { chave: "lote", label: "Peças no lote", step: "1" },
  { chave: "peso", label: "Peso da peça (g)", step: "0.1" },
  { chave: "tempo", label: "Tempo impressão (h)", step: "0.1" },
  { chave: "maquina", label: "Máquina (R$/h)", step: "0.01" },
  { chave: "acabamento", label: "Acabamento (h)", step: "0.1" },
  { chave: "trabalho", label: "Seu trabalho (R$/h)", step: "0.01" },
  { chave: "embalagem", label: "Embalagem (R$)", step: "0.01" },
  { chave: "margem", label: "Margem de lucro (%)", step: "1" },
];

function num(valor: string) {
  const n = Number(valor.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

function moeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function CalculadoraPrecoModal({
  open,
  onClose,
  onAplicar,
  pesoInicial,
  tempoInicialMinutos,
}: Props) {
  const [campos, setCampos] = useState(PADRAO);
  const [config, setConfig] = useState<ConfigCalculadora>(CONFIG_PADRAO);

  // Ao abrir, aproveita o peso e o tempo já preenchidos no cadastro do produto
  useEffect(() => {
    if (!open) return;

    let ativo = true;

    setCampos((atual) => ({
      ...atual,
      peso: pesoInicial ? String(pesoInicial) : atual.peso,
      tempo: tempoInicialMinutos
        ? String(Math.round((tempoInicialMinutos / 60) * 100) / 100)
        : atual.tempo,
    }));

      fetch("/api/configuracoes", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : CONFIG_PADRAO))
        .then((dados: ConfigCalculadora) => {
          if (!ativo) return;
          setConfig(dados);
          setCampos((atual) => ({
            ...atual,
          }));
        })
        .catch(() => {
          // sem conexão: segue com os valores padrão de fábrica
        });

      return () => {
        ativo = false;
      };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function alterar(chave: Chave, valor: string) {
    setCampos((atual) => ({ ...atual, [chave]: valor }));
  }

  const n = {
    lote: Math.max(1, Math.floor(num(campos.lote))),
    peso: num(campos.peso),
    tempo: num(campos.tempo),
    maquina: num(campos.maquina),
    acabamento: num(campos.acabamento),
    trabalho: num(campos.trabalho),
    embalagem: num(campos.embalagem),
    margem: num(campos.margem),
  };

  const pesoComPerda = n.peso * (1 + config.perdaPercentual / 100);
  const material = pesoComPerda * (config.filamentoPorKg / 1000);
  const energia = (config.potenciaWatts / 1000) * n.tempo * config.energiaKwh;
  const maquina = n.maquina * n.tempo;
  const trabalho = n.acabamento * n.trabalho;
  const embalagem = n.embalagem;

  const custoPeca = material + energia + maquina + trabalho + embalagem;
  const precoPeca = Math.round(custoPeca * (1 + n.margem / 100) * 100) / 100;
  const lucroPeca = precoPeca - custoPeca;
  const tempoMinutos = Math.round(n.tempo * 60);
  const pesoTela = n.peso;

  function aplicar() {
    if (precoPeca <= 0) {
      alert("Preencha o peso e o tempo de impressão para calcular.");
      return;
    }

    onAplicar(precoPeca, custoPeca, pesoTela, tempoMinutos);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(aberto) => {
        if (!aberto) onClose();
      }}
    >
      <DialogContent className="!max-w-[900px] w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="mb-2 block text-lx font-bold uppercase text-stone-500">
            Calculadora de preço de venda
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-5 gap-6">
          <div className="col-span-3">
            <div className="grid grid-cols-3 gap-3">
              {CAMPOS.map((campo) => (
                <div key={campo.chave}>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                    {campo.label}
                  </label>

                  <input
                    type="number"
                    min="0"
                    step={campo.step}
                    value={campos[campo.chave]}
                    onChange={(e) => alterar(campo.chave, e.target.value)}
                    className="w-full rounded-xl border p-2"
                  />
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs text-stone-500">
              Peso com perda: {pesoComPerda.toLocaleString("pt-BR", {
                maximumFractionDigits: 1,
              })}{" "}
              g por peça.
            </p>

            <p className="mt-1 text-xs text-stone-500">
              Filamento, energia, máquina, mão de obra e embalagem vêm das{" "}
              <a
                href="/configuracoes"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                Configurações
              </a>
              .
            </p>
            
          </div>

          <div className="col-span-2 rounded-2xl bg-stone-100 p-4">
            <p className="text-xs uppercase tracking-wider text-stone-500">
              Preço sugerido por peça
            </p>

            <p className="mt-1 text-3xl font-bold">{moeda(precoPeca)}</p>

            <p className="text-xs text-stone-500">
              Lote de {n.lote} · {moeda(precoPeca * n.lote)} no total
            </p>

            <div className="mt-4 space-y-1 text-sm">
              <Linha nome="Material (com perda)" valor={moeda(material)} />
              <Linha nome="Energia" valor={moeda(energia)} />
              <Linha nome="Uso da máquina" valor={moeda(maquina)} />
              <Linha nome="Seu trabalho" valor={moeda(trabalho)} />
              <Linha nome="Embalagem" valor={moeda(embalagem)} />

              <div className="border-t pt-1">
                <Linha nome="Custo por peça" valor={moeda(custoPeca)} forte />
                <Linha
                  nome="Custo do lote"
                  valor={moeda(custoPeca * n.lote)}
                />
                <Linha nome="Lucro por peça" valor={moeda(lucroPeca)} forte />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button type="button" onClick={onClose}>
            Cancelar
          </button>

          <button
            type="button"
            onClick={aplicar}
            className="rounded-xl bg-orange-700 px-5 py-2 text-white"
          >
            Usar este valor
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Linha({
  nome,
  valor,
  forte,
}: {
  nome: string;
  valor: string;
  forte?: boolean;
}) {
  return (
    <div
      className={`flex justify-between ${forte ? "font-semibold" : "text-stone-600"}`}
    >
      <span>{nome}</span>
      <span>{valor}</span>
    </div>
  );
}