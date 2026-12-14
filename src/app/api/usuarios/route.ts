import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { usuarioAdmin } from "@/lib/auth";

export async function POST(request: Request) {
  if (!(await usuarioAdmin())) {
    return Response.json({ success: false, error: "Sem permissão." }, { status: 403 });
  }

  const body = await request.json();

  const nome = String(body.nome ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const senha = String(body.senha ?? "");
  const papel = body.papel === "ADMIN" ? "ADMIN" : "USUARIO";

  if (!nome || !/^\S+@\S+\.\S+$/.test(email) || senha.length < 8) {
    return Response.json(
      { success: false, error: "Informe nome, e-mail válido e senha com 8+ caracteres." },
      { status: 400 }
    );
  }

  try {
    await prisma.usuario.create({
      data: {
        nome,
        email,
        papel,
        ativo: body.ativo !== false,
        senhaHash: await bcrypt.hash(senha, 12),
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
    return Response.json({ success: false, error: "Erro ao salvar." }, { status: 500 });
  }
}