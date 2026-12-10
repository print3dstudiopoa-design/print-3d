"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Props {
  id: string;
  titulo: string;
}

export function ExcluirIdeia({ id, titulo }: Props) {
  const router = useRouter();
  const [excluindo, setExcluindo] = useState(false);

  async function excluir() {
    setExcluindo(true);

    try {
      const response = await fetch(`/api/ideias/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.refresh();
      } else {
        alert("Erro ao excluir a ideia.");
      }
    } catch {
      alert("Erro de conexão ao excluir a ideia.");
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger
        aria-label="Excluir ideia"
        className="text-stone-500 hover:text-red-600"
      >
        <Trash2 size={16} />
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir Ideia</AlertDialogTitle>

          <AlertDialogDescription>
            Tem certeza que deseja excluir a ideia <strong>{titulo}</strong>?
            <br />
            Esta ação não poderá ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>

          <AlertDialogAction
            onClick={excluir}
            disabled={excluindo}
            className="bg-red-600 hover:bg-red-700"
          >
            {excluindo ? "Excluindo..." : "Excluir"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}