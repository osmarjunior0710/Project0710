import { describe, expect, it } from 'vitest';
import { classes } from '../data/rulesets/dnd2024/classes';
import { proficienciasIniciaisClasse } from '../data/rulesets/dnd2024/classesProficienciasIniciais';
import { buscarDescricaoItem } from '../data/rulesets/dnd2024/buscarDescricaoItem';
import { criarSelecaoInicial } from './personagem';
import { calcularProficienciasFerramenta, ferramentasProficientes } from './calculoPersonagem';
import { armasParaMaestria, quantidadeMaestriaEmArma, trocasDeMaestriaPorDescanso } from './maestriaArma';
import { niveisComASI, quantidadeEspecialistaNaCriacao } from './levelUp';
import { gerarPersonagemTeste } from './geradorPersonagemTeste';
import { dadosAtaqueFurtivoLadino,
  efeitoAtaqueFurtivoLadino, usarMiraFirmeNoAtaque, limiteEfeitosGolpeAstutoLadino, temEvasaoLadino, temGolpeDeSorteLadino } from './ladino';

const classe = (nome: string) => classes.find((c) => c.nome === nome)!;

describe('Ladino — números da progressão', () => {
  it('Ataque Furtivo segue a tabela: 1d6 no nível 1, 3d6 no 5, 10d6 no 19 e 20', () => {
    expect([1, 2, 3, 5, 10, 19, 20].map(dadosAtaqueFurtivoLadino)).toEqual([1, 1, 2, 3, 5, 10, 10]);
  });
  it('borda: nível 0 (não é Ladino) não tem nada', () => {
    expect(dadosAtaqueFurtivoLadino(0)).toBe(0);
    expect(limiteEfeitosGolpeAstutoLadino(0)).toBe(0);
    expect(temEvasaoLadino(0)).toBe(false);
  });
  it('Golpe Astuto: 0 efeitos até o 4, 1 do 5 ao 10, 2 a partir do 11', () => {
    expect([4, 5, 10, 11, 20].map(limiteEfeitosGolpeAstutoLadino)).toEqual([0, 1, 1, 2, 2]);
  });
  it('Evasão no 7 e Golpe de Sorte só no 20', () => {
    expect([6, 7].map(temEvasaoLadino)).toEqual([false, true]);
    expect([19, 20].map(temGolpeDeSorteLadino)).toEqual([false, true]);
  });
  it('Aumento de Atributo nos níveis 4, 8, 10, 12 e 16', () => {
    expect(niveisComASI(classe('Ladino'))).toEqual([4, 8, 10, 12, 16]);
  });
});

describe('Ladino — criação', () => {
  it('Maestria: 2 armas, só Simples ou Marciais com Acuidade ou Leve', () => {
    expect(quantidadeMaestriaEmArma(classe('Ladino'), 1)).toBe(2);
    const nomes = armasParaMaestria(classe('Ladino')).map((a) => a.nome);
    expect(nomes).toEqual(expect.arrayContaining(['Adaga', 'Arco Curto', 'Espada Curta', 'Rapieira']));
    expect(nomes).not.toContain('Espada Longa');
    expect(nomes).not.toContain('Arco Longo');
  });
  it('troca de Maestria por descanso: Ladino e Paladino trocam as 2; Guerreiro e Bárbaro, 1; sem Maestria, 0', () => {
    const n = (nome: string) => trocasDeMaestriaPorDescanso(classe(nome), 1);
    expect(['Ladino', 'Paladino', 'Guerreiro', 'Bárbaro', 'Bardo'].map(n)).toEqual([2, 2, 1, 1, 0]);
  });
  it('borda: classe sem Maestria continua sem lista', () => {
    expect(armasParaMaestria(classe('Bardo'))).toEqual([]);
  });
  it('Ferramentas de Ladrão entram sem escolha, 1 vez só mesmo se a origem também der', () => {
    const s = { ...criarSelecaoInicial(), classe: 'Ladino', origem: 'Criminoso' };
    expect(ferramentasProficientes(s).filter((f) => f === 'Ferramentas de Ladrão')).toHaveLength(1);
    expect(calcularProficienciasFerramenta(s, 1).map((f) => f.nome)).toContain('Ferramentas de Ladrão');
  });
  it('borda: outra classe não ganha Ferramentas de Ladrão', () => {
    expect(ferramentasProficientes({ ...criarSelecaoInicial(), classe: 'Guerreiro' })).toEqual([]);
  });
  it('só o Ladino escolhe Especialização na criação', () => {
    expect(classes.filter((c) => quantidadeEspecialistaNaCriacao(c) > 0).map((c) => c.nome)).toEqual(['Ladino']);
  });
  it('todo item do equipamento inicial existe no catálogo (fora a Flecha, munição sem descrição em nenhuma classe)', () => {
    for (const it of proficienciasIniciaisClasse.ladino.equipamentoInicial[0].itens.filter((i) => i.nome !== 'Flecha')) {
      expect(buscarDescricaoItem(it.nome), it.nome).toBeTruthy();
    }
  });
  it('personagem gerado: 2 Especializações no nível 1, 4 no 6, sem repetir, com a Gíria dos Ladrões', () => {
    const p = (nivelAlvo: number) => gerarPersonagemTeste({ classeNome: 'Ladino', origemNome: 'Criminoso', especieNome: 'Humano', nivelAlvo, subclasseNome: null });
    expect(p(1).periciasEspecialistaAtual).toHaveLength(2);
    expect(new Set(p(6).periciasEspecialistaAtual).size).toBe(4);
    expect(p(1).selecao.linguas).toContain('Gíria dos Ladrões');
    expect(p(1).selecao.linguas).toHaveLength(5);
  });
});

describe('linha do Ataque Furtivo ao acertar', () => {
  const base = { nivelLadino: 9, acuidadeOuDistancia: true, vantagem: null, jaUsadoNoTurno: false } as const;
  it('Vantagem: já vem marcada, com os dados do nível', () => {
    const e = efeitoAtaqueFurtivoLadino({ ...base, vantagem: 'vantagem' })!;
    expect(e.nome).toContain('+5d6');
    expect(e.marcadoDeInicio).toBe(true);
    expect(e.bloqueio).toBeUndefined();
  });
  it('jogada normal: liberada, desmarcada, lembrando do aliado', () => {
    const e = efeitoAtaqueFurtivoLadino(base)!;
    expect(e.marcadoDeInicio).toBe(false);
    expect(e.bloqueio).toBeUndefined();
    expect(e.descricao).toContain('aliado');
  });
  it('bloqueia com Desvantagem e no 2º uso do turno (mesmo com Vantagem)', () => {
    expect(efeitoAtaqueFurtivoLadino({ ...base, vantagem: 'desvantagem' })!.bloqueio).toContain('Desvantagem');
    expect(efeitoAtaqueFurtivoLadino({ ...base, vantagem: 'vantagem', jaUsadoNoTurno: true })!.bloqueio).toContain('Já usado');
  });
  it('borda: sem Ladino ou com arma que não serve, a linha não existe', () => {
    expect(efeitoAtaqueFurtivoLadino({ ...base, nivelLadino: 0 })).toBeNull();
    expect(efeitoAtaqueFurtivoLadino({ ...base, acuidadeOuDistancia: false })).toBeNull();
  });
});

describe('Mira Firme', () => {
  it('dá Vantagem só na próxima jogada de ataque', () => {
    const primeiro = usarMiraFirmeNoAtaque('pronta');
    expect(primeiro).toEqual({ daVantagem: true, depois: 'gasta' });
    expect(usarMiraFirmeNoAtaque(primeiro.depois)).toEqual({ daVantagem: false, depois: 'gasta' });
  });
  it('borda: sem usar a Mira Firme nada muda', () => {
    expect(usarMiraFirmeNoAtaque(null)).toEqual({ daVantagem: false, depois: null });
  });
});
