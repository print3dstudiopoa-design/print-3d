import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const [nome, email, senha] = process.argv.slice(2);

  if (!nome || !email || !senha || senha.length < 8) {
    console.log('Uso: criar-admin.ts "Nome" email@exemplo.com "senha-com-8+"');
    process.exit(1);
  }

  const emailLimpo = email.trim().toLowerCase();
  const senhaHash = await bcrypt.hash(senha, 12);

  await prisma.usuario.upsert({
    where: { email: emailLimpo },
    update: { nome, senhaHash, papel: "ADMIN", ativo: true },
    create: { nome, email: emailLimpo, senhaHash, papel: "ADMIN" },
  });

  console.log(`Administrador criado/atualizado: ${emailLimpo}`);
}

main().finally(() => prisma.$disconnect());