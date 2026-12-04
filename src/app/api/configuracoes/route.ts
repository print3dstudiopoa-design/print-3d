import { prisma } from "@/lib/prisma";
import { obterConfiguracao } from "@/lib/configuracao";
import {
  CONFIG_PADRAO,
  type ConfigCalculadora,
} from "@/lib/configuracao-padrao";

export async function GET() {
  const config = await obterConfiguracao();
  return Response.json(config);
}

export async function PUT(request: Request) {
  const body = await request.json();
  const dados = {} as ConfigCalculadora;

  for (const chave of Object.keys(CONFIG_PADRAO) as (keyof ConfigCalculadora)[]) {
    const valor = Number(body[chave]);

    if (!Number.isFinite(valor) || valor < 0) {
      return Response.json(
        { success: false, error: `Valor inválido em ${chave}.` },
        { status: 400 }
      );
    }

    dados[chave] = valor;
  }

  try {
    await prisma.configuracao.upsert({
      where: { id: "padrao" },
      update: dados,
      create: { id: "padrao", ...dados },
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