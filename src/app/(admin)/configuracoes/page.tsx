import { obterConfiguracao } from "@/lib/configuracao";
import { ConfiguracoesForm } from "@/components/configuracoes/configuracoes-form";

export const dynamic = "force-dynamic";

export default async function ConfiguracoesPage() {
  const config = await obterConfiguracao();

  return (
    <div className="mx-auto w-full px-8">
      <div className="mb-8">
        <h1 className="mt-2 text-5xl font-bold">Configurações</h1>

        <p className="mt-3 text-stone-500">
          Valores padrão usados na calculadora de preço de venda.
        </p>
      </div>

      <ConfiguracoesForm configInicial={config} />
    </div>
  );
}