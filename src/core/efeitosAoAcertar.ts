// Efeitos "ao acertar" em fila (foco aberto em 2026-10, pedido do Osmar — ver EmDev.md e
// Feedback.md "Acerto com várias habilidades de 'ao acertar'"). Fluxo: d20 acertou → lista com
// checkbox → rola o dano (efeito da fase 'dano' entra na rolagem) → fila dos efeitos da fase
// 'depois' (1 marcado abre direto; 2+ pergunta qual primeiro até sobrar 1).
// [codeimplementation]

export type FaseEfeitoAoAcertar = 'dano' | 'depois';

export interface EfeitoAoAcertar {
  /** ID estável (nunca o nome de exibição). */
  id: string;
  nome: string;
  /** Tag de origem mostrada na lista: "Monge", "Talento", "Espécie"... */
  origem: string;
  descricao: string;
  /** 'dano' = muda a rolagem de dano (ex.: dado extra); 'depois' = popup/ação depois do dano (fila). */
  fase: FaseEfeitoAoAcertar;
  /** Pontos de Foco gastos na EXECUÇÃO do efeito (não ao marcar). */
  custoFoco?: number;
  /** Classe dona, pra tag sair na cor dela (`corRecursoClasse.ts`). */
  classe?: string;
  /** Preenchido = aparece apagado, com este motivo no lugar da descrição. */
  bloqueio?: string;
  /** Já vem marcado ao abrir a lista (o jogador pode desmarcar). */
  marcadoDeInicio?: boolean;
  /** Dados que este efeito põe na rolagem; os efeitos ligados a ele (`dependeDe`) pagam com esses dados. */
  dados?: { quantidade: number; lados: number; limiteDependentes: number };
  /** ID do efeito que precisa estar marcado pra este aparecer (ex.: Golpe Astuto → Ataque Furtivo). */
  dependeDe?: string;
  /** Quantos dados do efeito principal este gasta. */
  custoDados?: number;
}

const dependentesMarcados = (idPrincipal: string, efeitos: readonly EfeitoAoAcertar[], marcados: ReadonlySet<string>) =>
  efeitos.filter((e) => e.dependeDe === idPrincipal && marcados.has(e.id));

/** Dados do efeito principal que ainda vão ser rolados, depois de pagar os efeitos ligados a ele. */
export function dadosRestantes(
  principal: EfeitoAoAcertar,
  efeitos: readonly EfeitoAoAcertar[],
  marcados: ReadonlySet<string>,
): number {
  const gasto = dependentesMarcados(principal.id, efeitos, marcados).reduce((s, e) => s + (e.custoDados ?? 0), 0);
  return (principal.dados?.quantidade ?? 0) - gasto;
}

/** Dado extra que entra na rolagem de dano; `rotulo` aparece no título do popup. */
export interface DadoExtraDano<L extends number = number> {
  quantidade: number;
  lados: L;
  rotulo: string;
}

/** " + Ataque Furtivo + Ápice" pro título do popup de dano (vazio sem extras). */
export function rotuloDosExtras(extras: readonly DadoExtraDano[]): string {
  return extras.map((e) => ` + ${e.rotulo}`).join('');
}

/** IDs que a lista já abre marcados. */
export function marcadosDeInicio(efeitos: readonly EfeitoAoAcertar[]): Set<string> {
  return new Set(efeitos.filter((e) => e.marcadoDeInicio && !e.bloqueio).map((e) => e.id));
}

/** Soma do Foco que os efeitos marcados vão gastar. */
export function focoDosMarcados(efeitos: readonly EfeitoAoAcertar[], marcados: ReadonlySet<string>): number {
  return efeitos.reduce((soma, e) => (marcados.has(e.id) ? soma + (e.custoFoco ?? 0) : soma), 0);
}

/** Por que o efeito não pode ser marcado agora (`null` = pode, ou já está marcado). */
export function motivoBloqueio(
  efeito: EfeitoAoAcertar,
  efeitos: readonly EfeitoAoAcertar[],
  marcados: ReadonlySet<string>,
  focoRestante: number,
): string | null {
  if (efeito.bloqueio) return efeito.bloqueio;
  if (marcados.has(efeito.id)) return null;
  if (efeito.dependeDe) {
    const principal = efeitos.find((e) => e.id === efeito.dependeDe);
    if (!principal?.dados || !marcados.has(principal.id)) return 'Depende de outro efeito que não está marcado.';
    const { lados, limiteDependentes: limite } = principal.dados;
    if (dependentesMarcados(principal.id, efeitos, marcados).length >= limite) {
      return `Só dá pra usar ${limite} ${limite === 1 ? 'efeito' : 'efeitos'} por vez. Desmarque um pra trocar.`;
    }
    const sobram = dadosRestantes(principal, efeitos, marcados);
    if ((efeito.custoDados ?? 0) > sobram) return `Custa ${efeito.custoDados}d${lados} e só sobram ${sobram}d${lados}.`;
  }
  const proximo = new Set(marcados);
  proximo.add(efeito.id);
  return focoDosMarcados(efeitos, proximo) <= focoRestante ? null : 'Foco insuficiente.';
}

/** `true` se o efeito já está marcado (sempre pode desmarcar) ou se ainda dá pra marcar. */
export function podeMarcarEfeito(...args: Parameters<typeof motivoBloqueio>): boolean {
  return motivoBloqueio(...args) === null;
}

/** Marca ou desmarca; desmarcar o principal desmarca junto os efeitos ligados a ele. */
export function alternarEfeito(...args: Parameters<typeof motivoBloqueio>): ReadonlySet<string> {
  const [efeito, efeitos, marcados] = args;
  if (!podeMarcarEfeito(...args)) return marcados;
  const novo = new Set(marcados);
  if (!novo.delete(efeito.id)) {
    novo.add(efeito.id);
    return novo;
  }
  for (const e of efeitos) if (e.dependeDe === efeito.id) novo.delete(e.id);
  return novo;
}

/** Efeitos marcados de uma fase, na ordem da lista. */
export function marcadosDaFase(
  efeitos: readonly EfeitoAoAcertar[],
  marcados: ReadonlySet<string>,
  fase: FaseEfeitoAoAcertar,
): EfeitoAoAcertar[] {
  return efeitos.filter((e) => e.fase === fase && marcados.has(e.id));
}

export type PassoDaFila =
  | { tipo: 'fim' }
  | { tipo: 'automatico'; efeito: EfeitoAoAcertar }
  | { tipo: 'escolher'; opcoes: EfeitoAoAcertar[] };

/** Próximo passo da fila: vazia = fim; 1 restante = abre sozinho; 2+ = jogador escolhe o primeiro. */
export function proximoPassoDaFila(fila: readonly EfeitoAoAcertar[]): PassoDaFila {
  if (fila.length === 0) return { tipo: 'fim' };
  if (fila.length === 1) return { tipo: 'automatico', efeito: fila[0] };
  return { tipo: 'escolher', opcoes: [...fila] };
}

export function removerDaFila(fila: readonly EfeitoAoAcertar[], id: string): EfeitoAoAcertar[] {
  return fila.filter((e) => e.id !== id);
}
