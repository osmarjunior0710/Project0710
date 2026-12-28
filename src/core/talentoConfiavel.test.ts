import { describe, expect, it } from 'vitest';
import { d20ComTalentoConfiavel, d20Usado } from './talentoConfiavel';
import { deveAplicarForcaIndomavel } from './forcaIndomavel';

describe('Talento Confiável', () => {
  it('9 ou menos vira 10; de 10 pra cima não muda', () => {
    expect([1, 9, 10, 11, 20].map((d) => d20ComTalentoConfiavel(d, true))).toEqual([10, 10, 10, 11, 20]);
  });
  it('borda: sem a característica (ou sem proficiência) o dado fica como saiu', () => {
    expect([1, 9, 20].map((d) => d20ComTalentoConfiavel(d, false))).toEqual([1, 9, 20]);
  });
  it('vale depois de escolher o dado da Vantagem ou da Desvantagem', () => {
    expect(d20ComTalentoConfiavel(d20Usado(3, 15, 'vantagem'), true)).toBe(15);
    expect(d20ComTalentoConfiavel(d20Usado(3, 15, 'desvantagem'), true)).toBe(10);
    expect(d20Usado(7, null, null)).toBe(7);
  });
  it('borda: vem antes da Força Indomável (dado 2 + 5, Força 14: vira 15 e a Força não entra)', () => {
    const total = d20ComTalentoConfiavel(2, true) + 5;
    expect(total).toBe(15);
    expect(deveAplicarForcaIndomavel(total, 14)).toBe(false);
  });
});
