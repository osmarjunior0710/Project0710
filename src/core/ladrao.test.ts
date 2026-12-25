import { describe, expect, it } from 'vitest';
import { classes } from '../data/rulesets/dnd2024/classes';
import { caracteristicasClasse } from '../data/rulesets/dnd2024/caracteristicasClasse';
import { caracteristicasSubclasse } from '../data/rulesets/dnd2024/caracteristicasSubclasse';
import { ID_CARACTERISTICA_CLASSE } from '../data/rulesets/dnd2024/idsCaracteristicasClasse';
import { ID_CARACTERISTICA_SUBCLASSE } from '../data/rulesets/dnd2024/idsCaracteristicasSubclasse';
import { ehPlaceholder } from '../data/rulesets/dnd2024/statusImplementacao';
import { subclassesDisponiveisParaTeste } from './geradorPersonagemTeste';
import { caracteristicasSubclasseAcumuladas } from './levelUp';
import {
  temAndarilhoDeTelhadosLadrao,
  temFurtividadeSupremaLadrao,
  temMaoLeveLadrao,
  temReflexosDeLadrao,
  temUsarDispositivoMagicoLadrao,
} from './ladrao';

describe('Ladrão — características por nível', () => {
  const casos: [string, (n: number, s: string | null) => boolean, number][] = [
    ['Andarilho de Telhados', temAndarilhoDeTelhadosLadrao, 3],
    ['Mão Leve', temMaoLeveLadrao, 3],
    ['Furtividade Suprema', temFurtividadeSupremaLadrao, 9],
    ['Usar Dispositivo Mágico', temUsarDispositivoMagicoLadrao, 13],
    ['Reflexos de Ladrão', temReflexosDeLadrao, 17],
  ];
  it.each(casos)('%s: começa no nível certo e só com a subclasse Ladrão', (_nome, tem, nivel) => {
    expect(tem(nivel - 1, 'Ladrão')).toBe(false);
    expect(tem(nivel, 'Ladrão')).toBe(true);
    expect(tem(20, 'Ladrão')).toBe(true);
    expect(tem(20, 'Assassino')).toBe(false);
    expect(tem(20, null)).toBe(false);
  });

  it('os níveis do Ladrão batem com as vagas de subclasse da progressão do Ladino', () => {
    const ladino = classes.find((c) => c.nome === 'Ladino')!;
    const vagas = ladino.progressao.filter((p) => p.caracteristicas.includes('Característica de Subclasse')).map((p) => p.nivel);
    const doLadrao = new Set(caracteristicasSubclasse.filter((c) => c.subclasse === 'Ladrão').map((c) => c.nivel));
    expect([...doLadrao]).toEqual([ladino.nivelSubclasse, ...vagas]);
  });

  it('a lista do Perfil leva o status junto (é ele que mostra o [PH])', () => {
    const lista = caracteristicasSubclasseAcumuladas('Ladrão', 20);
    expect(lista).toHaveLength(5);
    for (const c of lista) expect(c.statusImplementacao, c.nome).toBeDefined();
  });

  it('das subclasses de Ladino, só o Ladrão pode ser escolhido', () => {
    expect(subclassesDisponiveisParaTeste('Ladino').map((s) => s.nome)).toEqual(['Ladrão']);
  });

  it('toda característica [PH] de Ladino e Ladrão já tem ID estável', () => {
    const ids = new Set<string>([...Object.values(ID_CARACTERISTICA_CLASSE), ...Object.values(ID_CARACTERISTICA_SUBCLASSE)]);
    const pendentes = [...caracteristicasClasse, ...caracteristicasSubclasse].filter(
      (c) => c.classe === 'Ladino' && ehPlaceholder(c.statusImplementacao),
    );
    expect(pendentes.length).toBeGreaterThan(0);
    for (const c of pendentes) expect(ids.has(c.nome), c.nome).toBe(true);
  });
});
