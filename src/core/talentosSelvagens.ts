// Talentos Selvagens (Psiônico UA 2025, não oficial, E7 — ver
// sdd/sdd-talentos-selvagens.md). O truque+magia(s) grátis de cada um
// (seção 1.1 do SDD) já funciona de verdade, reaproveitando
// `core/magiaTalentoGeral.ts` direto (efeitoMecanico: 'magia-geral-
// concedida') — este arquivo só cobre os 10 BENEFÍCIOS ÚNICOS (seção
// 3 do SDD), cada um com função própria (CLAUDE.md §6.3.1) — grupos
// com a MESMA mecânica reaproveitam 1 função parametrizada (seção 6
// do SDD: "Grupos A/B/C agrupam o que antes seriam 7 entregas em 3"),
// nunca 1 função por talento repetida. Grupo A (Entrega 2), Grupo B
// (Entrega 3), Grupo C (Entrega 4), Biocinese (Entrega 5, Grupo D) e
// Sussurrador Mental (Entrega 6, Grupo D) já são `[codeimplementation]`;
// Psicinético (Talento) ainda é `[PH]` (bloqueado por PENDENCIAS.md).

/** IDs do Grupo A (Atmocinese/Criocinese/Pirocinese) — mesma mecânica,
 * só o tipo de dano muda; mapeado pra quando a mecânica real existir. */
const TIPO_DANO_POR_TALENTO_GRUPO_A: Record<string, string> = {
  atmocinese: 'Elétrico',
  criocinese: 'Gélido',
  pirocinese: 'Ígneo',
};

/** Grupo A (Atmocinese/Criocinese/Pirocinese) — "1x/turno, ao
 * conjurar magia ou acertar ataque com dano Contundente/Cortante/
 * Perfurante/Psíquico, pode mudar o tipo pra X" — devolve o tipo de
 * dano do talento ATIVO deste grupo, ou `null` se não tiver nenhum.
 * [codeimplementation] (Entrega 2, completo) — lado de ATAQUE plugado
 * no sistema "Efeitos ao Acertar" (`CombatTab.efeitosAoAcertar`/
 * `executarEfeitoAoAcertar`), mesma opção genérica "🎯 Tipo de dano
 * diferente do normal" já usada por Golpes Potencializados (Monge) e
 * Arma Sagrada (Paladino); lado de MAGIA plugado nos 3 lugares que
 * conjuram magia (`useUsarMagiaPainel.tsx` — Ação/Ação Bônus;
 * `ReacaoPanelContent.tsx` — Reação, com conceito de turno igual ao
 * ataque; `MagiasTab.tsx` — sem conceito de turno, mesmo tratamento
 * já dado a Mente Aguçada ali) via `elegivelTrocaTipoDeDanoTalentoSelvagem`
 * abaixo, lendo `Magia.danoBaseTipo` direto do catálogo. Em todos os
 * casos a escolha acontece DEPOIS do acerto/ao conjurar, nunca antes
 * de atacar/conjurar (mesmo padrão de Ataques Elementais,
 * `core/ataquesElementais.ts`), e é só narrativa (o app não calcula
 * resistência de alvo). */
export function tipoDanoTrocaTalentoSelvagem(talentosAtuais: string[] | undefined): string | null {
  if (!talentosAtuais) return null;
  for (const id of talentosAtuais) {
    const tipo = TIPO_DANO_POR_TALENTO_GRUPO_A[id];
    if (tipo) return tipo;
  }
  return null;
}

/** Os 4 tipos que o Grupo A pode trocar (regra do livro). */
export const TIPOS_DANO_TROCAVEIS_TALENTO_SELVAGEM = ['Contundente', 'Cortante', 'Perfurante', 'Psíquico'];

/** `true` quando vale oferecer a troca pra uma magia específica —
 * mesma checagem usada no lado de ataque (`CombatTab.efeitosAoAcertar`),
 * só que a partir de `Magia.danoBaseTipo` em vez de `AtaqueInfo.danoTipo`
 * (lado de magia, ver `useUsarMagiaPainel.tsx`/`MagiasTab.tsx`/
 * `ReacaoPanelContent.tsx`). */
export function elegivelTrocaTipoDeDanoTalentoSelvagem(
  danoBaseTipo: string | null | undefined,
  tipoNovo: string | null,
  usadoNoTurno: boolean,
): boolean {
  return !!tipoNovo && !usadoNoTurno && !!danoBaseTipo && TIPOS_DANO_TROCAVEIS_TALENTO_SELVAGEM.includes(danoBaseTipo);
}

/** IDs do Grupo B (Clarividência/Empata) → a Ação que ganha Vantagem.
 * "Buscar" na planilha é a mesma ação de D&D que o app já lista como
 * "Procurar" (`data/exampleCombat.ts` `acoesBase`) — só tradução
 * diferente, por isso o valor aqui é 'Procurar', não 'Buscar'. */
const ACAO_VANTAGEM_POR_TALENTO_GRUPO_B: Record<string, string> = {
  clarividencia: 'Procurar',
  empata: 'Influenciar',
};

/** Grupo B (Clarividência/Empata) — "ao usar a Ação X, pode conceder
 * Vantagem a si mesmo num teste feito como parte dela" (usos = Bônus
 * de Proficiência/Descanso Longo) — devolve a Ação do talento ATIVO
 * deste grupo, ou `null`. [codeimplementation] (Entrega 3) — plugado
 * em `AcaoPanelContent.tsx`: tocar no card da ação certa (com usos
 * sobrando) abre a escolha "Normal" vs. "Com Vantagem" via
 * `EscolherEfeitoModal`, mesmo padrão do Grupo A. Contador de usos
 * (`usosMaximo = Bônus de Proficiência`, reseta no Descanso Longo)
 * vive em `FichaShell.tsx`, mesmo padrão de Ancestralidade Gigante. */
export function acaoVantagemTalentoSelvagem(talentosAtuais: string[] | undefined): string | null {
  if (!talentosAtuais) return null;
  for (const id of talentosAtuais) {
    const acao = ACAO_VANTAGEM_POR_TALENTO_GRUPO_B[id];
    if (acao) return acao;
  }
  return null;
}

/** IDs do Grupo C (Modelador de Carne/Trapaceiro Psiônico) → nome do
 * talento (pro botão de escolha, pedido do Osmar — sem isso o
 * jogador não sabe POR QUE a opção de bônus apareceu) + atributo +
 * perícias do teste bonificado. */
const TESTE_BONIFICADO_POR_TALENTO_GRUPO_C: Record<string, { nome: string; atributo: string; pericias: string[] }> = {
  'modelador-de-carne': { nome: 'Modelador de Carne', atributo: 'Destreza', pericias: ['Acrobacia', 'Prestidigitação'] },
  'trapaceiro-psionico': { nome: 'Trapaceiro Psiônico', atributo: 'Carisma', pericias: ['Enganação', 'Persuasão'] },
};

/** Grupo C (Modelador de Carne/Trapaceiro Psiônico) — "num teste de X
 * (perícia A ou B), soma mod. Inteligência (mín. +1)" (usos = Bônus
 * de Proficiência/Descanso Longo) — devolve nome/atributo/perícias do
 * talento ATIVO deste grupo, ou `null`. [codeimplementation]
 * (Entrega 4) — plugado em `AtributosTab.tsx` (todas as perícias) e
 * `AcaoPanelContent.tsx` (card "Influenciar", que também rola
 * Enganação/Persuasão — ver CLAUDE.md §6.6, mesma regra de "conferir
 * os 2 lugares" aplicada aqui a perícia em vez de magia). Mesmo
 * padrão de escolha "Normal vs. Com bônus" do Grupo B, via
 * `bonusTesteTalentoSelvagem` abaixo pro valor numérico. */
export function testeBonificadoTalentoSelvagem(
  talentosAtuais: string[] | undefined,
): { nome: string; atributo: string; pericias: string[] } | null {
  if (!talentosAtuais) return null;
  for (const id of talentosAtuais) {
    const teste = TESTE_BONIFICADO_POR_TALENTO_GRUPO_C[id];
    if (teste) return teste;
  }
  return null;
}

/** Valor do bônus do Grupo C — "+mod. Inteligência (mínimo +1)",
 * mesmo padrão de `Math.max(1, modInt)` já usado em outras contas do
 * app (ex.: `core/necromante.ts`, dano da Colheita Macabra). */
export function bonusTesteTalentoSelvagem(modInt: number): number {
  return Math.max(1, modInt);
}

/** Biocinese — "quando magia sua cura PV, pode rolar 1d4 extra e
 * somar à cura" (usos = Bônus de Proficiência/Descanso Longo).
 * [codeimplementation] (Entrega 5) — plugado no `RollContext.tsx`/
 * `RollOverlay.tsx` via `BiocineseProvider` (mesmo padrão de Transe
 * Destrutivo, mas GASTA 1 uso de verdade), card "💉 Biocinese" no
 * popup de qualquer rolagem de CURA (`resultado.rollCura`) nos 3
 * lugares que conjuram magia. Dado sempre 1d4 fixo, sem upcast
 * (confirmado no PDF, UA 2025 p.21). */
export function temBiocinese(talentosAtuais: string[] | undefined): boolean {
  return !!talentosAtuais?.includes('biocinese');
}

/** Sussurrador Mental — "Ação: conexão telepática com 1 criatura
 * vista a 36m, por 1h" (1x/Descanso Curto ou Longo). Mecânica
 * diferente de `core/conexaoTelepatica.ts` (Psiônico base) — ver SDD
 * seção 3, Grupo D. [codeimplementation] (Entrega 6) — efeito só
 * narrativo (o app não modela conversa telepática/NPCs), vira card de
 * uso único com feedback (mesmo padrão de Sentido Divino/Falar com
 * Animais), nos 2 lugares de sempre: painel de Ação do Combate
 * (consome a Ação do turno) e aba Magias, grupo "Outras" (sem turno).
 * Contador é `boolean` (1 uso só), reseta no Descanso Curto E no
 * Longo — diferente dos Grupos A/B/C, que só recuperam no Longo. */
export function temSussurradorMental(talentosAtuais: string[] | undefined): boolean {
  return !!talentosAtuais?.includes('sussurrador-mental');
}

/** Psicinético (Talento) — "Ação Correr: +3m de Deslocamento até o
 * fim do turno" (usos = Bônus de Proficiência/Descanso Longo).
 * BLOQUEADO estruturalmente (PENDENCIAS.md: a ação Correr não é
 * rastreada como estado) — fica `[PH]` até essa pendência resolver.
 * [placeholder-codeimplementation]. */
export function temPsicineticoTalento(talentosAtuais: string[] | undefined): boolean {
  return !!talentosAtuais?.includes('psicinetico-talento');
}
