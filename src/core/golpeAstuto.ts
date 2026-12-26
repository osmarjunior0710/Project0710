// Golpe Astuto (Ladino 5), Golpe Astuto Aprimorado (11) e Golpes Sujos (14): trocar dados do Ataque Furtivo por
// efeitos. Os dados saem ANTES da rolagem; o efeito acontece depois do dano. Texto do livro em sdd/sdd-ladino.md.
// [codeimplementation]

import { fmtMod, type ExplicacaoCalculo } from './calculoPersonagem';
import { formatarMetros } from './deslocamento';
import type { EfeitoAoAcertar } from './efeitosAoAcertar';
import { ID_ATAQUE_FURTIVO, limiteEfeitosGolpeAstutoLadino, temGolpesSujosLadino } from './ladino';

export const NOME_KIT_DE_VENENO = 'Kit de Veneno';

export interface EfeitoGolpeAstuto {
  id: string;
  nome: string;
  custoDados: number;
  /** `true` = só com Golpes Sujos (nível 14). */
  golpeSujo: boolean;
  /** Resumo na lista, antes de rolar. */
  resumo: string;
  /** Salvaguarda que o alvo faz (`null` = não tem, só lembrete). */
  salvaguarda: { atributo: 'Constituição' | 'Destreza'; falha: string; aviso: string } | null;
}

export const EFEITOS_GOLPE_ASTUTO: readonly EfeitoGolpeAstuto[] = [
  {
    id: 'golpe-astuto-envenenar',
    nome: '🧪 Envenenar',
    custoDados: 1,
    golpeSujo: false,
    resumo: 'O alvo pode ficar Envenenado por 1 minuto: ataca e faz testes com Desvantagem.',
    salvaguarda: {
      atributo: 'Constituição',
      falha: 'alvo fica Envenenado por 1 minuto',
      aviso:
        'Envenenado: tem Desvantagem nos ataques e nos testes de atributo. No fim de cada turno dele, repete a salvaguarda; se passar, o efeito acaba.',
    },
  },
  {
    id: 'golpe-astuto-retirada',
    nome: '🏃 Retirada',
    custoDados: 1,
    golpeSujo: false,
    resumo: 'Logo depois do ataque, você se afasta sem provocar Ataques de Oportunidade.',
    salvaguarda: null,
  },
  {
    id: 'golpe-astuto-tropeco',
    nome: '🦶 Tropeço',
    custoDados: 1,
    golpeSujo: false,
    resumo: 'O alvo (de tamanho Grande ou menor) pode cair no chão.',
    salvaguarda: {
      atributo: 'Destreza',
      falha: 'alvo fica Caído',
      aviso:
        'Só funciona em alvo Grande ou menor. Caído: ataca com Desvantagem; quem está a até 1,5 m dele ataca com Vantagem, e de mais longe com Desvantagem. Gasta metade do Deslocamento pra levantar.',
    },
  },
  {
    id: 'golpe-astuto-aturdir',
    nome: '💫 Aturdir',
    custoDados: 2,
    golpeSujo: true,
    resumo: 'No próximo turno, o alvo pode fazer só uma coisa: se mover, uma ação ou uma Ação Bônus.',
    salvaguarda: {
      atributo: 'Constituição',
      falha: 'no próximo turno, o alvo só pode fazer uma destas coisas: se mover, uma ação ou uma Ação Bônus',
      aviso: 'O efeito acaba depois desse turno.',
    },
  },
  {
    id: 'golpe-astuto-obscurecer',
    nome: '🙈 Obscurecer',
    custoDados: 3,
    golpeSujo: true,
    resumo: 'O alvo pode ficar Cego até o fim do próximo turno dele.',
    salvaguarda: {
      atributo: 'Destreza',
      falha: 'alvo fica Cego até o fim do próximo turno dele',
      aviso: 'Cego: ataca com Desvantagem, e todos os ataques contra ele têm Vantagem.',
    },
  },
  {
    id: 'golpe-astuto-nocaute',
    nome: '😴 Nocaute',
    custoDados: 6,
    golpeSujo: true,
    resumo: 'O alvo pode ficar Inconsciente por 1 minuto, ou até sofrer qualquer dano.',
    salvaguarda: {
      atributo: 'Constituição',
      falha: 'alvo fica Inconsciente por 1 minuto, ou até sofrer qualquer dano',
      aviso:
        'Inconsciente: cai no chão e não age. Ataques contra ele têm Vantagem, e a até 1,5 m todo acerto é crítico. No fim de cada turno dele, repete a salvaguarda; se passar, acorda.',
    },
  },
];

export const efeitoGolpeAstutoPorId = (id: string): EfeitoGolpeAstuto | undefined =>
  EFEITOS_GOLPE_ASTUTO.find((e) => e.id === id);

/** Linhas do Golpe Astuto, que aparecem embaixo do Ataque Furtivo quando ele está marcado. */
export function efeitosGolpeAstutoLadino(p: {
  nivelLadino: number;
  temKitDeVeneno: boolean;
  deslocamentoM: number;
}): EfeitoAoAcertar[] {
  if (limiteEfeitosGolpeAstutoLadino(p.nivelLadino) === 0) return [];
  return EFEITOS_GOLPE_ASTUTO.filter((e) => !e.golpeSujo || temGolpesSujosLadino(p.nivelLadino)).map((e) => ({
    id: e.id,
    nome: e.nome,
    origem: 'Ladino',
    classe: 'Ladino',
    descricao: e.resumo,
    fase: 'depois',
    dependeDe: ID_ATAQUE_FURTIVO,
    custoDados: e.custoDados,
    bloqueio:
      e.id === 'golpe-astuto-envenenar' && !p.temKitDeVeneno
        ? `Precisa ter um ${NOME_KIT_DE_VENENO} na Mochila.`
        : e.id === 'golpe-astuto-retirada' && p.deslocamentoM <= 0
          ? 'Seu Deslocamento está em 0 m neste turno.'
          : undefined,
  }));
}

export function textoRetirada(deslocamentoM: number): string {
  return `Você pode andar agora até ${formatarMetros(deslocamentoM / 2)} (metade do seu Deslocamento) sem provocar Ataques de Oportunidade.`;
}

/** CD = 8 + mod. de Destreza + Bônus de Proficiência. */
export function explicarCdGolpeAstuto(desMod: number, prof: number): ExplicacaoCalculo {
  return {
    linhas: [
      { label: 'CD base', valor: '8' },
      { label: 'mod. DES', valor: fmtMod(desMod) },
      { label: 'Bônus de Proficiência', valor: fmtMod(prof) },
    ],
    total: { label: 'CD', valor: String(8 + desMod + prof) },
  };
}
