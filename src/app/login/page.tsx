import Image from "next/image";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ voltar?: string }>;
}) {
  if (await usuarioAtual()) {
    redirect("/");
  }

  const { voltar } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
      <div className="w-full max-w-sm rounded-3xl border bg-white p-8">
        <div className="mb-6 text-center">
          <Image
            src="/branding/logo-print3d.png"
            alt="PRInt 3D"
            width={180}
            height={70}
            priority
            style={{ width: "180px", height: "auto", margin: "0 auto" }}
          />

          <p className="mt-2 text-xs uppercase tracking-widest text-orange-700">
            Sistema de Gestão
          </p>
        </div>

        <LoginForm voltar={voltar} />
      </div>
    </div>
  );
}