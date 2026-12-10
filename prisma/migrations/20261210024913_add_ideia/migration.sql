-- CreateEnum
CREATE TYPE "public"."TipoIdeia" AS ENUM ('PRODUTO', 'KIT', 'FEIRA', 'EVENTO', 'MELHORIA', 'OUTRO');

-- CreateEnum
CREATE TYPE "public"."SituacaoIdeia" AS ENUM ('IDEIA', 'PLANEJANDO', 'EM_ANDAMENTO', 'CONCLUIDA', 'ARQUIVADA');

-- AlterTable
ALTER TABLE "public"."Configuracao" ALTER COLUMN "id" SET DEFAULT 'padrao',
ALTER COLUMN "updatedAt" DROP DEFAULT;

-- CreateTable
CREATE TABLE "public"."Ideia" (
    "id" TEXT NOT NULL,
    "codigo" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "tipo" "public"."TipoIdeia" NOT NULL DEFAULT 'PRODUTO',
    "situacao" "public"."SituacaoIdeia" NOT NULL DEFAULT 'IDEIA',
    "descricao" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ideia_pkey" PRIMARY KEY ("id")
);
