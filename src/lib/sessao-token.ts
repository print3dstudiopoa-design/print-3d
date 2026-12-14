import { SignJWT, jwtVerify } from "jose";

export const COOKIE_SESSAO = "atelier_sessao";
export const DURACAO_SESSAO = 60 * 60 * 24 * 7; // 7 dias

function chave() {
  const segredo = process.env.SESSION_SECRET;

  if (!segredo || segredo.length < 32) {
    throw new Error("SESSION_SECRET ausente ou curto demais.");
  }

  return new TextEncoder().encode(segredo);
}

export async function criarToken(usuarioId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(usuarioId)
    .setIssuedAt()
    .setExpirationTime(`${DURACAO_SESSAO}s`)
    .sign(chave());
}

export async function lerToken(token?: string) {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, chave());
    return payload.sub ?? null;
  } catch {
    return null;
  }
}