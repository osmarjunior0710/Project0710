// Tema visual do app (grafite escuro / claro) — preferência salva por
// APARELHO, não por personagem (mesmo espírito de `houseRules.ts` e
// `preferenciasPillsMagia.ts`). Aplicado via atributo
// `data-tema` em `document.documentElement` (ver `src/index.css`,
// `:root[data-tema='claro']`) — CSS puro, nenhum componente precisa
// saber qual tema está ativo.

export type TemaApp = 'escuro' | 'claro';

const CHAVE = 'dnd-companion:tema-app';

export const TEMA_APP_PADRAO: TemaApp = 'escuro';

export function carregarTemaApp(): TemaApp {
  try {
    return localStorage.getItem(CHAVE) === 'claro' ? 'claro' : TEMA_APP_PADRAO;
  } catch {
    return TEMA_APP_PADRAO;
  }
}

export function salvarTemaApp(tema: TemaApp): void {
  try {
    localStorage.setItem(CHAVE, tema);
  } catch {
    // ignora — preferência de UI, sem fallback necessário
  }
}

export function aplicarTemaApp(tema: TemaApp): void {
  document.documentElement.dataset.tema = tema;
}
