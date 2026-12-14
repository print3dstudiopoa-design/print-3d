"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { UsuarioModal, type UsuarioDados } from "./usuario-modal";

interface Props {
  usuarios: UsuarioDados[];
  idAtual: string;
}

export function GestaoUsuarios({ usuarios, idAtual }: Props) {
  const router = useRouter();
  const [novoAberto, setNovoAberto] = useState(false);
  const [editando, setEditando] = useState<UsuarioDados | null>(null);
  const [excluindo, setExcluindo] = useState<UsuarioDados | null>(null);
  const [processando, setProcessando] = useState(false);

  async function excluir() {
    if (!excluindo) return;

    setProcessando(true);

    try {
      const response = await fetch(`/api/usuarios/${excluindo.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setExcluindo(null);
        router.refresh();
      } else {
        const dados = await response.json().catch(() => null);
        alert(dados?.error ?? "Erro ao excluir o usuário.");
      }
    } catch {
      alert("Erro de conexão ao excluir o usuário.");
    } finally {
      setProcessando(false);
    }
  }

  return (
    <>
      <div className="mb-5 flex justify-end">
        <button
          type="button"
          onClick={() => setNovoAberto(true)}
          className="rounded-full bg-orange-700 px-6 py-3 text-white"
        >
          + Novo Usuário
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border bg-white">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="px-5 py-4 text-left text-xs uppercase">Nome</th>
              <th className="px-5 py-4 text-left text-xs uppercase">E-mail</th>
              <th className="px-5 py-4 text-center text-xs uppercase">Perfil</th>
              <th className="px-5 py-4 text-center text-xs uppercase">Situação</th>
              <th className="px-5 py-4 text-center text-xs uppercase">Ações</th>
            </tr>
          </thead>

          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className="border-b last:border-b-0">
                <td className="px-5 py-4">
                  {u.nome}
                  {u.id === idAtual && (
                    <span className="ml-2 text-xs text-stone-400">(você)</span>
                  )}
                </td>

                <td className="px-5 py-4">{u.email}</td>

                <td className="px-5 py-4 text-center">
                  {u.papel === "ADMIN" ? "Administrador" : "Usuário"}
                </td>

                <td className="px-5 py-4 text-center">
                  <span
                    className={`rounded-lg border px-2 py-0.5 text-xs font-semibold ${
                      u.ativo
                        ? "border-green-300 bg-green-100 text-green-800"
                        : "border-gray-300 bg-gray-100 text-gray-500"
                    }`}
                  >
                    {u.ativo ? "Ativo" : "Inativo"}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex justify-center gap-3">
                    <button
                      type="button"
                      aria-label="Editar usuário"
                      onClick={() => setEditando(u)}
                      className="text-stone-500 hover:text-orange-700"
                    >
                      <Pencil size={16} />
                    </button>

                    {u.id !== idAtual && (
                      <button
                        type="button"
                        aria-label="Excluir usuário"
                        onClick={() => setExcluindo(u)}
                        className="text-stone-500 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <UsuarioModal open={novoAberto} onClose={() => setNovoAberto(false)} />

      <UsuarioModal
        open={editando !== null}
        onClose={() => setEditando(null)}
        usuario={editando ?? undefined}
        ehVoce={editando?.id === idAtual}
      />

      <AlertDialog
        open={excluindo !== null}
        onOpenChange={(aberto) => {
          if (!aberto) setExcluindo(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Usuário</AlertDialogTitle>

            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{excluindo?.nome}</strong>?
              <br />
              Para só impedir o acesso, prefira marcá-lo como inativo.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>

            <AlertDialogAction
              onClick={excluir}
              disabled={processando}
              className="bg-red-600 hover:bg-red-700"
            >
              {processando ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}