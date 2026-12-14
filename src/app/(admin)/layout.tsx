import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const usuario = await usuarioAtual();

  if (!usuario) {
    redirect("/login");
  }
  return (
    <div className="flex h-screen">
      <AppSidebar nome={usuario.nome} papel={usuario.papel} />

      <div className="flex flex-1 flex-col">
        <AppHeader />

        <main className="flex-1 overflow-auto bg-[#f6f3ee] p-6">
          {children}
        </main>
      </div>
    </div>
  );
}