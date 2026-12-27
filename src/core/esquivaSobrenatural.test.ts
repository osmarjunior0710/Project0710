import { describe, expect, it } from 'vitest';
import { danoComEsquivaSobrenatural } from './ladino';

describe('Esquiva Sobrenatural', () => {
  it('sofre metade do dano, arredondada para baixo', () => {
    expect(danoComEsquivaSobrenatural(20)).toBe(10);
    expect(danoComEsquivaSobrenatural(15)).toBe(7);
  });
  it('borda: dano 1 vira 0; zero, negativo ou inválido viram 0', () => {
    expect([1, 0, -4, NaN].map(danoComEsquivaSobrenatural)).toEqual([0, 0, 0, 0]);
  });
});
