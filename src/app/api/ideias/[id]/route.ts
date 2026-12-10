import { prisma } from "@/lib/prisma";
import { TIPOS_IDEIA, SITUACOES_IDEIA } from "@/lib/ideias";

type Contexto = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Contexto) {
  const { id } = await params;
  const body = await request.json();

  const titulo = String(body.titulo ?? "").trim();
  const tipoValido = TIPOS_IDEIA.some((t) => t.valor === body.tipo);
  const situacaoValida = SITUACOES_IDEIA.some((s) => s.valor === body.situacao);

  if (!titulo || !tipoValido || !situacaoValida) {
    return Response.json(
      { success: false, error: "Dados inválidos." },
      { status: 400 }
    );
  }

  try {
    await prisma.ideia.update({
      where: { id },
      data: {
        titulo,
        tipo: body.tipo,
        situacao: body.situacao,
        descricao: body.descricao?.trim() || null,
      },
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error(error);

    return Response.json(
      { success: false, error: "Erro ao atualizar." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: Contexto) {
  const { id } = await params;

  try {
    await prisma.ideia.delete({ where: { id } });

    return Response.json({ success: true });
  } catch (error) {
    console.error(error);

    return Response.json(
      { success: false, error: "Erro ao excluir." },
      { status: 500 }
    );
  }
}