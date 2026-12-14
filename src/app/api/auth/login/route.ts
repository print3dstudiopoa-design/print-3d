import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { iniciarSessao } from "@/lib/auth";

const MAX_TENTATIVAS = 5;
const BLOQUEIO_MINUTOS = 15;

// Hash falso: o tempo de resposta é o mesmo mesmo quando o e-mail não existe
const HASH_FALSO = bcrypt.hashSync("senha-falsa", 12);

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));

  const email = String(body.email ?? "").trim().toLowerCase();
  const senha = String(body.senha ?? "");

  if (!email || !senha) {
    return Response.json(
      { success: false, error: "Informe e-mail e senha." },
      { status: 400 }
    );
  }

  const usuario = await prisma.usuario.findUnique({ where: { email } });

  if (usuario?.bloqueadoAte && usuario.bloqueadoAte > new Date()) {
    return Response.json(
      {
        success: false,
        error: "Muitas tentativas. Tente novamente em alguns minutos.",
      },
      { status: 429 }
    );
  }

  const senhaOk = await bcrypt.compare(senha, usuario?.senhaHash ?? HASH_FALSO);

  if (!usuario || !usuario.ativo || !senhaOk) {
    if (usuario) {
      const falhas = usuario.tentativasFalhas + 1;
      const bloquear = falhas >= MAX_TENTATIVAS;

      await prisma.usuario.update({
        where: { id: usuario.id },
        data: {
          tentativasFalhas: bloquear ? 0 : falhas,
          bloqueadoAte: bloquear
            ? new Date(Date.now() + BLOQUEIO_MINUTOS * 60 * 1000)
            : null,
        },
      });
    }

    return Response.json(
      { success: false, error: "E-mail ou senha inválidos." },
      { status: 401 }
    );
  }

  await prisma.usuario.update({
    where: { id: usuario.id },
    data: { tentativasFalhas: 0, bloqueadoAte: null },
  });

  await iniciarSessao(usuario.id);

  return Response.json({ success: true });
}