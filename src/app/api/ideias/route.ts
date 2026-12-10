import { prisma } from "@/lib/prisma";
import { TIPOS_IDEIA, SITUACOES_IDEIA } from "@/lib/ideias";

export async function POST(request: Request) {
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
    await prisma.ideia.create({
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
      { success: false, error: "Erro ao salvar." },
      { status: 500 }
    );
  }
}