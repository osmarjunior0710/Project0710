// Evasão (Monge e Ladino, nível 7) — "Ao ser alvo de um efeito que permita uma
// salvaguarda de Destreza para receber apenas metade do dano, você não
// recebe dano em caso de sucesso e sofre apenas metade do dano se falhar.
// Você não se beneficia dessa característica se tem a condição
// Incapacitado." Só aviso informativo ao lado da Salvaguarda de Destreza
// (o app não rastreia dano de efeito de monstro). [codeimplementation]

import { temEvasaoLadino } from './ladino';

/** Níveis de cada classe, sem somar: basta uma delas ter a característica. */
export function temEvasao(niveis: { monge: number; ladino: number }): boolean {
  return niveis.monge >= 7 || temEvasaoLadino(niveis.ladino);
}

export const TEXTO_EVASAO = '(Evasão: passou = 0 dano, falhou = metade)';
