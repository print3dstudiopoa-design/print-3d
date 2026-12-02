import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    await prisma.$transaction([
      prisma.encomendaItem.deleteMany({
        where: { encomendaId: id },
      }),
      prisma.encomenda.delete({
        where: { id },
      }),
    ]);

    return Response.json({ success: true });
  } catch (error) {
    console.error(error);

    return Response.json(
      { success: false, error: "Erro ao excluir a encomenda." },
      { status: 500 }
    );
  }
}