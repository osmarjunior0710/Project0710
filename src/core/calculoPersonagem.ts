// Motor de cálculo da Ficha — Entrega A1. Fórmulas especificadas em
// PENDENCIAS.md ("Motor de cálculo da Ficha final ainda não existe").
// Zero constante de D&D hardcoded aqui: tudo lido de data/rulesets/.

import { atributosOrdem, type Atributo } from '../data/wizardFixtures';
import { classes, type Classe } from '../data/rulesets/dnd2024/classes';
import { origens } from '../data/rulesets/dnd2024/origens';
import { armaduras } from '../data/rulesets/dnd2024/armaduras';
import { pericias } from '../data/rulesets/dnd2024/pericias';
import { gruposFerramenta } from '../data/rulesets/dnd2024/ferramentas';
import { talentos, type EfeitoMecanicoTalento } from '../data/rulesets/dnd2024/talentos';
import { estilosDeLuta } from '../data/rulesets/dnd2024/estilosDeLuta';
import { ID_CARACTERISTICA_CLASSE } from '../data/rulesets/dnd2024/idsCaracteristicasClasse';
import { proficienciasIniciaisClasse } from '../data/rulesets/dnd2024/classesProficienciasIniciais';
import { modificador, valorFinalAtributo, type WizardSelection } from './personagem';
import { resumoEquipado } from './equipamento';
import { caracteristicaDesbloqueada } from './levelUp';
import { aplicarCampeaoPrimitivo, rotuloCapstoneDoAtributo, type TemCapstone } from './campeaoPrimitivo';
import type { ItemMochila } from './mochila';
import { classeProficienteComArmadura } from './proficienciaArmadura';

const ATRIBUTO_POR_NOME_COMPLETO: Record<string, Atributo> = {
  Força: 'FOR',
  Destreza: 'DES',
  Constituição: 'CON',
  Inteligência: 'INT',
  Sabedoria: 'SAB',
  Carisma: 'CAR',
};

/** Inverso de `ATRIBUTO_POR_NOME_COMPLETO` — nome completo pra exibir
 * (ex.: rótulo "Salvaguarda de Força"), a partir da sigla. Exportado
 * pra `core/conjuracaoDeTalento.ts` reaproveitar (CLAUDE.md §6.5) em
 * vez de duplicar o mapa. */
export const NOME_COMPLETO_POR_ATRIBUTO = Object.fromEntries(
  Object.entries(ATRIBUTO_POR_NOME_COMPLETO).map(([nome, sigla]) => [sigla, nome]),
) as Record<Atributo, string>;

/** Procura, entre os IDs de talento em `talentosAtuais`, um cujo
 * `efeitoMecanico.tipo` seja `tipo` — devolve o efeito inteiro (já
 * tipado) ou `null`. Usado pelos cálculos da Fase 4 (Alerta, Mestre
 * em Armaduras Médias, ...) pra não repetir o mesmo `.find()` em cada
 * função. */
export function efeitoMecanicoDoTalento<T extends EfeitoMecanicoTalento['tipo']>(
  talentosAtuais: string[] | undefined,
  tipo: T,
): Extract<EfeitoMecanicoTalento, { tipo: T }> | null {
  if (!talentosAtuais || talentosAtuais.length === 0) return null;
  for (const id of talentosAtuais) {
    const t = talentos.find((x) => x.id === id);
    if (t?.efeitoMecanico?.tipo === tipo) {
      return t.efeitoMecanico as Extract<EfeitoMecanicoTalento, { tipo: T }>;
    }
  }
  return null;
}

function temEfeitoMecanico(talentosAtuais: string[] | undefined, tipo: EfeitoMecanicoTalento['tipo']): boolean {
  return efeitoMecanicoDoTalento(talentosAtuais, tipo) !== null;
}

export function classeDaSelecao(selection: WizardSelection): Classe | null {
  return classes.find((c) => c.nome === selection.classe) ?? null;
}

function parseDadoDeVida(dado: string): number {
  return parseInt(dado.replace(/[^0-9]/g, ''), 10) || 8;
}

/** Bônus de Proficiência pelo nível (o TOTAL do personagem, ver chamadores). Acima do nível 20 — só acontece no Char Multiclasse de teste
 * (todas as classes no 20, nível total 140) — vale o MAIOR bônus da tabela (+6), nunca cai pro +2 do nível 1. */
export function bonusProficiencia(classe: Classe, nivel: number): number {
  const nivelMaximo = Math.max(...classe.progressao.map((p) => p.nivel));
  const nivelConsultado = Math.min(nivel, nivelMaximo);
  const linha = classe.progressao.find((p) => p.nivel === nivelConsultado) ?? classe.progressao[0];
  return parseInt(linha.bonusProficiencia.replace(/[^0-9]/g, ''), 10) || 2;
}

/** Tenacidade Anã (Anão): PV máximo +1 já no nível 1, e mais +1 a cada
 * nível ganho depois — único traço de espécie hoje que afeta PV
 * máximo diretamente (nenhuma sub-escolha envolvida, vale pra todo
 * Anão). Reaproveitado por `calcularPvMaximoNivel1`/
 * `explicarPvMaximoNivel1` (nível 1) e por quem soma PV de Level Up
 * (`LevelUpShell`, `levelUpAleatorio.ts`, `geradorPersonagemTeste.ts`)
 * — cada um soma esse mesmo valor 1x por nível ganho. */
export function bonusPvPorNivelDaEspecie(selection: WizardSelection): number {
  return selection.especie === 'Anão' ? 1 : 0;
}

/** Talento de Origem com `efeitoMecanico.tipo === 'bonus-pv-por-nivel'`
 * (hoje só Vigoroso, Origem Fazendeiro) — `null` se a origem atual não
 * tiver um. Só olha o talento da ORIGEM (nunca `talentosGeraisAtuais`)
 * porque esse tipo de talento é categoria "Origem": só alcançável pela
 * Origem ou pelo traço Versátil do Humano (ambos resolvidos no nível 1
 * da criação — ver `PENDENCIAS.md`/`EmDev.md` sobre o gap do Versátil). */
function talentoComBonusPvPorNivel(selection: WizardSelection) {
  const origemSelecionada = origens.find((o) => o.nome === selection.origem);
  const talento = origemSelecionada ? talentos.find((t) => t.id === origemSelecionada.talentoOrigemId) : undefined;
  return talento?.efeitoMecanico?.tipo === 'bonus-pv-por-nivel' ? talento : null;
}

/** Vigoroso: PV máximo +2 por nível de personagem. O livro descreve
 * como "+2x nível ao pegar o talento, +2 a cada nível seguinte" — como
 * só é alcançável no nível 1 da criação (ver `talentoComBonusPvPorNivel`),
 * isso colapsa num valor fixo por nível, mesmo padrão de
 * `bonusPvPorNivelDaEspecie` (Tenacidade Anã). Reaproveitado nos mesmos
 * lugares (nível 1 e cada Level Up). */
export function bonusPvPorNivelDoTalento(selection: WizardSelection): number {
  const talento = talentoComBonusPvPorNivel(selection);
  return talento?.efeitoMecanico?.tipo === 'bonus-pv-por-nivel' ? talento.efeitoMecanico.porNivel : 0;
}

/** Nome do talento por trás de `bonusPvPorNivelDoTalento` (ex.:
 * "Vigoroso") — `null` se nenhum ativo. Só pro texto explicativo. */
export function nomeTalentoBonusPvPorNivel(selection: WizardSelection): string | null {
  return talentoComBonusPvPorNivel(selection)?.nome ?? null;
}

/** Nomes de todo bônus fixo de PV-por-nível já ativo (espécie e/ou
 * talento) — usado só pra montar o texto explicativo ("Tenacidade Anã",
 * "Vigoroso", etc.), nunca pro valor em si. */
export function rotulosBonusPvPorNivel(selection: WizardSelection): string[] {
  const rotulos: string[] = [];
  if (bonusPvPorNivelDaEspecie(selection) > 0) rotulos.push('Tenacidade Anã');
  const nomeTalento = nomeTalentoBonusPvPorNivel(selection);
  if (nomeTalento) rotulos.push(nomeTalento);
  return rotulos;
}

/**
 * Nível 1 nunca rola nem tira média — dado de vida MÁXIMO + mod. CON.
 * Exceções de classe pra PV (nenhuma conhecida hoje) entrariam aqui.
 */
export function calcularPvMaximoNivel1(selection: WizardSelection): number | null {
  const classe = classeDaSelecao(selection);
  const conValor = valorFinalAtributo(selection, 'CON');
  if (!classe || conValor === null) return null;
  return (
    parseDadoDeVida(classe.dadoDeVida) +
    modificador(conValor) +
    bonusPvPorNivelDaEspecie(selection) +
    bonusPvPorNivelDoTalento(selection)
  );
}

/** Item de armadura (se houver) escolhido no equipamento inicial da classe. */
function armaduraEquipadaInicial(selection: WizardSelection): (typeof armaduras)[number] | null {
  const classe = classeDaSelecao(selection);
  if (!classe || !selection.equipamentoClasseEscolhido) return null;
  const proficiencias = proficienciasIniciaisClasse[classe.id];
  if (!proficiencias) return null;
  const opcao = proficiencias.equipamentoInicial.find((o) => o.rotulo === selection.equipamentoClasseEscolhido);
  if (!opcao) return null;
  for (const item of opcao.itens) {
    const armadura = armaduras.find((a) => a.nome === item.nome);
    if (armadura) return armadura;
  }
  return null;
}

/** `tetoDesOverride` substitui o teto de mod. Destreza lido da planilha
 * (ex: Mestre em Armaduras Médias eleva de 2 pra 3) — sem efeito em
 * armadura sem teto (Leve) ou de valor fixo (Pesada). */
function caPelaArmadura(classeArmadura: string, desMod: number, tetoDesOverride?: number): number {
  const fixo = classeArmadura.match(/^(\d+)$/);
  if (fixo) return parseInt(fixo[1], 10);
  const comTeto = classeArmadura.match(/^(\d+)\s*\+\s*modificador de Des\s*\(máx\.?\s*(\d+)\)$/i);
  if (comTeto) {
    const teto = tetoDesOverride ?? parseInt(comTeto[2], 10);
    return parseInt(comTeto[1], 10) + Math.min(desMod, teto);
  }
  const semTeto = classeArmadura.match(/^(\d+)\s*\+\s*modificador de Des$/i);
  if (semTeto) return parseInt(semTeto[1], 10) + desMod;
  return 10 + desMod;
}

/**
 * CA nível 1 (resumo do wizard, antes da Mochila existir). Exceções de
 * classe (Bárbaro/Monge, ver `DEFESA_SEM_ARMADURA_POR_CLASSE` acima)
 * entram aqui igual já entram em `calcularCAEquipado` — sem armadura
 * nem escudo nessa etapa do wizard (ainda não dá pra equipar Escudo
 * aqui), então o caso "perde com Escudo" nunca se aplica nesta função.
 */
export function calcularCA(selection: WizardSelection): number | null {
  const desValor = valorFinalAtributo(selection, 'DES');
  if (desValor === null) return null;
  const desMod = modificador(desValor);
  const armadura = armaduraEquipadaInicial(selection);
  if (armadura) return caPelaArmadura(armadura.classeArmadura, desMod);
  const defesaInfo = defesaSemArmaduraDaClasse(classeDaSelecao(selection));
  const bonusSemArmadura = defesaInfo ? modificador(valorFinalAtributo(selection, defesaInfo.atributo) ?? 10) : 0;
  return 10 + desMod + bonusSemArmadura;
}

/** Bônus de CA de um Escudo, a partir do texto da coluna "Classe de
 * Armadura" na planilha (hoje sempre "+2", mas lido do dado mesmo
 * assim — zero constante de D&D hardcoded). */
function bonusEscudo(classeArmaduraEscudo: string): number {
  const m = classeArmaduraEscudo.match(/\+(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

/**
 * CA lida do que está EQUIPADO AGORA na Mochila (Armadura + Escudo nos
 * slots — ver `core/equipamento.ts`), não da escolha do wizard na
 * criação (essa continua em `calcularCA`, usada só no Resumo do
 * wizard, antes da Mochila existir como estado). Sem armadura
 * equipada = 10 + mod. Destreza (padrão "sem armadura").
 */
/** Bônus de CA dos talentos/Estilo de Luta já implementados na Fase 4
 * (Defensivo, Mestre em Armaduras Médias) — reaproveitado por
 * `calcularCAEquipado` e `explicarCAEquipado`. */
function bonusCaFase4(
  armaduraCatalogo: (typeof armaduras)[number] | undefined,
  desValor: number,
  estiloDeLutaEscolhido: string | null | undefined,
  talentosAtuais: string[] | undefined,
) {
  const estilo = estiloDeLutaEscolhido ? estilosDeLuta.find((e) => e.nome === estiloDeLutaEscolhido) : undefined;
  const defensivoBonus =
    armaduraCatalogo && estilo?.efeitoMecanico?.tipo === 'bonus-ca-com-armadura' ? estilo.efeitoMecanico.bonus : 0;
  const mestreArmadurasMedias = efeitoMecanicoDoTalento(talentosAtuais, 'teto-des-armadura-media');
  const usaTetoMestre =
    mestreArmadurasMedias !== null && armaduraCatalogo?.categoria.startsWith('Armadura Média') === true && desValor >= mestreArmadurasMedias.desMinima;
  return { defensivoBonus, tetoDesOverride: usaTetoMestre ? mestreArmadurasMedias.tetoDes : undefined };
}

/** `true` = soma o bônus de CA do escudo — só quando `classe` não é
 * passada (chamadas antigas, ex.: resumo do wizard antes de terminar a
 * criação) OU quando a classe realmente tem treinamento com Escudos
 * (SDD "Penalidades por Falta de Proficiência" — sem isso, o número de
 * CA não muda, só não soma o bônus do escudo). */
function proficienteComEscudo(
  classe: Classe | null | undefined,
  talentosAtuais: string[] | undefined,
  classesExtrasNomes?: string[],
): boolean {
  if (!classe) return true;
  return classeProficienteComArmadura(classe, 'Escudos', talentosAtuais, classesExtrasNomes);
}

/** Defesa sem Armadura — 2º atributo somado além de Destreza, e se o
 * bônus continua valendo empunhando Escudo (DECISOES-DADOS.md "Cálculo
 * de CA — Bárbaro e Monge têm regra própria", único par de exceções do
 * núcleo). Nunca comparar `classe.nome` espalhado pelo resto do
 * código — só este lookup. */
const DEFESA_SEM_ARMADURA_POR_CLASSE: Record<string, { atributo: Atributo; perdeComEscudo: boolean }> = {
  Bárbaro: { atributo: 'CON', perdeComEscudo: false },
  Monge: { atributo: 'SAB', perdeComEscudo: true },
};

/** `true` = a classe tem "Defesa sem Armadura" própria (Bárbaro/Monge
 * nível 1 — sem armadura, CA base soma um 2º atributo além de
 * Destreza). Checado pela progressão em vez do nível atual porque,
 * quando presente, essa característica sempre é de nível 1 — nunca
 * falta checar "desbloqueou ainda?" pra quem já existe como
 * personagem. */
function temDefesaSemArmadura(classe: Classe | null | undefined): boolean {
  return classe?.progressao.some((p) => p.caracteristicas.includes(ID_CARACTERISTICA_CLASSE.defesaSemArmadura)) ?? false;
}

/** Entrada de `DEFESA_SEM_ARMADURA_POR_CLASSE` pra essa classe, só se
 * ela realmente tiver a característica (`temDefesaSemArmadura`) — evita
 * repetir as duas checagens em todo call site. */
function defesaSemArmaduraDaClasse(classe: Classe | null | undefined) {
  if (!temDefesaSemArmadura(classe)) return null;
  return (classe && DEFESA_SEM_ARMADURA_POR_CLASSE[classe.nome]) ?? null;
}

export function calcularCAEquipado(
  itensMochila: ItemMochila[],
  desValor: number,
  conValor: number,
  estiloDeLutaEscolhido?: string | null,
  talentosAtuais?: string[],
  classe?: Classe | null,
  classesExtrasNomes?: string[],
  /** Só precisa vir preenchido pra classe com Defesa sem Armadura
   * baseada em Sabedoria (Monge) — ver `DEFESA_SEM_ARMADURA_POR_CLASSE`. */
  sabValor?: number,
): number {
  const desMod = modificador(desValor);
  const { armadura, escudo } = resumoEquipado(itensMochila);
  const armaduraCatalogo = armadura ? armaduras.find((a) => a.nome === armadura.nome) : undefined;
  const { defensivoBonus, tetoDesOverride } = bonusCaFase4(armaduraCatalogo, desValor, estiloDeLutaEscolhido, talentosAtuais);
  const escudoCatalogo = escudo ? armaduras.find((a) => a.nome === escudo.nome) : undefined;
  const defesaInfo = defesaSemArmaduraDaClasse(classe);
  // Monge perde o bônus com Escudo equipado (mesmo sem proficiência
  // nele) — Bárbaro mantém (DECISOES-DADOS.md "Cálculo de CA").
  const semArmaduraAtiva = !armaduraCatalogo && defesaInfo !== null && !(escudoCatalogo && defesaInfo.perdeComEscudo);
  const valorSegundoAtributo = defesaInfo?.atributo === 'SAB' ? (sabValor ?? 10) : conValor;
  const bonusSemArmadura = semArmaduraAtiva ? modificador(valorSegundoAtributo) : 0;
  const base = armaduraCatalogo
    ? caPelaArmadura(armaduraCatalogo.classeArmadura, desMod, tetoDesOverride)
    : 10 + desMod + bonusSemArmadura;
  const bonus =
    escudoCatalogo && proficienteComEscudo(classe, talentosAtuais, classesExtrasNomes) ? bonusEscudo(escudoCatalogo.classeArmadura) : 0;
  return base + bonus + defensivoBonus;
}

/** Explicação estruturada da `calcularCAEquipado`, pro popup do "ⓘ". */
export function explicarCAEquipado(
  itensMochila: ItemMochila[],
  desValor: number,
  conValor: number,
  estiloDeLutaEscolhido?: string | null,
  talentosAtuais?: string[],
  classe?: Classe | null,
  classesExtrasNomes?: string[],
  sabValor?: number,
): ExplicacaoCalculo {
  const desMod = modificador(desValor);
  const { armadura, escudo } = resumoEquipado(itensMochila);
  const armaduraCatalogo = armadura ? armaduras.find((a) => a.nome === armadura.nome) : undefined;
  const escudoCatalogo = escudo ? armaduras.find((a) => a.nome === escudo.nome) : undefined;
  const escudoProficiente = proficienteComEscudo(classe, talentosAtuais, classesExtrasNomes);
  const bonus = escudoCatalogo && escudoProficiente ? bonusEscudo(escudoCatalogo.classeArmadura) : 0;
  const { defensivoBonus, tetoDesOverride } = bonusCaFase4(armaduraCatalogo, desValor, estiloDeLutaEscolhido, talentosAtuais);
  const defesaInfo = defesaSemArmaduraDaClasse(classe);
  const semArmaduraAtiva = defesaInfo !== null && !(escudoCatalogo && defesaInfo.perdeComEscudo);
  const nomeAtributo = defesaInfo?.atributo === 'SAB' ? 'Sabedoria' : 'Constituição';
  const valorSegundoAtributo = defesaInfo?.atributo === 'SAB' ? (sabValor ?? 10) : conValor;

  const linhas: LinhaExplicacao[] = [];
  let base: number;
  if (!armaduraCatalogo) {
    linhas.push({ label: 'Sem armadura (base)', valor: '10' });
    linhas.push({ label: 'mod. Destreza', valor: fmtMod(desMod) });
    const bonusSemArmadura = semArmaduraAtiva ? modificador(valorSegundoAtributo) : 0;
    if (defesaInfo !== null) {
      linhas.push({
        label: semArmaduraAtiva
          ? `mod. ${nomeAtributo} (Defesa sem Armadura)`
          : `Defesa sem Armadura perdida (Escudo equipado)`,
        valor: semArmaduraAtiva ? fmtMod(bonusSemArmadura) : '+0',
      });
    }
    base = 10 + desMod + bonusSemArmadura;
  } else {
    const ca = caPelaArmadura(armaduraCatalogo.classeArmadura, desMod, tetoDesOverride);
    const teto = armaduraCatalogo.classeArmadura.match(/máx\.?\s*(\d+)/i);
    const baseMatch = armaduraCatalogo.classeArmadura.match(/^(\d+)/);
    const baseArmadura = baseMatch ? parseInt(baseMatch[1], 10) : ca - desMod;
    linhas.push({ label: `${armaduraCatalogo.nome} (base)`, valor: `${baseArmadura}` });
    linhas.push({
      label: teto
        ? `mod. Destreza (máx. ${tetoDesOverride ?? teto[1]}${tetoDesOverride !== undefined ? ' — Mestre em Armaduras Médias' : ''})`
        : 'mod. Destreza',
      valor: fmtMod(ca - baseArmadura),
    });
    base = ca;
  }
  if (escudoCatalogo) {
    linhas.push({
      label: escudoProficiente ? `${escudoCatalogo.nome} equipado` : `${escudoCatalogo.nome} (sem treinamento)`,
      valor: escudoProficiente ? fmtMod(bonus) : '+0',
    });
  }
  if (defensivoBonus > 0) {
    linhas.push({ label: 'Estilo de Luta: Defensivo', valor: fmtMod(defensivoBonus) });
  }
  return {
    linhas,
    total: { label: 'Classe de Armadura', valor: `${base + bonus + defensivoBonus}` },
  };
}

function proficienteEmPericia(selection: WizardSelection, pericia: string): boolean {
  const origem = origens.find((o) => o.nome === selection.origem);
  if (origem?.pericias.includes(pericia)) return true;
  return selection.periciasClasseEscolhidas.includes(pericia);
}

export function calcularPercepcaoPassiva(
  selection: WizardSelection,
  nivel: number = 1,
  /** Corpo e Mente (Monge 20) soma na Sabedoria — ver `core/campeaoPrimitivo.ts`. */
  capstones: TemCapstone = false,
): number | null {
  const sabBase = valorFinalAtributo(selection, 'SAB');
  const classe = classeDaSelecao(selection);
  if (sabBase === null || !classe) return null;
  const sabValor = aplicarCampeaoPrimitivo(sabBase, 'SAB', capstones);
  const proficiente = proficienteEmPericia(selection, 'Percepção');
  const bonus = proficiente ? bonusProficiencia(classe, nivel) : 0;
  return 10 + modificador(sabValor) + bonus;
}

/** `classe`/`nivel`/`talentosAtuais` só entram no cálculo pro bônus do
 * talento Alerta (Fase 4) — opcionais porque `calcularIniciativa`
 * também é chamada no Resumo do wizard, antes de o personagem ter
 * nível/talentos de verdade. */
export function calcularIniciativa(
  selection: WizardSelection,
  classe?: Classe | null,
  nivel?: number,
  talentosAtuais?: string[],
  /** Corpo e Mente (Monge 20) soma na Destreza — ver `core/campeaoPrimitivo.ts`. */
  capstones: TemCapstone = false,
): number | null {
  const desBase = valorFinalAtributo(selection, 'DES');
  if (desBase === null) return null;
  const desValor = aplicarCampeaoPrimitivo(desBase, 'DES', capstones);
  const temAlerta = temEfeitoMecanico(talentosAtuais, 'bonus-iniciativa-bonus-proficiencia');
  const bonusAlerta = temAlerta && classe && nivel ? bonusProficiencia(classe, nivel) : 0;
  return modificador(desValor) + bonusAlerta;
}

export interface AtributoFinal {
  atributo: Atributo;
  valor: number;
  mod: number;
  /** Só 1 linha hoje (o mod. do atributo, sem Bônus de Proficiência —
   * teste de atributo puro nunca soma isso) — existe pro popup "ⓘ"/
   * quebra do popup de rolagem (B7) já funcionar de graça no dia que
   * algo passar a somar aqui (ex.: item mágico "+2 em Testes de
   * FOR"), sem precisar mexer na tela de novo. */
  explicacao: ExplicacaoCalculo;
}

/** `temCampeaoPrimitivo` — Bárbaro nível 20 (ver `core/campeaoPrimitivo.ts`).
 * `false`/omitido = comportamento de sempre, sem bônus. */
export function calcularAtributosFinais(selection: WizardSelection, temCampeaoPrimitivo: TemCapstone = false): AtributoFinal[] {
  return atributosOrdem
    .map((atributo) => {
      const valorBase = valorFinalAtributo(selection, atributo);
      if (valorBase === null) return null;
      const valor = aplicarCampeaoPrimitivo(valorBase, atributo, temCampeaoPrimitivo);
      const mod = modificador(valor);
      const aplicouCampeao = valor !== valorBase;
      return {
        atributo,
        valor,
        mod,
        explicacao: {
          linhas: aplicouCampeao
            ? [
                { label: `${atributo} base`, valor: `${valorBase}` },
                { label: rotuloCapstoneDoAtributo(atributo), valor: fmtMod(valor - valorBase) },
                { label: `mod. ${atributo}`, valor: fmtMod(mod) },
              ]
            : [{ label: `mod. ${atributo}`, valor: fmtMod(mod) }],
          total: { label: `${atributo}`, valor: fmtMod(mod) },
        },
      };
    })
    .filter((a): a is AtributoFinal => a !== null);
}

export interface LinhaExplicacao {
  label: string;
  valor: string;
}

/** Explicação estruturada pro popup do "ⓘ": cada linha é uma parcela
 * da conta (efeito à esquerda, valor à direita), `total` é a última
 * linha, destacada. */
export interface ExplicacaoCalculo {
  linhas: LinhaExplicacao[];
  total: LinhaExplicacao;
}

export function fmtMod(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`;
}

export interface PericiaFinal {
  nome: string;
  atributo: Atributo;
  mod: number;
  proficiente: boolean;
  especialista: boolean;
  explicacao: ExplicacaoCalculo;
}

/** Nomes das perícias em que o personagem é proficiente (Origem fixa +
 * escolha de Classe) — mesmo conjunto usado por `calcularPericias`,
 * exposto à parte porque o Level Up (Etapa "Especialista" do Bardo)
 * precisa saber quais perícias dá pra escolher pra Especialização sem
 * duplicar essa lógica. */
export function periciasProficientes(selection: WizardSelection): string[] {
  const origem = origens.find((o) => o.nome === selection.origem);
  const periciaEspecie = selection.periciaEspecieEscolhida ? [selection.periciaEspecieEscolhida] : [];
  const nomesPericias = new Set(pericias.map((p) => p.nome));
  const periciasDoTalento = [
    ...selection.proficienciasTalentoOrigemEscolhidas,
    ...selection.proficienciasTalentoEspecieEscolhidas,
  ].filter((nome) => nomesPericias.has(nome));
  return [
    ...new Set<string>([...(origem?.pericias ?? []), ...selection.periciasClasseEscolhidas, ...periciaEspecie, ...periciasDoTalento]),
  ];
}

export interface SalvaguardaFinal {
  atributo: Atributo;
  mod: number;
  proficiente: boolean;
  explicacao: ExplicacaoCalculo;
}

/** As 6 Salvaguardas (teste de resistência), sempre — diferente do
 * "teste de atributo" simples (`calcularAtributosFinais`), aqui soma
 * o Bônus de Proficiência quando a classe tiver aquela salvaguarda.
 *
 * `classeOriginal` — regra real (Livro do Jogador, Cap. 2
 * "Multiclasse" + a seção "Como um Personagem Multiclasse" de cada
 * classe no Cap. 3): proficiência em Salvaguarda só vem da PRIMEIRA
 * classe, nunca de classe adquirida por multiclasse depois — por
 * isso este parâmetro é sempre `classeOriginal`, nunca a classe
 * ativa nem uma classe extra. */
export function calcularSalvaguardas(
  selection: WizardSelection,
  classeOriginal: Classe | null,
  nivelTotal: number,
  /** Atributos com proficiência de Salvaguarda extra, concedida por
   * talento (ex.: Resiliente) — soma na proficiência normal da classe,
   * nunca remove nenhuma. Ver `core/talentoAtributo.ts`. */
  atributosExtrasProficientes: Atributo[] = [],
  /** Campeão Primitivo (Bárbaro nível 20, ver `core/campeaoPrimitivo.ts`)
   * — `false`/omitido = comportamento de sempre. */
  temCampeaoPrimitivo: TemCapstone = false,
  /** Aura de Proteção (Paladino nível 6, ver `core/recursosClasse.ts`
   * `temAuraDeProtecao`) — soma nas 6 salvaguardas, mínimo +1. `0`/
   * omitido = sem bônus. */
  bonusAuraProtecao = 0,
  /** Sobrevivente Disciplinado (Monge nível 14) — proficiência em TODAS as
   * salvaguardas (ver `core/sobreviventeDisciplinado.ts`). */
  proficienteEmTodas = false,
  /** Mente Escorregadia (Ladino nível 15): proficiência em Sabedoria e Carisma. */
  temMenteEscorregadia = false,
): SalvaguardaFinal[] {
  const bonus = classeOriginal ? bonusProficiencia(classeOriginal, nivelTotal) : 0;
  return atributosOrdem
    .map((atributo) => {
      const valorBase = valorFinalAtributo(selection, atributo);
      if (valorBase === null) return null;
      const valor = aplicarCampeaoPrimitivo(valorBase, atributo, temCampeaoPrimitivo);
      const atribMod = modificador(valor);
      const proficientePelaClasse = classeOriginal?.salvaguardas.includes(atributo) ?? false;
      const proficientePeloTalento = !proficientePelaClasse && atributosExtrasProficientes.includes(atributo);
      const proficientePeloMonge = proficienteEmTodas && !proficientePelaClasse && !proficientePeloTalento;
      const proficientePeloLadino =
        temMenteEscorregadia &&
        (atributo === 'SAB' || atributo === 'CAR') &&
        !proficientePelaClasse &&
        !proficientePeloTalento &&
        !proficientePeloMonge;
      const proficiente = proficientePelaClasse || proficientePeloTalento || proficientePeloMonge || proficientePeloLadino;
      const bonusFinal = proficiente ? bonus : 0;
      return {
        atributo,
        mod: atribMod + bonusFinal + bonusAuraProtecao,
        proficiente,
        explicacao: {
          linhas: [
            ...(valor !== valorBase ? [{ label: rotuloCapstoneDoAtributo(atributo), valor: fmtMod(valor - valorBase) }] : []),
            { label: `mod. ${atributo}`, valor: fmtMod(atribMod) },
            ...(proficientePelaClasse ? [{ label: 'Bônus de Proficiência (proficiente)', valor: fmtMod(bonusFinal) }] : []),
            ...(proficientePeloTalento ? [{ label: 'Bônus de Proficiência (Resiliente)', valor: fmtMod(bonusFinal) }] : []),
            ...(proficientePeloMonge ? [{ label: 'Bônus de Proficiência (Sobrevivente Disciplinado)', valor: fmtMod(bonusFinal) }] : []),
            ...(proficientePeloLadino ? [{ label: 'Bônus de Proficiência (Mente Escorregadia)', valor: fmtMod(bonusFinal) }] : []),
            ...(bonusAuraProtecao !== 0 ? [{ label: 'Aura de Proteção', valor: fmtMod(bonusAuraProtecao) }] : []),
          ],
          total: {
            label: `Salvaguarda de ${NOME_COMPLETO_POR_ATRIBUTO[atributo]}`,
            valor: fmtMod(atribMod + bonusFinal + bonusAuraProtecao),
          },
        },
      };
    })
    .filter((s): s is SalvaguardaFinal => s !== null);
}

/** Combina 2 fontes independentes de Vantagem/Desvantagem na MESMA
 * rolagem numa só — regra real (Cap. 1, "Vantagem e Desvantagem"): se
 * a mesma jogada tiver as duas ao mesmo tempo, elas se cancelam (não
 * vira nem Vantagem nem Desvantagem). 1ª vez que o app precisa disso
 * — Ataque Imprudente/Sentido de Perigo (Bárbaro) podem coincidir com
 * a Desvantagem de Armadura sem treino (`desvantagemForcaDestreza`)
 * na mesma rolagem. */
export function resolverVantagem(temVantagem: boolean, temDesvantagem: boolean): 'vantagem' | 'desvantagem' | undefined {
  if (temVantagem === temDesvantagem) return undefined;
  return temVantagem ? 'vantagem' : 'desvantagem';
}

/** As 18 perícias do jogo, sempre — não só as proficientes. Cada uma
 * traz o Bônus de Proficiência certo pro estado do personagem:
 * dobrado se for Especialista, inteiro se só proficiente, metade
 * (arredondado pra baixo) se a classe tiver "Pau pra Toda Obra"
 * (Bardo nível 2 — característica genérica por nome, igual
 * `niveisComEspecialista`, não hardcoded pra Bardo) e não for
 * proficiente, ou nenhum bônus nos outros casos. */
export function calcularPericias(
  selection: WizardSelection,
  nivel: number,
  periciasEspecialista: string[] = [],
  periciasBonusExtras: string[] = [],
  /** Nível TOTAL do personagem (soma de todas as classes, ver
   * `core/multiclasse.ts`) — só usado pro Bônus de Proficiência.
   * Omitido (chamadas de 1 classe só, ou resumo do wizard) = usa o
   * próprio `nivel`, igual sempre foi. `nivel` continua sendo o nível
   * NA CLASSE ativa — é ele que decide se "Pau pra Toda Obra" (Bardo)
   * já desbloqueou, nunca o total. */
  nivelTotal?: number,
  /** Conhecimento Primordial (Bárbaro, nível 3) — regra real é "PODE
   * realizar como teste de Força" (escolha do jogador a cada rolagem,
   * não substituição automática — livro/planilha, característica de
   * nível 3). Simplificação aprovada pelo Osmar (2026-09): em vez de
   * perguntar a cada rolagem, usa sempre o MAIOR mod. entre o
   * atributo normal e Força (ninguém escolheria o pior de propósito).
   * Só entra em jogo enquanto a Fúria estiver ativa; a proficiência
   * continua contando igual dos dois lados. `undefined`/`ativa:
   * false` = nenhuma substituição (comportamento de sempre). */
  substituicaoForca?: { ativa: boolean; mod: number; pericias: string[] },
  /** Campeão Primitivo (Bárbaro nível 20, ver `core/campeaoPrimitivo.ts`)
   * — só afeta perícia baseada em Força de verdade (hoje, só
   * Atletismo); as substituídas por `substituicaoForca` (Conhecimento
   * Primordial) já recebem o mod. de Força correto de quem chama esta
   * função (o `atributos`/`forMod` de `FichaShell.tsx` já vem
   * ajustado). `false`/omitido = comportamento de sempre. */
  temCampeaoPrimitivo: TemCapstone = false,
  /** Pau pra Toda Obra (Bardo nível 2) já resolvido por quem chama, olhando TODAS as classes do personagem
   * (`core/caracteristicasDoPersonagem.ts`) — numa multiclasse a classe da criação e o `nivel` acima podem não ser
   * a do Bardo. `undefined` (chamadas de 1 classe só, resumo do wizard) = decide por `classe`/`nivel`, como sempre. */
  pauPraTodaObra?: boolean,
): PericiaFinal[] {
  const classe = classeDaSelecao(selection);
  if (!classe) return [];
  const proficientes = new Set([...periciasProficientes(selection), ...periciasBonusExtras]);
  const bonus = bonusProficiencia(classe, nivelTotal ?? nivel);
  const temPauParaTodaObra = pauPraTodaObra ?? caracteristicaDesbloqueada(classe, 'Pau pra Toda Obra', nivel) !== null;
  const resultado: PericiaFinal[] = [];
  for (const pericia of pericias) {
    const atributoOriginal = ATRIBUTO_POR_NOME_COMPLETO[pericia.atributo];
    const valorAtributoBase = atributoOriginal ? valorFinalAtributo(selection, atributoOriginal) : null;
    if (!atributoOriginal || valorAtributoBase === null) continue;
    const valorAtributo = aplicarCampeaoPrimitivo(valorAtributoBase, atributoOriginal, temCampeaoPrimitivo);
    const modOriginal = modificador(valorAtributo);
    const elegivelParaForca = (substituicaoForca?.ativa ?? false) && substituicaoForca!.pericias.includes(pericia.nome);
    const usaForca = elegivelParaForca && substituicaoForca!.mod > modOriginal;
    const atributo = usaForca ? 'FOR' : atributoOriginal;
    const atribMod = usaForca ? substituicaoForca!.mod : modOriginal;
    const proficiente = proficientes.has(pericia.nome);
    const especialista = proficiente && periciasEspecialista.includes(pericia.nome);
    let bonusFinal = 0;
    let labelBonus = 'Sem proficiência';
    if (especialista) {
      bonusFinal = bonus * 2;
      labelBonus = 'Bônus de Proficiência (Especialista, dobrado)';
    } else if (proficiente) {
      bonusFinal = bonus;
      labelBonus = 'Bônus de Proficiência (proficiente)';
    } else if (temPauParaTodaObra) {
      bonusFinal = Math.floor(bonus / 2);
      labelBonus = 'Metade do Bônus de Proficiência (Pau pra Toda Obra, arredondado pra baixo)';
    }
    resultado.push({
      nome: pericia.nome,
      atributo,
      mod: atribMod + bonusFinal,
      proficiente,
      especialista,
      explicacao: {
        linhas: [
          { label: usaForca ? 'mod. Força (Conhecimento Primordial)' : `mod. ${atributo}`, valor: fmtMod(atribMod) },
          ...(bonusFinal !== 0 ? [{ label: labelBonus, valor: fmtMod(bonusFinal) }] : []),
        ],
        total: { label: pericia.nome, valor: fmtMod(atribMod + bonusFinal) },
      },
    });
  }
  return resultado;
}

/** Atributo (nome completo) de cada ferramenta do catálogo, achatando
 * `gruposFerramenta` — mesma ferramenta pode aparecer em mais de um
 * grupo (ex: "Ferramentas de Ladrão"), sempre com o mesmo atributo. */
const ATRIBUTO_DA_FERRAMENTA: Record<string, string | null> = Object.fromEntries(
  Object.values(gruposFerramenta)
    .flat()
    .map((f) => [f.nome, f.atributo]),
);

/** Nomes das ferramentas em que o personagem é proficiente — Origem
 * (fixa ou escolhida), Classe, e a parte de
 * `proficienciasTalentoOrigemEscolhidas`/`proficienciasTalentoEspecieEscolhidas`
 * (Versátil) que não é nome de perícia (ex: as 3 escolhas de
 * Habilidoso, quando o jogador mistura perícia e ferramenta). */
export function ferramentasProficientes(selection: WizardSelection): string[] {
  const origem = origens.find((o) => o.nome === selection.origem);
  const nomesPericias = new Set(pericias.map((p) => p.nome));
  const ferramentasDoTalento = [
    ...selection.proficienciasTalentoOrigemEscolhidas,
    ...selection.proficienciasTalentoEspecieEscolhidas,
  ].filter((nome) => !nomesPericias.has(nome));
  const daOrigem: string[] = [];
  if (origem) {
    if (origem.ferramenta.categoria === 'fixa') {
      daOrigem.push(origem.ferramenta.nome);
    } else if (selection.ferramentaOrigemEscolhida) {
      daOrigem.push(selection.ferramentaOrigemEscolhida);
    }
  }
  const fixasDaClasse = proficienciasIniciaisClasse[classeDaSelecao(selection)?.id ?? '']?.ferramentasFixas ?? [];
  return [...new Set([...daOrigem, ...fixasDaClasse, ...selection.ferramentasClasseEscolhidas, ...ferramentasDoTalento])];
}

export interface FerramentaFinal {
  nome: string;
  atributo: Atributo | null;
  mod: number;
  explicacao: ExplicacaoCalculo;
}

/** Só as ferramentas em que o personagem É proficiente (diferente de
 * `calcularPericias`, que lista as 18 sempre) — a lista de proficiência
 * de ferramenta não tem um catálogo fechado pra "todas, marcando quem
 * tem", então só faz sentido mostrar o que o personagem realmente tem. */
export function calcularProficienciasFerramenta(
  selection: WizardSelection,
  nivel: number,
  /** Ferramentas/Instrumentos ganhos fora da criação (ex: escolha ao
   * multiclassar pra Bardo, SDD Multiclasse seção 6) — soma com
   * `ferramentasProficientes(selection)`, mesmo padrão de
   * `periciasBonusExtras` em `calcularPericias`. */
  ferramentasBonusExtras: string[] = [],
): FerramentaFinal[] {
  const classe = classeDaSelecao(selection);
  if (!classe) return [];
  const bonus = bonusProficiencia(classe, nivel);
  const resultado: FerramentaFinal[] = [];
  for (const nome of [...new Set([...ferramentasProficientes(selection), ...ferramentasBonusExtras])]) {
    const atributoCompleto = ATRIBUTO_DA_FERRAMENTA[nome] ?? null;
    const atributo = atributoCompleto ? (ATRIBUTO_POR_NOME_COMPLETO[atributoCompleto] ?? null) : null;
    const valorAtributo = atributo ? valorFinalAtributo(selection, atributo) : null;
    const atribMod = valorAtributo !== null ? modificador(valorAtributo) : 0;
    resultado.push({
      nome,
      atributo,
      mod: atribMod + bonus,
      explicacao: {
        linhas: [
          ...(atributo ? [{ label: `mod. ${atributo}`, valor: fmtMod(atribMod) }] : []),
          { label: 'Bônus de Proficiência', valor: fmtMod(bonus) },
        ],
        total: { label: nome, valor: fmtMod(atribMod + bonus) },
      },
    });
  }
  return resultado;
}

/** Explicação estruturada pro "ⓘ" ao lado de cada número calculado —
 * mesma lógica das funções calcular*, formatada em linhas pro popup. */
export function explicarPvMaximoNivel1(selection: WizardSelection): ExplicacaoCalculo {
  const classe = classeDaSelecao(selection);
  const conValor = valorFinalAtributo(selection, 'CON');
  if (!classe || conValor === null) {
    return { linhas: [], total: { label: 'Pontos de Vida máximos', valor: '—' } };
  }
  const dado = parseDadoDeVida(classe.dadoDeVida);
  const conMod = modificador(conValor);
  const bonusEspecie = bonusPvPorNivelDaEspecie(selection);
  const bonusTalento = bonusPvPorNivelDoTalento(selection);
  const linhas = [
    { label: `Dado de Vida máximo da classe (${classe.dadoDeVida})`, valor: `${dado}` },
    { label: 'mod. Constituição', valor: fmtMod(conMod) },
  ];
  if (bonusEspecie > 0) linhas.push({ label: 'Tenacidade Anã', valor: fmtMod(bonusEspecie) });
  if (bonusTalento > 0) linhas.push({ label: nomeTalentoBonusPvPorNivel(selection)!, valor: fmtMod(bonusTalento) });
  return {
    linhas,
    total: { label: 'Pontos de Vida máximos', valor: `${dado + conMod + bonusEspecie + bonusTalento}` },
  };
}

/** Explicação de PV pra Ficha (pós-criação) — diferente de
 * `explicarPvMaximoNivel1` (usada só no resumo do wizard, nível 1),
 * essa reflete o PV máximo ATUAL do personagem (`pvMaxAtual`, já
 * somando todo Level Up feito). Bug reportado pelo Osmar: o popup ⓘ
 * da Ficha usava a função de nível 1 direto, então sempre mostrava só
 * o dado inicial mesmo com o personagem em nível mais alto. Não dá
 * pra detalhar quanto cada Level Up individual deu (isso não fica
 * guardado — só o total acumulado em `pvMaxAtual`), então a linha
 * extra soma tudo depois do nível 1 num valor só. */
export function explicarPvMaximo(selection: WizardSelection, pvMaxAtual: number): ExplicacaoCalculo {
  const classe = classeDaSelecao(selection);
  const conValor = valorFinalAtributo(selection, 'CON');
  if (!classe || conValor === null) {
    return { linhas: [], total: { label: 'Pontos de Vida máximos', valor: '—' } };
  }
  const dado = parseDadoDeVida(classe.dadoDeVida);
  const conMod = modificador(conValor);
  const bonusEspecie = bonusPvPorNivelDaEspecie(selection);
  const bonusTalento = bonusPvPorNivelDoTalento(selection);
  const baseNivel1 = dado + conMod + bonusEspecie + bonusTalento;
  const ganhoPosterior = pvMaxAtual - baseNivel1;
  const rotulosBonus = rotulosBonusPvPorNivel(selection);
  const rotuloNivel1 =
    rotulosBonus.length > 0
      ? `Nível 1 (Dado de Vida máximo da classe (${classe.dadoDeVida}) + mod. Constituição + ${rotulosBonus.join(' + ')})`
      : `Nível 1 (Dado de Vida máximo da classe (${classe.dadoDeVida}) + mod. Constituição)`;
  const linhas = [{ label: rotuloNivel1, valor: `${baseNivel1}` }];
  if (ganhoPosterior > 0) {
    linhas.push({ label: 'Ganho em Level Ups seguintes', valor: fmtMod(ganhoPosterior) });
  }
  return {
    linhas,
    total: { label: 'Pontos de Vida máximos', valor: `${pvMaxAtual}` },
  };
}

export function explicarCA(selection: WizardSelection): ExplicacaoCalculo {
  const desValor = valorFinalAtributo(selection, 'DES');
  if (desValor === null) return { linhas: [], total: { label: 'Classe de Armadura', valor: '—' } };
  const desMod = modificador(desValor);
  const armadura = armaduraEquipadaInicial(selection);
  if (!armadura) {
    return {
      linhas: [
        { label: 'Sem armadura (base)', valor: '10' },
        { label: 'mod. Destreza', valor: fmtMod(desMod) },
      ],
      total: { label: 'Classe de Armadura', valor: `${10 + desMod}` },
    };
  }
  const ca = caPelaArmadura(armadura.classeArmadura, desMod);
  const teto = armadura.classeArmadura.match(/máx\.?\s*(\d+)/i);
  const baseMatch = armadura.classeArmadura.match(/^(\d+)/);
  const base = baseMatch ? parseInt(baseMatch[1], 10) : ca - desMod;
  return {
    linhas: [
      { label: `${armadura.nome} (base)`, valor: `${base}` },
      {
        label: teto ? `mod. Destreza (máx. ${teto[1]})` : 'mod. Destreza',
        valor: fmtMod(ca - base),
      },
    ],
    total: { label: 'Classe de Armadura', valor: `${ca}` },
  };
}

export function explicarPercepcaoPassiva(selection: WizardSelection, nivel: number = 1): ExplicacaoCalculo {
  const sabValor = valorFinalAtributo(selection, 'SAB');
  const classe = classeDaSelecao(selection);
  if (sabValor === null || !classe) return { linhas: [], total: { label: 'Percepção Passiva', valor: '—' } };
  const sabMod = modificador(sabValor);
  const proficiente = proficienteEmPericia(selection, 'Percepção');
  const bonus = proficiente ? bonusProficiencia(classe, nivel) : 0;
  return {
    linhas: [
      { label: 'Base', valor: '10' },
      { label: 'mod. Sabedoria', valor: fmtMod(sabMod) },
      {
        label: proficiente ? 'Bônus de Proficiência (proficiente em Percepção)' : 'Bônus de Proficiência (não proficiente)',
        valor: fmtMod(bonus),
      },
    ],
    total: { label: 'Percepção Passiva', valor: `${10 + sabMod + bonus}` },
  };
}

export function explicarIniciativa(
  selection: WizardSelection,
  classe?: Classe | null,
  nivel?: number,
  talentosAtuais?: string[],
): ExplicacaoCalculo {
  const desValor = valorFinalAtributo(selection, 'DES');
  if (desValor === null) return { linhas: [], total: { label: 'Iniciativa', valor: '—' } };
  const mod = modificador(desValor);
  const temAlerta = temEfeitoMecanico(talentosAtuais, 'bonus-iniciativa-bonus-proficiencia');
  const bonusAlerta = temAlerta && classe && nivel ? bonusProficiencia(classe, nivel) : 0;
  const linhas: LinhaExplicacao[] = [{ label: 'mod. Destreza', valor: fmtMod(mod) }];
  if (temAlerta) linhas.push({ label: 'Bônus de Proficiência (talento Alerta)', valor: fmtMod(bonusAlerta) });
  return {
    linhas,
    total: { label: 'Iniciativa', valor: fmtMod(mod + bonusAlerta) },
  };
}

export function explicarOuroInicial(selection: WizardSelection): ExplicacaoCalculo {
  const linhas: LinhaExplicacao[] = [];
  const origem = origens.find((o) => o.nome === selection.origem);
  if (origem && selection.equipamentoOrigemEscolhido) {
    const ouro =
      selection.equipamentoOrigemEscolhido === 'A' ? origem.equipamentoOpcaoA.ouro : origem.equipamentoOpcaoB.ouro;
    linhas.push({ label: `Origem (${origem.nome}, opção ${selection.equipamentoOrigemEscolhido})`, valor: `${ouro} PO` });
  }
  const classe = classeDaSelecao(selection);
  if (classe && selection.equipamentoClasseEscolhido) {
    const proficiencias = proficienciasIniciaisClasse[classe.id];
    const opcao = proficiencias?.equipamentoInicial.find((o) => o.rotulo === selection.equipamentoClasseEscolhido);
    if (opcao) {
      linhas.push({ label: `Classe (${classe.nome}, opção ${selection.equipamentoClasseEscolhido})`, valor: `${opcao.ouro} PO` });
    }
  }
  return { linhas, total: { label: 'Ouro inicial', valor: `${calcularOuroInicial(selection)} PO` } };
}

/** Soma o ouro residual de Origem + Classe pra opção escolhida em cada uma. */
export function calcularOuroInicial(selection: WizardSelection): number {
  let total = 0;
  const origem = origens.find((o) => o.nome === selection.origem);
  if (origem && selection.equipamentoOrigemEscolhido) {
    total +=
      selection.equipamentoOrigemEscolhido === 'A'
        ? origem.equipamentoOpcaoA.ouro
        : origem.equipamentoOpcaoB.ouro;
  }
  const classe = classeDaSelecao(selection);
  if (classe && selection.equipamentoClasseEscolhido) {
    const proficiencias = proficienciasIniciaisClasse[classe.id];
    const opcao = proficiencias?.equipamentoInicial.find((o) => o.rotulo === selection.equipamentoClasseEscolhido);
    if (opcao) total += opcao.ouro;
  }
  return total;
}
