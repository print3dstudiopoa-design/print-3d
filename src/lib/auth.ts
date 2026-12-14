import { cache } from "react";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  COOKIE_SESSAO,
  DURACAO_SESSAO,
  criarToken,
  lerToken,
} from "./sessao-token";

export async function iniciarSessao(usuarioId: string) {
  const token = await criarToken(usuarioId);

  (await cookies()).set(COOKIE_SESSAO, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACAO_SESSAO,
  });
}

export async function encerrarSessao() {
  (await cookies()).delete(COOKIE_SESSAO);
}

// Usuário logado, conferido no banco (bloqueia quem foi desativado)
export const usuarioAtual = cache(async () => {
  const token = (await cookies()).get(COOKIE_SESSAO)?.value;
  const id = await lerToken(token);

  if (!id) return null;

  const usuario = await prisma.usuario.findUnique({
    where: { id },
    select: { id: true, nome: true, email: true, papel: true, ativo: true },
  });

  if (!usuario || !usuario.ativo) return null;

  return usuario;
});

export async function usuarioAdmin() {
  const usuario = await usuarioAtual();
  return usuario?.papel === "ADMIN" ? usuario : null;
}