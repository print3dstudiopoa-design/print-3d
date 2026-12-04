import { prisma } from "@/lib/prisma";
import { CONFIG_PADRAO, type ConfigCalculadora } from "./configuracao-padrao";

export async function obterConfiguracao(): Promise<ConfigCalculadora> {
  const c = await prisma.configuracao.findUnique({
    where: { id: "padrao" },
  });

  if (!c) return CONFIG_PADRAO;

  return {
    filamentoPorKg: c.filamentoPorKg,
    perdaPercentual: c.perdaPercentual,
    potenciaWatts: c.potenciaWatts,
    energiaKwh: c.energiaKwh,
  };
}