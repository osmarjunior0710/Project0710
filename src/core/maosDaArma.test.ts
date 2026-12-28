import { describe, expect, it } from 'vitest';
import { armas } from '../data/rulesets/dnd2024/armas';
import { agruparArmasPorAlcance, maosDaArma } from './maosDaArma';

const arma = (nome: string) => armas.find((a) => a.nome === nome)!;

describe('maosDaArma', () => {
  it('1 mão, 2 mãos e Versátil', () => {
    expect(maosDaArma(arma('Adaga'))).toBe('1');
    expect(maosDaArma(arma('Maça'))).toBe('1'); // sem propriedade nenhuma
    expect(maosDaArma(arma('Clava Grande'))).toBe('2');
    expect(maosDaArma(arma('Arco Curto'))).toBe('2');
    expect(maosDaArma(arma('Cajado'))).toBe('1ou2');
    expect(maosDaArma(arma('Lança'))).toBe('1ou2'); // Versátil junto com Arremesso
  });
  it('borda: Lança de Montaria ("Duas Mãos (a menos que montado)") conta como 2', () => {
    expect(maosDaArma(arma('Lança de Montaria'))).toBe('2');
  });
});

describe('agruparArmasPorAlcance', () => {
  it('separa o catálogo inteiro sem perder nem repetir arma', () => {
    const [perto, longe] = agruparArmasPorAlcance(armas);
    expect(perto.armas.length + longe.armas.length).toBe(armas.length);
    expect(perto.armas.map((a) => a.nome)).toContain('Machadinha'); // arremesso continua corpo a corpo
    expect(longe.armas.map((a) => a.nome)).toEqual(expect.arrayContaining(['Dardo', 'Arco Longo']));
    expect(longe.armas.map((a) => a.nome)).not.toContain('Adaga');
  });
  it('borda: grupo vazio não aparece (Bárbaro só tem corpo a corpo)', () => {
    expect(agruparArmasPorAlcance([arma('Malho')]).map((g) => g.id)).toEqual(['corpoACorpo']);
    expect(agruparArmasPorAlcance([])).toEqual([]);
  });
});
