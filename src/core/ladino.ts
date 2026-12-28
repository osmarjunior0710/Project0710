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
    dados: { quantidade: dados, lados: 6, limiteDependentes: limiteEfeitosGolpeAstutoLadino(p.nivelLadino) },
  };
}

/** Correr, Desengajar ou Esconder como Ação Bônus. [codeimplementation] */
export const temAcaoArdilosaLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.acaoArdilosa, nivel);

/** Vantagem no próximo ataque do turno, Deslocamento 0. [codeimplementation] */
export const temMiraFirmeLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.miraFirme, nivel);

/** Mira Firme no turno atual: `pronta` = o próximo ataque ainda vai ter Vantagem; `gasta` = já teve, mas o
 * Deslocamento segue 0 até o Fim do Turno. `null` = não usou neste turno. */
export type EstadoMiraFirme = 'pronta' | 'gasta' | null;

/** Resolve a Mira Firme numa jogada de ataque: diz se ela dá Vantagem e como fica depois. */
export function usarMiraFirmeNoAtaque(estado: EstadoMiraFirme): { daVantagem: boolean; depois: EstadoMiraFirme } {
  return estado === 'pronta' ? { daVantagem: true, depois: 'gasta' } : { daVantagem: false, depois: estado };
}

/** Quantos efeitos de Golpe Astuto cabem num Ataque Furtivo (0, 1 ou 2) — ver `core/golpeAstuto.ts`. [codeimplementation] */
export function limiteEfeitosGolpeAstutoLadino(nivel: number): number {
  if (ladinoTem(ID_CARACTERISTICA_CLASSE.golpeAstutoAprimorado, nivel)) return 2;
  return ladinoTem(ID_CARACTERISTICA_CLASSE.golpeAstuto, nivel) ? 1 : 0;
}

/** Aturdir, Nocaute e Obscurecer — ver `core/golpeAstuto.ts`. [codeimplementation] */
export const temGolpesSujosLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.golpesSujos, nivel);

/** Reação: metade do dano de um ataque. [codeimplementation] */
export const temEsquivaSobrenaturalLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.esquivaSobrenatural, nivel);

/** Dano que sobra depois da Esquiva Sobrenatural (metade, arredondada para baixo). Valor inválido = 0. */
export function danoComEsquivaSobrenatural(dano: number): number {
  return dano > 0 ? Math.floor(dano / 2) : 0;
}

/** Aviso na Salvaguarda de Destreza, junto com a do Monge em `core/evasao.ts`. [codeimplementation] */
export const temEvasaoLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.evasao, nivel);

/** d20 de 9 ou menos conta como 10 com proficiência. [codeimplementation] */
export const temTalentoConfiavelLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.talentoConfiavel, nivel);

/** Proficiência em salvaguarda de Sabedoria e Carisma. [codeimplementation] */
export const temMenteEscorregadiaLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.menteEscorregadia, nivel);

/** Aviso na ficha: o app não rola o ataque dos inimigos. */
export const TEXTO_ELUSIVO = 'Elusivo: ataques contra você nunca têm Vantagem, a menos que você esteja Incapacitado.';

/** Nenhum ataque tem Vantagem contra o personagem. [codeimplementation] */
export const temElusivoLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.elusivo, nivel);

/** Falha num Teste de D20 vira 20, 1 uso por descanso. [PH] [codeimplementation] — Entrega 9. */
export const temGolpeDeSorteLadino = (nivel: number) => ladinoTem(ID_CARACTERISTICA_CLASSE.golpeDeSorte, nivel);
