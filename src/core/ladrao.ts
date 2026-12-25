// Ladrão (subclasse de Ladino) — marco de cada característica (CLAUDE.md §6.3.1/§12.1). Mesma ideia de
// `core/ladino.ts`: tudo é lido do nível de Ladino e da subclasse na hora, nada fica salvo no personagem. Um
// personagem já criado passa a ter a característica assim que ela for ligada na tela.
// Desenho e texto do livro em sdd/sdd-ladino.md.

import { caracteristicasSubclasse } from '../data/rulesets/dnd2024/caracteristicasSubclasse';
import { ID_CARACTERISTICA_SUBCLASSE } from '../data/rulesets/dnd2024/idsCaracteristicasSubclasse';

export const SUBCLASSE_LADRAO = 'Ladrão';

type SubclasseLadino = string | null | undefined;

function ladraoTem(nome: string, nivelLadino: number, subclasse: SubclasseLadino): boolean {
  if (subclasse !== SUBCLASSE_LADRAO) return false;
  return caracteristicasSubclasse.some((c) => c.subclasse === SUBCLASSE_LADRAO && c.nome === nome && c.nivel <= nivelLadino);
}

/** Deslocamento de Escalada; salto pela Destreza. [PH] [codeimplementation] — Entrega 10. */
export const temAndarilhoDeTelhadosLadrao = (nivel: number, subclasse: SubclasseLadino) =>
  ladraoTem(ID_CARACTERISTICA_SUBCLASSE.andarilhoDeTelhados, nivel, subclasse);

/** Prestidigitação, Usar Objeto ou item mágico como Ação Bônus. [PH] [codeimplementation] — Entrega 10. */
export const temMaoLeveLadrao = (nivel: number, subclasse: SubclasseLadino) =>
  ladraoTem(ID_CARACTERISTICA_SUBCLASSE.maoLeve, nivel, subclasse);

/** Efeito Ataque Escondido no Golpe Astuto. [PH] [codeimplementation] — Entrega 11. */
export const temFurtividadeSupremaLadrao = (nivel: number, subclasse: SubclasseLadino) =>
  ladraoTem(ID_CARACTERISTICA_SUBCLASSE.furtividadeSuprema, nivel, subclasse);

/** 4 itens sintonizados, cargas e pergaminhos. [PH] [codeimplementation] — Entrega 12. */
export const temUsarDispositivoMagicoLadrao = (nivel: number, subclasse: SubclasseLadino) =>
  ladraoTem(ID_CARACTERISTICA_SUBCLASSE.usarDispositivoMagico, nivel, subclasse);

/** 2 turnos na primeira rodada. [PH] [codeimplementation] — Entrega 11. */
export const temReflexosDeLadrao = (nivel: number, subclasse: SubclasseLadino) =>
  ladraoTem(ID_CARACTERISTICA_SUBCLASSE.reflexosDeLadrao, nivel, subclasse);
