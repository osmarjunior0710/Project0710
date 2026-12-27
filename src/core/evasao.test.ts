import { describe, expect, it } from 'vitest';
import { temEvasao } from './evasao';

describe('Evasão (Monge 7 ou Ladino 7)', () => {
  it('cada classe conta sozinha a partir do nível 7', () => {
    expect(temEvasao({ monge: 7, ladino: 0 })).toBe(true);
    expect(temEvasao({ monge: 0, ladino: 7 })).toBe(true);
    expect(temEvasao({ monge: 7, ladino: 7 })).toBe(true);
  });
  it('borda: níveis das duas classes não se somam', () => {
    expect(temEvasao({ monge: 6, ladino: 6 })).toBe(false);
    expect(temEvasao({ monge: 0, ladino: 0 })).toBe(false);
  });
});
