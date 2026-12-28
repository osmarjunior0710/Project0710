// Listas de escolha de arma: quantas mãos cada uma usa e a separação por alcance. Lido das colunas "Propriedades" e
// "Categoria" da planilha. Arma de Arremesso continua em Corpo a corpo, como o livro classifica.

import type { Arma } from '../data/rulesets/dnd2024/armas';
import { identificarEquipamento } from './equipamento';

export type MaosDaArma = '1' | '2' | '1ou2';

export function maosDaArma(arma: Arma): MaosDaArma {
  const { duasMaos, dadoVersatil } = identificarEquipamento(arma.nome);
  if (duasMaos) return '2';
  return dadoVersatil ? '1ou2' : '1';
}

export interface GrupoDeArmas {
  id: 'corpoACorpo' | 'longaDistancia';
  titulo: string;
  armas: Arma[];
}

/** Grupo sem nenhuma arma não aparece. */
export function agruparArmasPorAlcance(armas: Arma[]): GrupoDeArmas[] {
  const longe = (a: Arma) => a.categoria.includes('à Distância');
  const grupos: GrupoDeArmas[] = [
    { id: 'corpoACorpo', titulo: '⚔️ Corpo a corpo', armas: armas.filter((a) => !longe(a)) },
    { id: 'longaDistancia', titulo: '🏹 Longa distância', armas: armas.filter(longe) },
  ];
  return grupos.filter((g) => g.armas.length > 0);
}
