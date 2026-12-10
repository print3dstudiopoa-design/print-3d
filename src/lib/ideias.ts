export const TIPOS_IDEIA = [
  { valor: "PRODUTO", nome: "Produto" },
  { valor: "KIT", nome: "Kit" },
  { valor: "FEIRA", nome: "Feira" },
  { valor: "EVENTO", nome: "Evento" },
  { valor: "MELHORIA", nome: "Melhoria" },
  { valor: "OUTRO", nome: "Outro" },
] as const;

export const SITUACOES_IDEIA = [
  { valor: "IDEIA", nome: "Ideia" },
  { valor: "PLANEJANDO", nome: "Planejando" },
  { valor: "EM_ANDAMENTO", nome: "Em andamento" },
  { valor: "CONCLUIDA", nome: "Concluída" },
  { valor: "ARQUIVADA", nome: "Arquivada" },
] as const;

export function nomeTipo(valor: string) {
  return TIPOS_IDEIA.find((t) => t.valor === valor)?.nome ?? valor;
}

export function nomeSituacao(valor: string) {
  return SITUACOES_IDEIA.find((s) => s.valor === valor)?.nome ?? valor;
}