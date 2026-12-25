// Ladino — marco de cada característica da classe base (CLAUDE.md §6.3.1/§12.1). O nível é sempre o de LADINO,
// nunca o total. As marcadas [PH] já respondem "tem ou não tem", mas ainda não estão ligadas em nenhuma tela.
// Desenho e texto do livro em sdd/sdd-ladino.md.

import { classeLadino } from '../data/rulesets/dnd2024/classeLadino';
import { ID_CARACTERISTICA_CLASSE } from '../data/rulesets/dnd2024/idsCaracteristicasClasse';
import type { EfeitoAoAcertar } from './efeitosAoAcertar';
import { valorRecursoClasse } from './recursosClasse';

function ladinoTem(nome: string, nivelLadino: number): boolean {
  return classeLadino.progressao.some((p) => p.nivel <= nivelLadino && p.caracteristicas.includes(nome));
}

/** Nº de d6 do Ataque Furtivo (0 = não é Ladino). [codeimplementation] */
export function dadosAtaqueFurtivoLadino(nivelLadino: number): number {
  return valorRecursoClasse(classeLadino, 'Ataque Furtivo', nivelLadino);
}

export const ID_ATAQUE_FURTIVO = 'ataque-furtivo';

/** Linha do Ataque Furtivo na lista "ao acertar" (`null` = não aparece). O app sabe se a jogada teve Vantagem ou
 * Desvantagem, mas não onde estão os aliados: na jogada normal a linha pergunta isso ao jogador.
 * [codeimplementation] */
export function efeitoAtaqueFurtivoLadino(p: {
  nivelLadino: number;
  acuidadeOuDistancia: boolean;
  vantagem: 'vantagem' | 'desvantagem' | null;
  jaUsadoNoTurno: boolean;
}): EfeitoAoAcertar | null {
  const dados = dadosAtaqueFurtivoLadino(p.nivelLadino);
  if (dados === 0 || !p.acuidadeOuDistancia) return null;
  const comVantagem = p.vantagem === 'vantagem';
  return {
    id: ID_ATAQUE_FURTIVO,
    nome: `🗡 Ataque Furtivo (+${dados}d6)`,
    origem: 'Ladino',
    classe: 'Ladino',
    descricao: comVantagem
      ? 'Você rolou com Vantagem, então pode usar. Uma vez por turno.'
      : 'Marque só se um aliado seu, que possa agir, estiver a até 1,5 m do alvo. Uma vez por turno.',
    fase: 'dano',
    bloqueio: p.jaUsadoNoTurno
      ? 'Já usado neste turno.'
      : p.vantagem === 'desvantagem'
        ? 'Não dá pra usar: você rolou com Desvantagem.'
        : undefined,
    marcadoDeInicio: comVantagem,
  };
}

/** Correr, Desengajar ou Esconder como Ação Bônus. [PH] [codeimplementation] — Entrega 5. */
export const temAcaoArdilosaLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.acaoArdilosa, nivel);

/** Vantagem no próximo ataque do turno, Deslocamento 0. [PH] [codeimplementation] — Entrega 5. */
export const temMiraFirmeLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.miraFirme, nivel);

/** Quantos efeitos de Golpe Astuto cabem num Ataque Furtivo (0, 1 ou 2). [PH] [codeimplementation] — Entrega 6. */
export function limiteEfeitosGolpeAstutoLadino(nivel: number): number {
  if (ladinoTem(ID_CARACTERISTICA_CLASSE.golpeAstutoAprimorado, nivel)) return 2;
  return ladinoTem(ID_CARACTERISTICA_CLASSE.golpeAstuto, nivel) ? 1 : 0;
}

/** Aturdir, Nocaute e Obscurecer. [PH] [codeimplementation] — Entrega 6. */
export const temGolpesSujosLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.golpesSujos, nivel);

/** Reação: metade do dano de um ataque. [PH] [codeimplementation] — Entrega 7. */
export const temEsquivaSobrenaturalLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.esquivaSobrenatural, nivel);

/** [PH] [codeimplementation] — Entrega 7 (soma com a do Monge em `core/evasao.ts`). */
export const temEvasaoLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.evasao, nivel);

/** d20 de 9 ou menos conta como 10 com proficiência. [PH] [codeimplementation] — Entrega 8. */
export const temTalentoConfiavelLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.talentoConfiavel, nivel);

/** Proficiência em salvaguarda de Sabedoria e Carisma. [PH] [codeimplementation] — Entrega 8. */
export const temMenteEscorregadiaLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.menteEscorregadia, nivel);

/** Nenhum ataque tem Vantagem contra o personagem. [PH] [codeimplementation] — Entrega 8. */
export const temElusivoLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.elusivo, nivel);

/** Falha num Teste de D20 vira 20, 1 uso por descanso. [PH] [codeimplementation] — Entrega 9. */
export const temGolpeDeSorteLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.golpeDeSorte, nivel);
