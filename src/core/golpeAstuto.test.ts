import { describe, expect, it } from 'vitest';
import { alternarEfeito, dadosRestantes, motivoBloqueio, type EfeitoAoAcertar } from './efeitosAoAcertar';
import { EFEITOS_GOLPE_ASTUTO, efeitosGolpeAstutoLadino, explicarCdGolpeAstuto, textoRetirada } from './golpeAstuto';
import { efeitoAtaqueFurtivoLadino, ID_ATAQUE_FURTIVO } from './ladino';

const linhas = (nivelLadino: number, extra: Partial<Parameters<typeof efeitosGolpeAstutoLadino>[0]> = {}) =>
  efeitosGolpeAstutoLadino({ nivelLadino, temKitDeVeneno: true, deslocamentoM: 9, ...extra });
const lista = (nivelLadino: number): EfeitoAoAcertar[] => [
  efeitoAtaqueFurtivoLadino({ nivelLadino, acuidadeOuDistancia: true, vantagem: 'vantagem', jaUsadoNoTurno: false })!,
  ...linhas(nivelLadino),
];
const marcar = (efeitos: EfeitoAoAcertar[], ids: string[]) =>
  ids.reduce<ReadonlySet<string>>((m, id) => alternarEfeito(efeitos.find((e) => e.id === id)!, efeitos, m, 0), new Set());
const GA = (n: string) => `golpe-astuto-${n}`;
const motivo = (efeitos: EfeitoAoAcertar[], m: ReadonlySet<string>, n: string) =>
  motivoBloqueio(efeitos.find((e) => e.id === GA(n))!, efeitos, m, 0);

describe('Golpe Astuto — quais efeitos aparecem', () => {
  it('nenhum antes do 5, 3 no 5, 6 no 14, com os custos do livro', () => {
    expect(linhas(4)).toHaveLength(0);
    expect(linhas(0)).toHaveLength(0);
    expect(linhas(5)).toHaveLength(3);
    expect(linhas(13)).toHaveLength(3);
    expect(linhas(14)).toHaveLength(6);
    expect(Object.fromEntries(EFEITOS_GOLPE_ASTUTO.map((e) => [e.id.slice(13), e.custoDados]))).toEqual({
      envenenar: 1, retirada: 1, tropeco: 1, aturdir: 2, obscurecer: 3, nocaute: 6,
    });
  });
  it('Envenenar exige o Kit; Retirada exige Deslocamento', () => {
    const b = linhas(5, { temKitDeVeneno: false, deslocamentoM: 0 }).filter((e) => e.bloqueio).map((e) => e.id);
    expect(b).toEqual([GA('envenenar'), GA('retirada')]);
  });
});

describe('Golpe Astuto — marcar e gastar dados', () => {
  it('nível 5: 1 efeito, 3d6 viram 2d6, o segundo fica bloqueado com motivo', () => {
    const l = lista(5);
    const m = marcar(l, [ID_ATAQUE_FURTIVO, GA('tropeco')]);
    expect(dadosRestantes(l[0], l, m)).toBe(2);
    expect(motivo(l, m, 'retirada')).toContain('1 efeito');
    expect(motivo(l, m, 'tropeco')).toBeNull();
  });
  it('nível 11: 2 efeitos', () => {
    const l = lista(11);
    const m = marcar(l, [ID_ATAQUE_FURTIVO, GA('tropeco'), GA('envenenar')]);
    expect(m.size).toBe(3);
    expect(dadosRestantes(l[0], l, m)).toBe(4);
    expect(motivo(l, m, 'retirada')).toContain('2 efeitos');
  });
  it('borda: Nocaute no 14 (7d6) deixa 1d6; Aturdir não cabe, Tropeço cabe e zera', () => {
    const l = lista(14);
    const m = marcar(l, [ID_ATAQUE_FURTIVO, GA('nocaute')]);
    expect(dadosRestantes(l[0], l, m)).toBe(1);
    expect(motivo(l, m, 'aturdir')).toContain('2d6');
    expect(dadosRestantes(l[0], l, marcar(l, [ID_ATAQUE_FURTIVO, GA('nocaute'), GA('tropeco')]))).toBe(0);
  });
  it('desmarcar o Ataque Furtivo desmarca os efeitos; sem ele nenhum pode ser marcado', () => {
    const l = lista(5);
    expect(marcar(l, [ID_ATAQUE_FURTIVO, GA('tropeco'), ID_ATAQUE_FURTIVO]).size).toBe(0);
    expect(marcar(l, [GA('tropeco')]).size).toBe(0);
  });
});

describe('Golpe Astuto — CD e Retirada', () => {
  it('CD = 8 + DES + Proficiência (inclusive com DES negativa)', () => {
    expect(explicarCdGolpeAstuto(5, 6).total.valor).toBe('19');
    expect(explicarCdGolpeAstuto(-1, 3).total.valor).toBe('10');
  });
  it('Retirada mostra metade do Deslocamento', () => {
    expect(textoRetirada(9)).toContain('4,5 m');
    expect(textoRetirada(10.5)).toContain('5,25 m');
  });
});
