import { describe, it, expect } from 'vitest';
import { ataqueComArma, ataqueDeOportunidade, ataqueDesarmado, ataqueBonusMaoSecundaria } from './ataque';
import { armas } from '../data/rulesets/dnd2024/armas';
import { classes } from '../data/rulesets/dnd2024/classes';

const bruxo = classes.find((c) => c.nome === 'Bruxo')!;
const rapieira = armas.find((a) => a.nome === 'Rapieira')!;
const guerreiro = classes.find((c) => c.nome === 'Guerreiro')!;
const barbaro = classes.find((c) => c.nome === 'Bárbaro')!;
const machadoGrande = armas.find((a) => a.nome === 'Machado Grande')!;
const arcoLongo = armas.find((a) => a.nome === 'Arco Longo')!;
const monge = classes.find((c) => c.nome === 'Monge')!;
const adaga = armas.find((a) => a.nome === 'Adaga')!;
const espadaLonga = armas.find((a) => a.nome === 'Espada Longa')!;

describe('ataqueComArma — atribForcada (Pacto da Lâmina)', () => {
  it('sem atribForcada: usa Força/Destreza/Acuidade normalmente', () => {
    const r = ataqueComArma(rapieira, bruxo, 1, 1, 3, false, false, null, false);
    // Rapieira tem Acuidade — usa o maior entre Força (1) e Destreza (3).
    // Bruxo não é proficiente em Marcial (só Armas Simples), sem bônus.
    expect(r.info.modAcerto).toBe(3);
    expect(r.info.danoMod).toBe(3);
  });

  it('com atribForcada: ignora Força/Destreza/Acuidade, usa o valor fornecido (Carisma)', () => {
    const semForcar = ataqueComArma(rapieira, bruxo, 1, 1, 3, false, false, null, false);
    const comForcar = ataqueComArma(rapieira, bruxo, 1, 1, 3, false, false, null, false, 5);
    expect(comForcar.info.modAcerto).toBe(5 + (semForcar.info.modAcerto - 3));
    expect(comForcar.info.danoMod).toBe(5);
  });

  it('com Treinamento com Armas Marciais: Bruxo (só Simples) soma Bônus de Proficiência na Rapieira (Marcial)', () => {
    const semTalento = ataqueComArma(rapieira, bruxo, 1, 1, 3, false, false, null, false, undefined, []);
    const comTalento = ataqueComArma(rapieira, bruxo, 1, 1, 3, false, false, null, false, undefined, [
      'treinamento-com-armas-marciais',
    ]);
    expect(comTalento.info.modAcerto).toBe(semTalento.info.modAcerto + 2);
  });
});

describe('ataqueDesarmado — dado-ataque-desarmado (Valentão de Taverna)', () => {
  it('sem o talento: dano continua "1 fixo" (1d1) + mod. de Força', () => {
    const r = ataqueDesarmado(guerreiro, 1, 3);
    expect(r.info.danoQuantidade).toBe(1);
    expect(r.info.danoLados).toBe(1);
    expect(r.info.danoMod).toBe(3);
  });

  it('com Valentão de Taverna: dano vira 1d4 + mod. de Força', () => {
    const r = ataqueDesarmado(guerreiro, 1, 3, ['valentao-de-taverna']);
    expect(r.info.danoQuantidade).toBe(1);
    expect(r.info.danoLados).toBe(4);
    expect(r.info.danoMod).toBe(3);
  });

  it('bonusDanoSeForca (Dano da Fúria): soma sempre, Ataque Desarmado é sempre Força', () => {
    const r = ataqueDesarmado(barbaro, 1, 3, [], 2);
    expect(r.info.danoMod).toBe(3 + 2);
    expect(r.info.usouForca).toBe(true);
  });
});

describe('ataqueComArma — bonusDanoSeForca (Dano da Fúria do Bárbaro)', () => {
  it('arma Corpo a Corpo sem Acuidade (Machado Grande): soma o bônus no dano', () => {
    const r = ataqueComArma(machadoGrande, barbaro, 1, 3, 1, false, false, null, false, undefined, [], undefined, 2);
    expect(r.info.danoMod).toBe(3 + 2); // mod. Força (3) + bônus da Fúria (2)
    expect(r.info.usouForca).toBe(true);
  });

  it('arma à Distância (Arco Longo): NUNCA soma o bônus, mesmo com Força alta', () => {
    const r = ataqueComArma(arcoLongo, barbaro, 1, 5, 1, false, false, null, false, undefined, [], undefined, 2);
    expect(r.info.danoMod).toBe(1); // só mod. Destreza, sem o bônus da Fúria
    expect(r.info.usouForca).toBe(false);
  });

  it('arma com Acuidade (Rapieira), Destreza maior que Força: não soma o bônus (o ataque usou Destreza)', () => {
    const r = ataqueComArma(rapieira, barbaro, 1, 1, 3, false, false, null, false, undefined, [], undefined, 2);
    expect(r.info.danoMod).toBe(3); // só mod. Destreza, sem o bônus
    expect(r.info.usouForca).toBe(false);
  });

  it('arma com Acuidade (Rapieira), Força maior ou igual: soma o bônus (o ataque usou Força)', () => {
    const r = ataqueComArma(rapieira, barbaro, 1, 4, 2, false, false, null, false, undefined, [], undefined, 2);
    expect(r.info.danoMod).toBe(4 + 2); // mod. Força (4) + bônus da Fúria
    expect(r.info.usouForca).toBe(true);
  });

  it('atribForcada (Pacto da Lâmina) sempre desliga o bônus, mesmo numa arma Corpo a Corpo', () => {
    const r = ataqueComArma(machadoGrande, barbaro, 1, 3, 1, false, false, null, false, 5, [], undefined, 2);
    expect(r.info.danoMod).toBe(5); // só o atributo forçado, sem o bônus da Fúria
    expect(r.info.usouForca).toBe(false);
  });
});

describe('corpoACorpo — diferente de usouForca (Golpes Radiantes, Paladino nível 11)', () => {
  it('Ataque Desarmado: sempre corpo a corpo', () => {
    const r = ataqueDesarmado(guerreiro, 1, 3);
    expect(r.info.corpoACorpo).toBe(true);
  });

  it('arma Corpo a Corpo sem Acuidade (Machado Grande): corpo a corpo', () => {
    const r = ataqueComArma(machadoGrande, guerreiro, 1, 3, 1, false, false, null, false);
    expect(r.info.corpoACorpo).toBe(true);
  });

  it('arma à Distância (Arco Longo): NÃO é corpo a corpo', () => {
    const r = ataqueComArma(arcoLongo, guerreiro, 1, 1, 5, false, false, null, false);
    expect(r.info.corpoACorpo).toBe(false);
  });

  it('borda: arma com Acuidade (Rapieira) usada com Destreza — corpoACorpo continua true mesmo com usouForca false', () => {
    const r = ataqueComArma(rapieira, bruxo, 1, 1, 3, false, false, null, false);
    expect(r.info.usouForca).toBe(false);
    expect(r.info.corpoACorpo).toBe(true);
  });
});

describe('ataqueComArma — Mestre em Armas Grandes (dano-extra-e-cortar-arma-pesada)', () => {
  it('arma Pesada (Machado Grande) + talento: soma o Bônus de Proficiência no dano', () => {
    const semTalento = ataqueComArma(machadoGrande, guerreiro, 4, 3, 1, false, false, null, false, undefined, []);
    const comTalento = ataqueComArma(machadoGrande, guerreiro, 4, 3, 1, false, false, null, false, undefined, [
      'mestre-em-armas-grandes',
    ]);
    expect(comTalento.info.danoMod).toBe(semTalento.info.danoMod + 2); // Bônus de Proficiência nível 4 = +2
  });

  it('borda: arma sem Pesada (Rapieira) não ganha o bônus, mesmo com o talento', () => {
    const r = ataqueComArma(rapieira, guerreiro, 4, 3, 1, false, false, null, false, undefined, ['mestre-em-armas-grandes']);
    expect(r.info.danoMod).toBe(3); // só mod. FOR/DES normal, sem bônus extra
  });
});

describe('explicacaoAcerto (B7 — quebra do modificador no popup de rolagem)', () => {
  it('Ataque Desarmado: sempre 2 linhas (mod. FOR + Bônus de Proficiência)', () => {
    const r = ataqueDesarmado(guerreiro, 1, 3);
    expect(r.info.explicacaoAcerto.linhas).toEqual([
      { label: 'mod. FOR', valor: '+3' },
      { label: 'Bônus de Proficiência', valor: '+2' },
    ]);
    expect(r.info.explicacaoAcerto.total.valor).toBe('+5');
  });

  it('arma sem proficiência: some a linha de Bônus de Proficiência em vez de mostrar +0', () => {
    const semTalento = ataqueComArma(rapieira, bruxo, 1, 1, 3, false, false, null, false, undefined, []);
    const labels = semTalento.info.explicacaoAcerto.linhas.map((l) => l.label);
    expect(labels).not.toContain('Bônus de Proficiência');
  });

  it('borda: atribForcada (Pacto da Lâmina) rotula a linha como CAR, não FOR/DES', () => {
    const r = ataqueComArma(rapieira, bruxo, 1, 1, 3, false, false, null, false, 5);
    expect(r.info.explicacaoAcerto.linhas[0].label).toBe('mod. CAR (Pacto da Lâmina)');
    expect(r.info.explicacaoAcerto.linhas[0].valor).toBe('+5');
  });

  it('borda: arma com Acuidade rotula qual atributo venceu (FOR vs DES)', () => {
    const usouDes = ataqueComArma(rapieira, barbaro, 1, 1, 3, false, false, null, false);
    expect(usouDes.info.explicacaoAcerto.linhas[0].label).toBe('mod. DES (Acuidade)');
    const usouFor = ataqueComArma(rapieira, barbaro, 1, 4, 2, false, false, null, false);
    expect(usouFor.info.explicacaoAcerto.linhas[0].label).toBe('mod. FOR (Acuidade)');
  });
});

describe('ataqueBonusMaoSecundaria — Especialista Ambidestro (mao-secundaria-sem-exigir-leve)', () => {
  it('sem o talento: mão secundária SEM Leve (Machado de Batalha) não gera ataque bônus', () => {
    const r = ataqueBonusMaoSecundaria('Adaga', 'Machado de Batalha', guerreiro, 1, 3, 1, null, []);
    expect(r).toBeNull();
  });

  it('com o talento: mão secundária SEM Leve (Machado de Batalha) passa a gerar ataque bônus, mão principal continua exigindo Leve', () => {
    const r = ataqueBonusMaoSecundaria('Adaga', 'Machado de Batalha', guerreiro, 1, 3, 1, null, [
      'especialista-ambidestro',
    ]);
    expect(r).not.toBeNull();
    expect(r?.nome).toContain('Machado de Batalha');
  });

  it('borda: com o talento, mão secundária Duas Mãos (Machado Grande) continua bloqueada', () => {
    const r = ataqueBonusMaoSecundaria('Adaga', 'Machado Grande', guerreiro, 1, 3, 1, null, ['especialista-ambidestro']);
    expect(r).toBeNull();
  });

  it('borda: com o talento, mão PRINCIPAL sem Leve (Machado de Batalha) ainda bloqueia', () => {
    const r = ataqueBonusMaoSecundaria('Machado de Batalha', 'Adaga', guerreiro, 1, 3, 1, null, [
      'especialista-ambidestro',
    ]);
    expect(r).toBeNull();
  });
});

describe('Monge — Artes Marciais (Ataques com Destreza + Dado de Artes Marciais)', () => {
  it('Ataque Desarmado, Destreza maior que Força: usa Destreza no acerto/dano e o Dado de Artes Marciais (1d6 no nível 1)', () => {
    const r = ataqueDesarmado(monge, 1, 1, [], 0, 3);
    expect(r.info.modAcerto).toBe(3 + 2); // DES 3 + prof +2
    expect(r.info.danoQuantidade).toBe(1);
    expect(r.info.danoLados).toBe(6);
    expect(r.info.danoMod).toBe(3);
    expect(r.info.usouForca).toBe(false);
  });

  it('Ataque Desarmado, Força maior que Destreza: continua usando Força (Destreza é opção, não obrigação)', () => {
    const r = ataqueDesarmado(monge, 1, 3, [], 0, 1);
    expect(r.info.modAcerto).toBe(3 + 2);
    expect(r.info.danoLados).toBe(6); // Dado de Artes Marciais vale igual, independente do atributo
    expect(r.info.usouForca).toBe(true);
  });

  it('borda: outra classe (Guerreiro) com desMod maior que forMod NUNCA usa Destreza no Ataque Desarmado', () => {
    const r = ataqueDesarmado(guerreiro, 1, 1, [], 0, 3);
    expect(r.info.modAcerto).toBe(1 + 2); // só Força + prof, Destreza ignorada
    expect(r.info.danoLados).toBe(1); // sem Dado de Artes Marciais nem talento, continua "1" fixo
    expect(r.info.usouForca).toBe(true);
  });

  it('arma de Monge (Adaga, Simples Corpo a Corpo, 1d4) nível 1: Dado de Artes Marciais (1d6) SUBSTITUI por ser maior, permite Destreza', () => {
    const r = ataqueComArma(adaga, monge, 1, 1, 3, false, false, null, false);
    expect(r.info.danoQuantidade).toBe(1);
    expect(r.info.danoLados).toBe(6); // 1d6 > 1d4 da Adaga
    expect(r.info.modAcerto).toBe(3 + 2); // Destreza (maior) + prof
    expect(r.info.usouForca).toBe(false);
  });

  it('arma que NÃO é de Monge (Espada Longa, Marcial sem Leve): Dado de Artes Marciais não se aplica, Destreza não é permitida', () => {
    const r = ataqueComArma(espadaLonga, monge, 1, 1, 3, false, false, null, false);
    expect(r.info.danoLados).toBe(8); // 1d8 normal da Espada Longa, sem substituição
    // Monge não é proficiente com Marcial sem Leve — sem Bônus de
    // Proficiência, só a Força (corpo a corpo padrão, Destreza ignorada).
    expect(r.info.modAcerto).toBe(1);
    expect(r.info.usouForca).toBe(true);
  });

  it('Monge nível 5+ (Dado de Artes Marciais sobe pra 1d8): Ataque Desarmado reflete o novo dado', () => {
    const r = ataqueDesarmado(monge, 5, 3, [], 0, 1);
    expect(r.info.danoLados).toBe(8);
  });
});

describe('ataqueDeOportunidade', () => {
  const desarmado = ataqueDesarmado(guerreiro, 1, 3);
  it('usa a arma da Mão Principal quando ela é Corpo a Corpo', () => {
    const arma = ataqueComArma(rapieira, guerreiro, 1, 1, 3, false);
    expect(ataqueDeOportunidade(arma, desarmado)).toBe(arma);
    expect(arma.info.acuidadeOuDistancia).toBe(true);
  });
  it('borda: com arma à distância (ou sem arma) vira Ataque Desarmado, que não serve pro Ataque Furtivo', () => {
    const arco = ataqueComArma(arcoLongo, guerreiro, 1, 1, 3, false);
    expect(ataqueDeOportunidade(arco, desarmado)).toBe(desarmado);
    expect(ataqueDeOportunidade(desarmado, desarmado)).toBe(desarmado);
    expect(desarmado.info.acuidadeOuDistancia ?? false).toBe(false);
  });
});
