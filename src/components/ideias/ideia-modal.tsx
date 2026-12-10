"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TIPOS_IDEIA, SITUACOES_IDEIA } from "@/lib/ideias";

export interface IdeiaDados {
  id: string;
  codigo: number;
  titulo: string;
  tipo: string;
  situacao: string;
  descricao: string | null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  ideia?: IdeiaDados;
}

export function IdeiaModal({ open, onClose, ideia }: Props) {
  const router = useRouter();
  const [titulo, setTitulo] = useState("");
  const [tipo, setTipo] = useState("OUTRO");
  const [situacao, setSituacao] = useState("IDEIA");
  const [descricao, setDescricao] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (ideia) {
      setTitulo(ideia.titulo);
      setTipo(ideia.tipo);
      setSituacao(ideia.situacao);
      setDescricao(ideia.descricao ?? "");
    } else {
      setTitulo("");
      setTipo("OUTRO");
      setSituacao("IDEIA");
      setDescricao("");
    }
  }, [ideia, open]);

  async function salvar() {
    if (!titulo.trim()) {
      alert("Informe o título da ideia.");
      return;
    }

    setSalvando(true);

    try {
      const response = await fetch(
        ideia ? `/api/ideias/${ideia.id}` : "/api/ideias",
        {
          method: ideia ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ titulo, tipo, situacao, descricao }),
        }
      );

      if (response.ok) {
        onClose();
        router.refresh();
      } else {
        alert("Erro ao salvar a ideia.");
      }
    } catch {
      alert("Erro de conexão ao salvar a ideia.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(aberto) => {
        if (!aberto) onClose();
      }}
    >
      <DialogContent className="!w-[90vw] !max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="mb-2 block text-lx font-bold uppercase text-stone-500">
            {ideia ? "Editar Ideia" : "Nova Ideia"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-1">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Título
            </label>

            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value.toUpperCase())}
              maxLength={120}
              className="w-full rounded-xl border p-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Tipo
              </label>

              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="w-full rounded-xl border p-2"
              >
                {TIPOS_IDEIA.map((t) => (
                  <option key={t.valor} value={t.valor}>
                    {t.nome}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Situação
              </label>

              <select
                value={situacao}
                onChange={(e) => setSituacao(e.target.value)}
                className="w-full rounded-xl border p-2"
              >
                {SITUACOES_IDEIA.map((s) => (
                  <option key={s.valor} value={s.valor}>
                    {s.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Descrição
            </label>

            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              rows={5}
              className="w-full rounded-xl border p-2"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-stone-600"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={salvar}
              disabled={salvando}
              className="rounded-xl bg-orange-700 px-5 py-2 text-white disabled:opacity-60"
            >
              {salvando ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}