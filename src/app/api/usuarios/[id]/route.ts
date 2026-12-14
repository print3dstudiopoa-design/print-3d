import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { usuarioAdmin } from "@/lib/auth";

type Contexto = { params: Promise<{ id: string }> };

async function restaOutroAdmin(idIgnorado: string) {
  const total = await prisma.usuario.count({
    where: { papel: "ADMIN", ativo: true, id: { not: idIgnorado } },
  });

  return total > 0;
}

export async function PUT(request: Request, { params }: Contexto) {
  const admin = await usuarioAdmin();

  if (!admin) {
    return Response.json({ success: false, error: "Sem permissão." }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();

  const nome = String(body.nome ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const senha = String(body.senha ?? "");
  const papel = body.papel === "ADMIN" ? "ADMIN" : "USUARIO";
  const ativo = body.ativo !== false;

  if (!nome || !/^\S+@\S+\.\S+$/.test(email)) {
    return Response.json({ success: false, error: "Dados inválidos." }, { status: 400 });
  }

  if (senha && senha.length < 8) {
    return Response.json(
      { success: false, error: "A senha deve ter 8+ caracteres." },
      { status: 400 }
    );
  }

  const alvo = await prisma.usuario.findUnique({ where: { id } });

  if (!alvo) {
    return Response.json({ success: false, error: "Usuário não encontrado." }, { status: 404 });
  }

  // Evita ficar sem nenhum administrador ativo
  const perdeAdmin = alvo.papel === "ADMIN" && (papel !== "ADMIN" || !ativo);

  if (perdeAdmin && !(await restaOutroAdmin(id))) {
    return Response.json(
      { success: false, error: "É preciso manter ao menos um administrador ativo." },
      { status: 400 }
    );
  }

  try {
    await prisma.usuario.update({
      where: { id },
      data: {
        nome,
        email,
        papel,
        ativo,
        ...(senha
          ? {
              senhaHash: await bcrypt.hash(senha, 12),
              tentativasFalhas: 0,
              bloqueadoAte: null,
            }
          : {}),
      },
    });

    return Response.json({ success: true });
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === "P2002") {
      return Response.json(
        { success: false, error: "Já existe um usuário com este e-mail." },
        { status: 409 }
      );
    }

    console.error(error);
    return Response.json({ success: false, error: "Erro ao atualizar." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: Contexto) {
  const admin = await usuarioAdmin();

  if (!admin) {
    return Response.json({ success: false, error: "Sem permissão." }, { status: 403 });
  }

  const { id } = await params;

  if (id === admin.id) {
    return Response.json(
      { success: false, error: "Você não pode excluir o seu próprio usuário." },
      { status: 400 }
    );
  }

  try {
    await prisma.usuario.delete({ where: { id } });
    return Response.json({ success: true });
  } catch (error) {
    console.error(error);
    return Response.json({ success: false, error: "Erro ao excluir." }, { status: 500 });
  }
}