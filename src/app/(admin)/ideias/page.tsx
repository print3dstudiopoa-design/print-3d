import { prisma } from "@/lib/prisma";
import IdeiasClient from "./ideias-client";
import { ListaIdeias } from "@/components/ideias/lista-ideias";

export const dynamic = "force-dynamic";

export default async function IdeiasPage() {
  const ideias = await prisma.ideia.findMany({
    orderBy: { createdAt: "desc" },
  });

  const ideiasTela = ideias.map((ideia) => ({
    id: ideia.id,
    codigo: ideia.codigo,
    titulo: ideia.titulo,
    tipo: ideia.tipo as string,
    situacao: ideia.situacao as string,
    descricao: ideia.descricao,
    createdAt: ideia.createdAt.toISOString(),
  }));

  return (
    <div className="mx-auto w-full px-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-stone-500">
            caderno do ateliê
          </p>

          <h1 className="mt-1 text-5xl font-bold">Ideias</h1>

          <p className="mt-1 text-stone-500">
            Aquela peça que você viu numa feira, o kit que quer montar, o evento que quer participar. Anote antes de esquecer.
          </p>
        </div>

        <IdeiasClient />
      </div>

      <ListaIdeias ideias={ideiasTela} />
    </div>
  );
}