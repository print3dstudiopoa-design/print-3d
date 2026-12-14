"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Eye, EyeOff } from "lucide-react";

const CHAVE = "vendas:ocultar-valores";

const Contexto = createContext({
  ocultos: false,
  alternar: () => {},
});

export function ValoresOcultosProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [ocultos, setOcultos] = useState(false);

  // Lê a preferência salva depois da montagem (evita erro de hidratação)
  useEffect(() => {
    try {
      if (localStorage.getItem(CHAVE) === "1") {
        setOcultos(true);
      }
    } catch {
      // sem acesso ao storage: segue com os valores visíveis
    }
  }, []);

  function alternar() {
    const novo = !ocultos;
    setOcultos(novo);

    try {
      localStorage.setItem(CHAVE, novo ? "1" : "0");
    } catch {
      // ignora
    }
  }

  return (
    <Contexto.Provider value={{ ocultos, alternar }}>
      {children}
    </Contexto.Provider>
  );
}

export function useValoresOcultos() {
  return useContext(Contexto);
}

export function BotaoOcultarValores() {
  const { ocultos, alternar } = useValoresOcultos();

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={ocultos ? "Mostrar valores" : "Ocultar valores"}
      title={ocultos ? "Mostrar valores" : "Ocultar valores"}
      className="rounded-xl border p-3 text-stone-500 hover:text-orange-700"
    >
      {ocultos ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );
}

export function Valor({
  children,
  mascara = "R$ ••••••",
}: {
  children: ReactNode;
  mascara?: string;
}) {
  const { ocultos } = useValoresOcultos();

  return <>{ocultos ? mascara : children}</>;
}