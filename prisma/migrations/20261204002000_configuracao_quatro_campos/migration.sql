DROP TABLE IF EXISTS "public"."Configuracao";

-- CreateTable
CREATE TABLE "public"."Configuracao" (
    "id" TEXT NOT NULL,
    "filamentoPorKg" FLOAT NOT NULL DEFAULT 120,
    "perdaPercentual" FLOAT NOT NULL DEFAULT 10,
    "potenciaWatts" FLOAT NOT NULL DEFAULT 220,
    "energiaKwh" FLOAT NOT NULL DEFAULT 0.95,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Configuracao_pkey" PRIMARY KEY ("id")
);

