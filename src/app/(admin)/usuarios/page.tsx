import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { usuarioAdmin } from "@/lib/auth";
import { GestaoUsuarios } from "@/components/usuarios/gestao-usuarios";

export const dynamic = "force-dynamic";

export default async function UsuariosPage() {
  const admin = await usuarioAdmin();

  if (!admin) {
    redirect("/");
  }

  const usuarios = await prisma.usuario.findMany({
    orderBy: { nome: "asc" },
    select: { id: true, nome: true, email: true, papel: true, ativo: true },
  });

  return (
    <div className="mx-auto w-full px-8">
      <div className="mb-8">
        <h1 className="mt-2 text-5xl font-bold">Usuários</h1>

        <p className="mt-3 text-stone-500">
          Controle quem pode acessar o sistema.
        </p>
      </div>

      <GestaoUsuarios
        usuarios={usuarios.map((u) => ({ ...u, papel: u.papel as string }))}
        idAtual={admin.id}
      />
    </div>
  );
}