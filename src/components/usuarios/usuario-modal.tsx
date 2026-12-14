"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface UsuarioDados {
  id: string;
  nome: string;
  email: string;
  papel: string;
  ativo: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  usuario?: UsuarioDados;
  ehVoce?: boolean;
}

export function UsuarioModal({ open, onClose, usuario, ehVoce }: Props) {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [papel, setPapel] = useState("USUARIO");
  const [ativo, setAtivo] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!open) return;

    setNome(usuario?.nome ?? "");
    setEmail(usuario?.email ?? "");
    setSenha("");
    setPapel(usuario?.papel ?? "USUARIO");
    setAtivo(usuario?.ativo ?? true);
  }, [usuario, open]);

  async function salvar() {
    if (!nome.trim() || !email.trim()) {
      alert("Informe o nome e o e-mail.");
      return;
    }

    if (!usuario && senha.length < 8) {
      alert("A senha deve ter pelo menos 8 caracteres.");
      return;
    }

    setSalvando(true);

    try {
      const response = await fetch(
        usuario ? `/api/usuarios/${usuario.id}` : "/api/usuarios",
        {
          method: usuario ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nome, email, senha, papel, ativo }),
        }
      );

      if (response.ok) {
        onClose();
        router.refresh();
      } else {
        const dados = await response.json().catch(() => null);
        alert(dados?.error ?? "Erro ao salvar o usuário.");
      }
    } catch {
      alert("Erro de conexão ao salvar o usuário.");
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
      <DialogContent className="!w-[90vw] !max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="mb-2 block text-lx font-bold uppercase text-stone-500">
            {usuario ? "Editar Usuário" : "Novo Usuário"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Nome
            </label>

            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full rounded-xl border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              E-mail
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              {usuario ? "Nova senha (deixe em branco para manter)" : "Senha"}
            </label>

            <input
              type="password"
              autoComplete="new-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full rounded-xl border p-3"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Perfil
              </label>

              <select
                value={papel}
                onChange={(e) => setPapel(e.target.value)}
                disabled={ehVoce}
                className="w-full rounded-xl border p-3 disabled:bg-stone-50"
              >
                <option value="USUARIO">Usuário</option>
                <option value="ADMIN">Administrador</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Situação
              </label>

              <select
                value={ativo ? "1" : "0"}
                onChange={(e) => setAtivo(e.target.value === "1")}
                disabled={ehVoce}
                className="w-full rounded-xl border p-3 disabled:bg-stone-50"
              >
                <option value="1">Ativo</option>
                <option value="0">Inativo</option>
              </select>
            </div>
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