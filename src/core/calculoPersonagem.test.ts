import { describe, it, expect } from 'vitest';
import {
  bonusProficiencia,
  bonusPvPorNivelDaEspecie,
  bonusPvPorNivelDoTalento,
  calcularAtributosFinais,
  calcularCA,
  calcularCAEquipado,
  calcularPvMaximoNivel1,
  calcularIniciativa,
  calcularPercepcaoPassiva,
  calcularPericias,
  calcularSalvaguardas,
  resolverVantagem,
  calcularProficienciasFerramenta,
  periciasProficientes,
  ferramentasProficientes,
} from './calculoPersonagem';
import { classes } from '../data/rulesets/dnd2024/classes';
import { criarSelecaoInicial, modificador, type WizardSelection } from './personagem';
import type { ItemMochila } from './mochila';

const guerreiro = classes.find((c) => c.nome === 'Guerreiro');
if (!guerreiro) throw new Error('Fixture "Guerreiro" não encontrada em data/rulesets/dnd2024/classes.ts');
const bardo = classes.find((c) => c.nome === 'Bardo');
if (!bardo) throw new Error('Fixture "Bardo" não encontrada em data/rulesets/dnd2024/classes.ts');
const barbaro = classes.find((c) => c.nome === 'Bárbaro');
if (!barbaro) throw new Error('Fixture "Bárbaro" não encontrada em data/rulesets/dnd2024/classes.ts');
const monge = classes.find((c) => c.nome === 'Monge');
if (!monge) throw new Error('Fixture "Monge" não encontrada em data/rulesets/dnd2024/classes.ts');

describe('bonusProficiencia', () => {
  it('nível 1 é sempre +2 (regra oficial pra qualquer classe)', () => {
    expect(bonusProficiencia(guerreiro, 1)).toBe(2);
  });

  it('sobe conforme a tabela de progressão da classe (Guerreiro nível 5 = +3, nível 9 = +4)', () => {
    expect(bonusProficiencia(guerreiro, 5)).toBe(3);
    expect(bonusProficiencia(guerreiro, 9)).toBe(4);
  });

  it('cai pro nível 1 quando o nível pedido é menor que a tabela (fallback de borda)', () => {
    expect(bonusProficiencia(guerreiro, 0)).toBe(bonusProficiencia(guerreiro, 1));
  });
});

/** Guerreiro d10 (mod. CON +1), DES 14 (mod. +2), SAB 12 (mod. +1) —
 * fixture reaproveitada nos testes abaixo, `overrides` só pra mudar o
 * que cada teste precisa (perícia proficiente, etc). */
function selecaoGuerreiro(overrides: Partial<WizardSelection> = {}): WizardSelection {
  const s = criarSelecaoInicial();
  s.classe = 'Guerreiro';
  s.atributos = { FOR: 15, DES: 14, CON: 13, INT: 10, SAB: 12, CAR: 8 };
  return { ...s, ...overrides };
}

function itemEquipado(nome: string, slot: ItemMochila['slot']): ItemMochila {
  return { id: nome, nome, quantidade: 1, peso: null, origemDoItem: 'Manual', slot };
}

describe('bonusPvPorNivelDaEspecie (Tenacidade Anã)', () => {
  it('Anão tem +1 de PV máximo por nível', () => {
    expect(bonusPvPorNivelDaEspecie(selecaoGuerreiro({ especie: 'Anão' }))).toBe(1);
  });

  it('qualquer outra espécie (ou nenhuma ainda escolhida) não tem bônus', () => {
    expect(bonusPvPorNivelDaEspecie(selecaoGuerreiro({ especie: 'Elfo' }))).toBe(0);
    expect(bonusPvPorNivelDaEspecie(criarSelecaoInicial())).toBe(0);
  });
});

describe('calcularPvMaximoNivel1', () => {
  it('usa o dado de vida MÁXIMO da classe + mod. Constituição (nunca rola nem tira média no nível 1)', () => {
    expect(calcularPvMaximoNivel1(selecaoGuerreiro())).toBe(10 + 1); // d10 + mod. CON 13 (+1)
  });

  it('Anão soma +1 de Tenacidade Anã por cima do dado de vida + mod. Constituição', () => {
    expect(calcularPvMaximoNivel1(selecaoGuerreiro({ especie: 'Anão' }))).toBe(10 + 1 + 1); // d10 + mod. CON (+1) + Tenacidade Anã (+1)
  });

  it('Fazendeiro soma +2 de Vigoroso por cima do dado de vida + mod. Constituição', () => {
    expect(calcularPvMaximoNivel1(selecaoGuerreiro({ origem: 'Fazendeiro' }))).toBe(10 + 1 + 2); // d10 + mod. CON (+1) + Vigoroso (+2)
  });

  it('retorna null quando falta Constituição ou Classe (personagem em criação)', () => {
    expect(calcularPvMaximoNivel1(criarSelecaoInicial())).toBeNull();
  });
});

describe('bonusPvPorNivelDoTalento (Vigoroso)', () => {
  it('Origem Fazendeiro (talento Vigoroso) dá +2 de PV máximo por nível', () => {
    expect(bonusPvPorNivelDoTalento(selecaoGuerreiro({ origem: 'Fazendeiro' }))).toBe(2);
  });

  it('qualquer outra origem (ou nenhuma ainda escolhida) não tem bônus', () => {
    expect(bonusPvPorNivelDoTalento(selecaoGuerreiro({ origem: 'Soldado' }))).toBe(0);
    expect(bonusPvPorNivelDoTalento(criarSelecaoInicial())).toBe(0);
  });
});

describe('calcularCA (criação, resumo do wizard)', () => {
  it('sem armadura escolhida no equipamento inicial: 10 + mod. Destreza', () => {
    expect(calcularCA(selecaoGuerreiro())).toBe(12); // DES 14 -> mod +2
  });

  it('Monge (Defesa sem Armadura): soma mod. Sabedoria mesmo nesta etapa (antes da Mochila existir)', () => {
    const selecao = selecaoGuerreiro({ classe: 'Monge', atributos: { FOR: 10, DES: 14, CON: 12, INT: 10, SAB: 16, CAR: 8 } });
    expect(calcularCA(selecao)).toBe(10 + 2 + 3); // DES 14 -> +2, SAB 16 -> +3
  });
});

describe('calcularCAEquipado (Ficha, pós-criação)', () => {
  it('sem nada equipado: 10 + mod. Destreza (padrão "sem armadura")', () => {
    expect(calcularCAEquipado([], 14, 10)).toBe(12);
  });

  it('armadura Leve sem teto de Destreza: base + mod. Destreza inteiro, mesmo alto', () => {
    const itens = [itemEquipado('Couro Batido', 'armadura')];
    expect(calcularCAEquipado(itens, 18, 10)).toBe(12 + 4); // DES 18 -> mod +4, Couro Batido não tem teto
  });

  it('armadura Média com teto (máx. 2): mod. Destreza capado mesmo com Destreza alta', () => {
    const itens = [itemEquipado('Gibão de Peles', 'armadura')];
    expect(calcularCAEquipado(itens, 18, 10)).toBe(12 + 2); // capado em +2, não +4
  });

  it('Escudo soma +2 além da armadura', () => {
    const itens = [itemEquipado('Couro Batido', 'armadura'), itemEquipado('Escudo', 'escudo')];
    expect(calcularCAEquipado(itens, 14, 10)).toBe(12 + 2 + 2); // DES 14 -> mod +2
  });

  it('Estilo de Luta Defensivo soma +1 SÓ quando alguma Armadura está equipada', () => {
    const itens = [itemEquipado('Couro Batido', 'armadura')];
    expect(calcularCAEquipado(itens, 14, 10, 'Defensivo')).toBe(12 + 2 + 1);
  });

  it('Defensivo sem nenhuma Armadura equipada não soma nada (regra real: precisa estar "usando armadura")', () => {
    expect(calcularCAEquipado([], 14, 10, 'Defensivo')).toBe(12);
  });

  it('Mestre em Armaduras Médias eleva o teto de Destreza de 2 pra 3, com Armadura Média e Destreza 16+', () => {
    const itens = [itemEquipado('Gibão de Peles', 'armadura')];
    expect(calcularCAEquipado(itens, 16, 10, null, ['mestre-em-armaduras-medias'])).toBe(12 + 3); // mod +3, dentro do novo teto
  });

  it('Mestre em Armaduras Médias não faz efeito se a Destreza for menor que 16', () => {
    const itens = [itemEquipado('Gibão de Peles', 'armadura')];
    expect(calcularCAEquipado(itens, 14, 10, null, ['mestre-em-armaduras-medias'])).toBe(12 + 2); // continua no teto normal
  });

  it('sem `classe` passada (ex.: resumo do wizard): Escudo sempre soma, sem checar proficiência', () => {
    const itens = [itemEquipado('Couro Batido', 'armadura'), itemEquipado('Escudo', 'escudo')];
    expect(calcularCAEquipado(itens, 14, 10)).toBe(12 + 2 + 2);
  });

  it('Bardo (sem treinamento com Escudos): CA não soma o bônus do Escudo', () => {
    const itens = [itemEquipado('Couro Batido', 'armadura'), itemEquipado('Escudo', 'escudo')];
    expect(calcularCAEquipado(itens, 14, 10, null, [], bardo)).toBe(12 + 2); // sem os +2 do escudo
  });

  it('Bardo + Especialista em Armaduras Leves (concede Escudos também): volta a somar', () => {
    const itens = [itemEquipado('Couro Batido', 'armadura'), itemEquipado('Escudo', 'escudo')];
    expect(calcularCAEquipado(itens, 14, 10, null, ['especialista-em-armaduras-leves'], bardo)).toBe(12 + 2 + 2);
  });

  it('Guerreiro (com treinamento com Escudos): CA soma o bônus normalmente', () => {
    const itens = [itemEquipado('Couro Batido', 'armadura'), itemEquipado('Escudo', 'escudo')];
    expect(calcularCAEquipado(itens, 14, 10, null, [], guerreiro)).toBe(12 + 2 + 2);
  });

  it('Bárbaro (Defesa sem Armadura) sem armadura: 10 + mod. Destreza + mod. Constituição', () => {
    expect(calcularCAEquipado([], 14, 16, null, [], barbaro)).toBe(10 + 2 + 3); // DES 14 -> +2, CON 16 -> +3
  });

  it('Bárbaro (Defesa sem Armadura) COM armadura equipada: mod. Constituição não soma (só sem armadura)', () => {
    const itens = [itemEquipado('Couro Batido', 'armadura')];
    expect(calcularCAEquipado(itens, 14, 16, null, [], barbaro)).toBe(12 + 2); // igual a qualquer outra classe
  });

  it('Guerreiro (sem Defesa sem Armadura) sem armadura: mod. Constituição NÃO soma', () => {
    expect(calcularCAEquipado([], 14, 16, null, [], guerreiro)).toBe(12); // só 10 + mod. Destreza
  });

  it('Monge (Defesa sem Armadura) sem armadura/escudo: 10 + mod. Destreza + mod. Sabedoria', () => {
    expect(calcularCAEquipado([], 14, 10, null, [], monge, [], 16)).toBe(10 + 2 + 3); // DES 14 -> +2, SAB 16 -> +3
  });

  it('Monge (Defesa sem Armadura) COM Escudo equipado: perde o bônus (volta a 10 + Destreza só)', () => {
    const itens = [itemEquipado('Escudo', 'escudo')];
    // Monge não é proficiente com Escudo, então nem o +2 do Escudo soma
    // — fica só 10 + mod. Destreza, mesmo o personagem tendo SAB 16.
    expect(calcularCAEquipado(itens, 14, 10, null, [], monge, [], 16)).toBe(10 + 2);
  });

  it('Monge (Defesa sem Armadura) COM armadura equipada: mod. Sabedoria não soma (só sem armadura)', () => {
    const itens = [itemEquipado('Couro Batido', 'armadura')];
    expect(calcularCAEquipado(itens, 14, 10, null, [], monge, [], 16)).toBe(12 + 2); // igual a qualquer outra classe
  });

  it('Monge sem `sabValor` passado: cai pro padrão (mod. +0), nunca quebra', () => {
    expect(calcularCAEquipado([], 14, 10, null, [], monge)).toBe(10 + 2 + 0);
  });
});

describe('calcularIniciativa', () => {
  it('sem o talento Alerta: só o mod. Destreza', () => {
    expect(calcularIniciativa(selecaoGuerreiro())).toBe(2); // DES 14 -> mod +2
  });

  it('com o talento Alerta: soma o Bônus de Proficiência do nível', () => {
    expect(calcularIniciativa(selecaoGuerreiro(), guerreiro, 1, ['alerta'])).toBe(2 + 2); // nível 1 = +2 de prof.
  });
});

describe('calcularPercepcaoPassiva', () => {
  it('sem proficiência em Percepção: 10 + mod. Sabedoria', () => {
    expect(calcularPercepcaoPassiva(selecaoGuerreiro(), 1)).toBe(11); // SAB 12 -> mod +1
  });

  it('com proficiência em Percepção: soma o Bônus de Proficiência do nível', () => {
    const s = selecaoGuerreiro({ periciasClasseEscolhidas: ['Percepção'] });
    expect(calcularPercepcaoPassiva(s, 1)).toBe(11 + 2);
  });
});

describe('calcularSalvaguardas', () => {
  it('soma o Bônus de Proficiência só nas 2 salvaguardas da classeOriginal (Guerreiro: Força e Constituição)', () => {
    const s = selecaoGuerreiro(); // FOR 15 (mod +2), DES 14 (mod +2), CON 13 (mod +1)
    const resultado = calcularSalvaguardas(s, guerreiro, 1);
    const forca = resultado.find((sv) => sv.atributo === 'FOR');
    const constituicao = resultado.find((sv) => sv.atributo === 'CON');
    const destreza = resultado.find((sv) => sv.atributo === 'DES');
    expect(forca?.proficiente).toBe(true);
    expect(forca?.mod).toBe(2 + bonusProficiencia(guerreiro, 1));
    expect(constituicao?.proficiente).toBe(true);
    expect(constituicao?.mod).toBe(1 + bonusProficiencia(guerreiro, 1));
    expect(destreza?.proficiente).toBe(false);
    expect(destreza?.mod).toBe(2); // só o mod. de Destreza, sem Bônus de Proficiência
  });

  it('borda: multiclasse — usa classeOriginal (1ª classe) pra decidir proficiência, nunca a classe ativa/extra (regra real, Livro do Jogador Cap. 2/3)', () => {
    const s = selecaoGuerreiro(); // mesmos atributos, mas a "classe original" é o Bardo aqui
    const resultado = calcularSalvaguardas(s, bardo, 1); // Bardo: Destreza e Carisma
    const forca = resultado.find((sv) => sv.atributo === 'FOR');
    const destreza = resultado.find((sv) => sv.atributo === 'DES');
    expect(forca?.proficiente).toBe(false); // Força NÃO é salvaguarda do Bardo
    expect(destreza?.proficiente).toBe(true);
    expect(destreza?.mod).toBe(2 + bonusProficiencia(bardo, 1));
  });

  it('Sobrevivente Disciplinado (7º parâmetro) dá proficiência em TODAS as salvaguardas, com linha própria', () => {
    const s = selecaoGuerreiro();
    const resultado = calcularSalvaguardas(s, guerreiro, 1, [], false, 0, true);
    expect(resultado.every((sv) => sv.proficiente)).toBe(true);
    const destreza = resultado.find((sv) => sv.atributo === 'DES');
    expect(destreza?.mod).toBe(2 + bonusProficiencia(guerreiro, 1));
    expect(destreza?.explicacao.linhas.some((l) => l.label.includes('Sobrevivente Disciplinado'))).toBe(true);
    // quem já era proficiente pela classe não ganha linha duplicada
    const forca = resultado.find((sv) => sv.atributo === 'FOR');
    expect(forca?.explicacao.linhas.some((l) => l.label.includes('Sobrevivente'))).toBe(false);
  });

  it('Mente Escorregadia (8º parâmetro) dá proficiência só em Sabedoria e Carisma, sem somar 2x', () => {
    const s = selecaoGuerreiro();
    const prof = bonusProficiencia(guerreiro, 15);
    const sv = (r: ReturnType<typeof calcularSalvaguardas>, a: string) => r.find((x) => x.atributo === a)!;
    const so = calcularSalvaguardas(s, guerreiro, 15, [], false, 0, false, true);
    expect(sv(so, 'SAB').mod).toBe(modificador(12) + prof);
    expect(sv(so, 'CAR').proficiente).toBe(true);
    expect(sv(so, 'SAB').explicacao.linhas.some((l) => l.label.includes('Mente Escorregadia'))).toBe(true);
    expect([sv(so, 'DES').proficiente, sv(so, 'INT').proficiente]).toEqual([false, false]);
    // borda: Sabedoria já veio do Resiliente, e Monge 14 já dá todas
    const junto = calcularSalvaguardas(s, guerreiro, 15, ['SAB'], false, 0, true, true);
    expect(sv(junto, 'SAB').mod).toBe(modificador(12) + prof);
    expect(sv(junto, 'SAB').explicacao.linhas.filter((l) => l.label.startsWith('Bônus de Proficiência'))).toHaveLength(1);
    expect(sv(junto, 'CAR').explicacao.linhas.filter((l) => l.label.startsWith('Bônus de Proficiência'))).toHaveLength(1);
  });

  it('borda: classeOriginal null (personagem ainda sem classe escolhida) devolve todas sem proficiência', () => {
    const s = selecaoGuerreiro();
    const resultado = calcularSalvaguardas(s, null, 1);
    expect(resultado.every((sv) => !sv.proficiente)).toBe(true);
  });

  it('Resiliente (4º parâmetro) soma proficiência extra num atributo que a classe não dá — linha própria na explicação', () => {
    const s = selecaoGuerreiro(); // Guerreiro: FOR e CON, sem SAB (SAB 12, mod +1)
    const resultado = calcularSalvaguardas(s, guerreiro, 1, ['SAB']);
    const sabedoria = resultado.find((sv) => sv.atributo === 'SAB');
    expect(sabedoria?.proficiente).toBe(true);
    expect(sabedoria?.mod).toBe(modificador(12) + bonusProficiencia(guerreiro, 1));
    expect(sabedoria?.explicacao.linhas.some((l) => l.label === 'Bônus de Proficiência (Resiliente)')).toBe(true);
  });

  it('borda: Resiliente num atributo que a classe JÁ dá proficiência não soma 2x nem duplica a linha', () => {
    const s = selecaoGuerreiro();
    const resultado = calcularSalvaguardas(s, guerreiro, 1, ['FOR']);
    const forca = resultado.find((sv) => sv.atributo === 'FOR');
    expect(forca?.mod).toBe(2 + bonusProficiencia(guerreiro, 1));
    expect(forca?.explicacao.linhas.filter((l) => l.label.startsWith('Bônus de Proficiência')).length).toBe(1);
  });

  it('Aura de Proteção (6º parâmetro) soma nas 6 salvaguardas, linha própria na explicação', () => {
    const s = selecaoGuerreiro(); // FOR 15 (mod +2), DES 14 (mod +2), CON 13 (mod +1), SAB 12 (mod +1)
    const resultado = calcularSalvaguardas(s, guerreiro, 1, [], false, 3);
    const forca = resultado.find((sv) => sv.atributo === 'FOR');
    const sabedoria = resultado.find((sv) => sv.atributo === 'SAB');
    expect(forca?.mod).toBe(2 + bonusProficiencia(guerreiro, 1) + 3); // proficiente + aura
    expect(sabedoria?.mod).toBe(modificador(12) + 3); // sem proficiência, só a aura
    expect(sabedoria?.explicacao.linhas.some((l) => l.label === 'Aura de Proteção')).toBe(true);
  });

  it('borda: Aura de Proteção omitida/0 não adiciona linha nenhuma (comportamento de sempre)', () => {
    const s = selecaoGuerreiro();
    const resultado = calcularSalvaguardas(s, guerreiro, 1);
    const forca = resultado.find((sv) => sv.atributo === 'FOR');
    expect(forca?.explicacao.linhas.some((l) => l.label === 'Aura de Proteção')).toBe(false);
  });
});

describe('calcularAtributosFinais', () => {
  it('explicacao tem só 1 linha (mod. do atributo), sem Bônus de Proficiência — teste de atributo puro nunca soma isso', () => {
    const s = selecaoGuerreiro(); // FOR 15 (mod +2)
    const resultado = calcularAtributosFinais(s);
    const forca = resultado.find((a) => a.atributo === 'FOR');
    expect(forca?.mod).toBe(2);
    expect(forca?.explicacao.linhas).toEqual([{ label: 'mod. FOR', valor: '+2' }]);
    expect(forca?.explicacao.total).toEqual({ label: 'FOR', valor: '+2' });
  });

  it('borda: atributo com mod. negativo formata o sinal certo (CAR 8 = mod -1)', () => {
    const s = selecaoGuerreiro(); // CAR 8 (mod -1)
    const resultado = calcularAtributosFinais(s);
    const carisma = resultado.find((a) => a.atributo === 'CAR');
    expect(carisma?.mod).toBe(-1);
    expect(carisma?.explicacao.total.valor).toBe('-1');
  });
});

describe('resolverVantagem', () => {
  it('só Vantagem: devolve "vantagem"', () => {
    expect(resolverVantagem(true, false)).toBe('vantagem');
  });

  it('só Desvantagem: devolve "desvantagem"', () => {
    expect(resolverVantagem(false, true)).toBe('desvantagem');
  });

  it('borda: as duas juntas se cancelam (nem Vantagem, nem Desvantagem)', () => {
    expect(resolverVantagem(true, true)).toBeUndefined();
  });

  it('borda: nenhuma das duas devolve undefined', () => {
    expect(resolverVantagem(false, false)).toBeUndefined();
  });
});

describe('calcularPericias (substituicaoForca — Conhecimento Primordial do Bárbaro)', () => {
  it('perícia da lista: troca mod. de Destreza pelo mod. de Força fornecido', () => {
    const s = selecaoGuerreiro(); // DES 14 -> mod +2, classe Guerreiro só pra ter atributos, não afeta a conta
    const semSubstituicao = calcularPericias(s, 1);
    const comSubstituicao = calcularPericias(s, 1, [], [], undefined, {
      ativa: true,
      mod: 5,
      pericias: ['Furtividade'],
    });
    const furtividadeSem = semSubstituicao.find((p) => p.nome === 'Furtividade');
    const furtividadeCom = comSubstituicao.find((p) => p.nome === 'Furtividade');
    expect(furtividadeSem?.atributo).toBe('DES');
    expect(furtividadeCom?.atributo).toBe('FOR');
    expect(furtividadeCom?.mod).toBe(5); // mod. de Força fornecido, não mais o mod. de Destreza
  });

  it('perícia FORA da lista: continua usando o atributo normal, mesmo com a substituição ativa', () => {
    const s = selecaoGuerreiro();
    const resultado = calcularPericias(s, 1, [], [], undefined, { ativa: true, mod: 5, pericias: ['Furtividade'] });
    const arcanismo = resultado.find((p) => p.nome === 'Arcanismo'); // Inteligência, não está na lista
    expect(arcanismo?.atributo).toBe('INT');
  });

  it('borda: ativa: false não muda nada, mesmo com a lista de perícias preenchida', () => {
    const s = selecaoGuerreiro();
    const resultado = calcularPericias(s, 1, [], [], undefined, { ativa: false, mod: 5, pericias: ['Furtividade'] });
    const furtividade = resultado.find((p) => p.nome === 'Furtividade');
    expect(furtividade?.atributo).toBe('DES');
  });

  it('proficiência continua somando o Bônus de Proficiência normalmente com a substituição ativa', () => {
    const s = selecaoGuerreiro({ periciasClasseEscolhidas: ['Furtividade'] });
    const resultado = calcularPericias(s, 1, [], [], undefined, { ativa: true, mod: 5, pericias: ['Furtividade'] });
    const furtividade = resultado.find((p) => p.nome === 'Furtividade');
    expect(furtividade?.proficiente).toBe(true);
    expect(furtividade?.mod).toBe(5 + bonusProficiencia(guerreiro, 1));
  });

  it('regra real é "PODE usar Força" (escolha do jogador, não obrigatório) — se o atributo normal for MELHOR, mantém ele', () => {
    // DES 18 (mod +4) claramente melhor que o mod. de Força fornecido (+1)
    const s = selecaoGuerreiro({ atributos: { FOR: 12, DES: 18, CON: 13, INT: 10, SAB: 12, CAR: 8 } });
    const resultado = calcularPericias(s, 1, [], [], undefined, { ativa: true, mod: 1, pericias: ['Furtividade'] });
    const furtividade = resultado.find((p) => p.nome === 'Furtividade');
    expect(furtividade?.atributo).toBe('DES');
    expect(furtividade?.mod).toBe(4); // mod. de Destreza (+4), não o de Força (+1) — Força seria pior
  });
});

describe('calcularPericias (periciasBonusExtras — ex: "Proficiências Bônus" do Colégio do Conhecimento)', () => {
  it('perícia fora de periciasBonusExtras continua "Sem proficiência"', () => {
    const s = selecaoGuerreiro();
    const resultado = calcularPericias(s, 1, [], ['Arcanismo']);
    const furtividade = resultado.find((p) => p.nome === 'Furtividade');
    expect(furtividade?.proficiente).toBe(false);
  });

  it('perícia listada em periciasBonusExtras vira proficiente (bônus inteiro, não dobrado)', () => {
    const s = selecaoGuerreiro();
    const resultado = calcularPericias(s, 1, [], ['Arcanismo']);
    const arcanismo = resultado.find((p) => p.nome === 'Arcanismo');
    expect(arcanismo?.proficiente).toBe(true);
    expect(arcanismo?.mod).toBe(0 + bonusProficiencia(guerreiro, 1)); // INT 10 -> mod 0
  });
});

describe('calcularPericias (perícia da espécie — Hábil do Humano)', () => {
  it('perícia em periciaEspecieEscolhida vira proficiente', () => {
    const s = selecaoGuerreiro({ periciaEspecieEscolhida: 'Arcanismo' });
    const resultado = calcularPericias(s, 1);
    const arcanismo = resultado.find((p) => p.nome === 'Arcanismo');
    expect(arcanismo?.proficiente).toBe(true);
  });

  it('sem periciaEspecieEscolhida (espécie sem Hábil, ou ainda não escolhida) não afeta nada', () => {
    const s = selecaoGuerreiro();
    const resultado = calcularPericias(s, 1);
    const arcanismo = resultado.find((p) => p.nome === 'Arcanismo');
    expect(arcanismo?.proficiente).toBe(false);
  });
});

describe('calcularPericias (multiclasse — nivelTotal separado de nivel-na-classe)', () => {
  it('caso normal — sem nivelTotal, usa o próprio nivel pro Bônus de Proficiência (comportamento de sempre)', () => {
    const s = selecaoGuerreiro({ periciasClasseEscolhidas: ['Furtividade'] });
    const resultado = calcularPericias(s, 1);
    expect(resultado.find((p) => p.nome === 'Furtividade')?.mod).toBe(modificador(s.atributos.DES ?? 10) + bonusProficiencia(guerreiro, 1));
  });

  it('caso de borda — com nivelTotal, o Bônus de Proficiência usa o TOTAL, não o nivel-na-classe', () => {
    const s = selecaoGuerreiro({ periciasClasseEscolhidas: ['Furtividade'] });
    const resultado = calcularPericias(s, 1, [], [], 5);
    expect(resultado.find((p) => p.nome === 'Furtividade')?.mod).toBe(modificador(s.atributos.DES ?? 10) + bonusProficiencia(guerreiro, 5));
  });
});

describe('calcularProficienciasFerramenta', () => {
  it('lista só as ferramentas concedidas (Classe), com mod. atributo + Bônus de Proficiência', () => {
    const s = selecaoGuerreiro({ ferramentasClasseEscolhidas: ['Ferramentas de Ladrão'] }); // Destreza
    const resultado = calcularProficienciasFerramenta(s, 1);
    expect(resultado).toHaveLength(1);
    expect(resultado[0].nome).toBe('Ferramentas de Ladrão');
    expect(resultado[0].atributo).toBe('DES');
    expect(resultado[0].mod).toBe(2 + bonusProficiencia(guerreiro, 1)); // DES 14 -> mod +2
  });

  it('sem nenhuma ferramenta concedida, devolve lista vazia (borda)', () => {
    expect(calcularProficienciasFerramenta(selecaoGuerreiro(), 1)).toEqual([]);
  });

  it('não duplica quando a mesma ferramenta vem de mais de uma fonte (Origem + Classe)', () => {
    const s = selecaoGuerreiro({
      origem: 'Andarilho', // ferramenta fixa: Ferramentas de Ladrão
      ferramentasClasseEscolhidas: ['Ferramentas de Ladrão'],
    });
    const resultado = calcularProficienciasFerramenta(s, 1);
    expect(resultado).toHaveLength(1);
  });

  it('multiclasse — ferramentasBonusExtras soma sem duplicar (ex: Instrumento escolhido ao multiclassar pra Bardo)', () => {
    const s = selecaoGuerreiro();
    const resultado = calcularProficienciasFerramenta(s, 1, ['Alaúde']);
    expect(resultado).toHaveLength(1);
    expect(resultado[0].nome).toBe('Alaúde');
  });
});

describe('periciasProficientes (Talento de Origem + Versátil)', () => {
  it('inclui a parte de perícia de proficienciasTalentoOrigemEscolhidas (ex: Habilidoso pego pela Origem)', () => {
    const s = selecaoGuerreiro({ proficienciasTalentoOrigemEscolhidas: ['Medicina', 'Ferramentas de Ladrão'] });
    expect(periciasProficientes(s)).toContain('Medicina');
    expect(periciasProficientes(s)).not.toContain('Ferramentas de Ladrão');
  });

  it('inclui a parte de perícia da gaveta separada do Versátil, sem duplicar a de proficienciasTalentoOrigemEscolhidas', () => {
    const s = selecaoGuerreiro({
      proficienciasTalentoOrigemEscolhidas: ['Medicina'],
      proficienciasTalentoEspecieEscolhidas: ['Medicina', 'Percepção'],
    });
    const resultado = periciasProficientes(s);
    expect(resultado.filter((p) => p === 'Medicina')).toHaveLength(1);
    expect(resultado).toContain('Percepção');
  });

  it('sem nenhum talento com escolha de perícia, não quebra (borda)', () => {
    expect(periciasProficientes(selecaoGuerreiro())).toEqual([]);
  });
});

describe('ferramentasProficientes (Talento de Origem + Versátil)', () => {
  it('inclui a parte de ferramenta das duas gavetas (Origem e Versátil) ao mesmo tempo', () => {
    const s = selecaoGuerreiro({
      proficienciasTalentoOrigemEscolhidas: ['Ferramentas de Ladrão'],
      proficienciasTalentoEspecieEscolhidas: ['Ferramentas de Navegador'],
    });
    const resultado = ferramentasProficientes(s);
    expect(resultado).toContain('Ferramentas de Ladrão');
    expect(resultado).toContain('Ferramentas de Navegador');
  });

  it('sem nenhuma ferramenta de talento, devolve só o que vier de Origem/Classe (borda)', () => {
    expect(ferramentasProficientes(selecaoGuerreiro())).toEqual([]);
  });
});

describe('calcularPericias (Pau pra Toda Obra resolvido por quem chama — multiclasse)', () => {
  it('flag true dá metade do Bônus de Proficiência em perícia sem proficiência, mesmo com a classe da criação sem a característica', () => {
    const s = selecaoGuerreiro();
    const sem = calcularPericias(s, 1, [], [], undefined, undefined, false, false).find((p) => p.nome === 'Arcanismo');
    const com = calcularPericias(s, 1, [], [], undefined, undefined, false, true).find((p) => p.nome === 'Arcanismo');
    expect(sem?.proficiente).toBe(false);
    expect((com?.mod ?? 0) - (sem?.mod ?? 0)).toBe(1); // nível 1: Bônus +2, metade = +1
  });

  it('flag omitida mantém o comportamento de sempre (decide pela classe/nível)', () => {
    const s = selecaoGuerreiro();
    const padrao = calcularPericias(s, 1).find((p) => p.nome === 'Arcanismo');
    const falso = calcularPericias(s, 1, [], [], undefined, undefined, false, false).find((p) => p.nome === 'Arcanismo');
    expect(padrao?.mod).toBe(falso?.mod);
  });

  it('perícia em que já é proficiente não ganha o bônus extra', () => {
    const s = selecaoGuerreiro({ periciaEspecieEscolhida: 'Arcanismo' });
    const sem = calcularPericias(s, 1, [], [], undefined, undefined, false, false).find((p) => p.nome === 'Arcanismo');
    const com = calcularPericias(s, 1, [], [], undefined, undefined, false, true).find((p) => p.nome === 'Arcanismo');
    expect(com?.mod).toBe(sem?.mod);
  });
});

describe('bonusProficiencia acima do nível 20 (Char Multiclasse, nível total 140)', () => {
  it('vale o maior bônus da tabela (+6), não o +2 do nível 1', () => {
    expect(bonusProficiencia(guerreiro, 20)).toBe(6);
    expect(bonusProficiencia(guerreiro, 21)).toBe(6);
    expect(bonusProficiencia(guerreiro, 140)).toBe(6);
  });

  it('até o 20 nada muda', () => {
    expect(bonusProficiencia(guerreiro, 1)).toBe(2);
    expect(bonusProficiencia(guerreiro, 17)).toBe(6);
  });
});
