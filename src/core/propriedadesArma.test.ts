import { describe, expect, it } from 'vitest';
import { armas } from '../data/rulesets/dnd2024/armas';
import { listarPropriedadesArma } from './propriedadesArma';

describe('listarPropriedadesArma', () => {
  it('toda propriedade de toda arma do catálogo tem texto', () => {
    for (const arma of armas) {
      for (const p of listarPropriedadesArma(arma.propriedades)) expect(p.descricao, `${arma.nome}: ${p.texto}`).not.toBeNull();
    }
  });
  it('não quebra na vírgula de dentro dos parênteses', () => {
    expect(listarPropriedadesArma('Munição (Alcance 24/96, Flecha), Pesada').map((p) => p.texto)).toEqual([
      'Munição (Alcance 24/96, Flecha)',
      'Pesada',
    ]);
  });
  it('borda: sem propriedade', () => {
    expect(listarPropriedadesArma('—')).toEqual([]);
    expect(listarPropriedadesArma('')).toEqual([]);
  });
});
