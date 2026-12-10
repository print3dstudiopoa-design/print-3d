"use client";

import { useState } from "react";
import { IdeiaModal } from "@/components/ideias/ideia-modal";

export default function IdeiasClient() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full bg-orange-700 px-6 py-3 text-white"
      >
        + Nova Ideia
      </button>

      <IdeiaModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}