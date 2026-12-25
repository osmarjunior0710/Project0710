// Nomes de subclasse confirmados na planilha mestra / Livro do Jogador
// (D&D 5e 2024) — só o nome, sem as características mecânicas ainda
// (essas ficam pra quando a subclasse for implementada de verdade, ver
// PENDENCIAS.md "Escolha de subclasse — versão placeholder"). Cada
// `id` bate com o arquivo `{id}-banner.webp` em `assets/icones-classes/`.

export interface Subclasse {
  id: string;
  classeId: string;
  nome: string;
  /** `true` = ainda não é regra oficial (ex: Necromante do Mago, PDF
   * homebrew do Osmar) — todo lugar que mostrar nome/característica
   * dessa subclasse precisa exibir o selo de homebrew (ver
   * `BadgeHomebrew.tsx`), nunca checar por nome. `false` = regra do
   * Livro do Jogador, sem selo. Ver DECISOES-CLASSES.md "B0". */
  homebrew: boolean;
}

export const subclasses: Subclasse[] = [
  // Ladino: só o Ladrão pode ser escolhido (`subclasseImplementada` checa `caracteristicasSubclasse.ts`).
  { id: 'ladino-adaga-espiritual', classeId: 'ladino', nome: 'Adaga Espiritual', homebrew: false },
  { id: 'ladino-assassino', classeId: 'ladino', nome: 'Assassino', homebrew: false },
  { id: 'ladino-ladrao', classeId: 'ladino', nome: 'Ladrão', homebrew: false },
  { id: 'ladino-trapaceiro-arcano', classeId: 'ladino', nome: 'Trapaceiro Arcano', homebrew: false },
  { id: 'barbaro-trilha-da-arvore-do-mundo', classeId: 'barbaro', nome: 'Trilha da Árvore do Mundo', homebrew: false },
  { id: 'barbaro-trilha-do-berserker', classeId: 'barbaro', nome: 'Trilha do Berserker', homebrew: false },
  { id: 'barbaro-trilha-do-coracao-selvagem', classeId: 'barbaro', nome: 'Trilha do Coração Selvagem', homebrew: false },
  { id: 'barbaro-trilha-do-fanatico', classeId: 'barbaro', nome: 'Trilha do Fanático', homebrew: false },
  { id: 'bardo-colegio-da-bravura', classeId: 'bardo', nome: 'Colégio da Bravura', homebrew: false },
  { id: 'bardo-colegio-da-danca', classeId: 'bardo', nome: 'Colégio da Dança', homebrew: false },
  { id: 'bardo-colegio-do-conhecimento', classeId: 'bardo', nome: 'Colégio do Conhecimento', homebrew: false },
  { id: 'bardo-colegio-do-glamour', classeId: 'bardo', nome: 'Colégio do Glamour', homebrew: false },
  { id: 'bruxo-patrono-arquifada', classeId: 'bruxo', nome: 'Patrono Arquifada', homebrew: false },
  { id: 'bruxo-patrono-celestial', classeId: 'bruxo', nome: 'Patrono Celestial', homebrew: false },
  { id: 'bruxo-patrono-grande-antigo', classeId: 'bruxo', nome: 'Patrono O Grande Antigo', homebrew: false },
  { id: 'bruxo-patrono-infero', classeId: 'bruxo', nome: 'Patrono Ínfero', homebrew: false },
  { id: 'mago-abjurador', classeId: 'mago', nome: 'Abjurador', homebrew: false },
  { id: 'mago-adivinhador', classeId: 'mago', nome: 'Adivinhador', homebrew: false },
  { id: 'mago-evocador', classeId: 'mago', nome: 'Evocador', homebrew: false },
  { id: 'mago-ilusionista', classeId: 'mago', nome: 'Ilusionista', homebrew: false },
  { id: 'mago-necromante', classeId: 'mago', nome: 'Necromante', homebrew: true },
  { id: 'paladino-juramento-da-devocao', classeId: 'paladino', nome: 'Juramento da Devoção', homebrew: false },
  { id: 'paladino-juramento-da-gloria', classeId: 'paladino', nome: 'Juramento da Glória', homebrew: false },
  { id: 'paladino-juramento-de-vinganca', classeId: 'paladino', nome: 'Juramento de Vingança', homebrew: false },
  { id: 'paladino-juramento-dos-ancioes', classeId: 'paladino', nome: 'Juramento dos Anciões', homebrew: false },
  // Só Combatente dos Elementos está implementada (ver PENDENCIAS.md "Monge")
  // — `subclasseImplementada` checa `caracteristicasSubclasse.ts`, então as outras 3
  // aparecem mas ainda não são oferecidas de verdade. As 4 já têm banner próprio.
  { id: 'monge-combatente-da-mao-espalmada', classeId: 'monge', nome: 'Combatente da Mão Espalmada', homebrew: false },
  { id: 'monge-combatente-da-misericordia', classeId: 'monge', nome: 'Combatente da Misericórdia', homebrew: false },
  { id: 'monge-combatente-das-sombras', classeId: 'monge', nome: 'Combatente das Sombras', homebrew: false },
  { id: 'monge-combatente-dos-elementos', classeId: 'monge', nome: 'Combatente dos Elementos', homebrew: false },
  // Psiônico é homebrew (Unearthed Arcana 2025, ver CLAUDE.md seção 9) — as 4
  // subclasses herdam o selo. Só Psicinético está implementada (mesmo padrão
  // do Monge acima) — as outras 3 aparecem mas ainda não são oferecidas de
  // verdade (`subclasseImplementada` checa `caracteristicasSubclasse.ts`).
  { id: 'psionico-metamorfo', classeId: 'psionico', nome: 'Metamorfo', homebrew: true },
  { id: 'psionico-dobrador-psiquico', classeId: 'psionico', nome: 'Dobrador Psíquico', homebrew: true },
  { id: 'psionico-psicinetico', classeId: 'psionico', nome: 'Psicinético', homebrew: true },
  { id: 'psionico-telepata', classeId: 'psionico', nome: 'Telepata', homebrew: true },
];
