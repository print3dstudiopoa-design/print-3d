"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { IdeiaModal, type IdeiaDados } from "./ideia-modal";

export function EditarIdeia({ ideia }: { ideia: IdeiaDados }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="Editar ideia"
        onClick={() => setOpen(true)}
        className="text-stone-500 hover:text-orange-700"
      >
        <Pencil size={16} />
      </button>

      <IdeiaModal open={open} onClose={() => setOpen(false)} ideia={ideia} />
    </>
  );
}