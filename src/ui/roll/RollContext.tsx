import { createContext, useCallback, useContext, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import type { ExplicacaoCalculo } from '../../core/calculoPersonagem';
import { deveAplicarForcaIndomavel } from '../../core/forcaIndomavel';
import { d20ComTalentoConfiavel, d20Usado } from '../../core/talentoConfiavel';
import { aplicarSurtoPsionicoEmValores, dadosElegiveisSurtoPsionico } from '../../core/surtoPsionico';
import { useColapsavel } from '../hooks/useColapsavel';
import { suportaWebGL } from '../utils/suportaWebGL';
import {
  agruparDadosPorLados,
  distribuirPorLados,
  lancarGrupos,
  rerolarGrupo,
  type DiceBoxResultado,
} from './diceBox3d';

type CritTipo = 'sucesso' | 'falha' | null;

export type Vantagem = 'vantagem' | 'desvantagem';

/** Tipos de dado suportados pelo grid de dados individuais (ver
 * `RollState.dadosIndividuais`). d100 aqui é 1 rolagem de 1 a 100
 * (na mesa costuma ser 2xd10 — "dado percentual" — mas o app rola
 * direto, sem precisar de 2 dados físicos). */
export type LadosDado = 1 | 4 | 6 | 8 | 10 | 12 | 20 | 100;

/** 1 dado individual dentro de uma rolagem 'dados' com 2+ dados no
 * total (mistura de tipos permitida — ex.: 1d20 + 1d4 + 1d6 na mesma
 * rolagem, cada grupo com seu próprio `lados`). Só existe quando a
 * rolagem tem 2+ dados; rolagem de 1 dado só continua usando
 * `RollState.valorDado` direto (sem grid), pra não mexer no que já
 * funciona. Ver `RollOverlay.tsx` — grid de 4 colunas, preenche
 * esquerda→direita, quebra linha a cada 4. */
export interface DadoIndividual {
  /** Único dentro da rolagem — usado pra localizar o dado ao rerolar
   * (ver `rerollDadoEscolhido`). Não precisa ser estável entre
   * rolagens diferentes. */
  id: string;
  lados: LadosDado;
  valor: number | '🎲';
  /** Objeto BRUTO devolvido pelo motor 3D pra ESTE dado específico —
   * só existe quando a rolagem usou física (ver `RollState.motor3D`).
   * Guardado pra poder repassar pra `box.reroll()` no Perfurador (ver
   * sdd/sdd-dado-3d.md "Rerolagem") — o app nunca lê os campos dele. */
  resultadoBruto?: DiceBoxResultado;
  /** `true` = este dado acabou de ter seu valor substituído por
   * `trocarDadoPorOferta` (ver `OfertaTrocaDeDado`) — `RollOverlay` usa
   * pra destacar com uma animação (diferente de rerolar: o valor é FIXO,
   * não um novo resultado aleatório). */
  trocado?: boolean;
}

/** Categoria da rolagem 'd20' — hoje só usada pra decidir se um bônus
 * extra registrado (ver `BonusExtraProvider`) pode aparecer nela.
 * "Teste de atributo" cobre perícia também (perícia É um teste de
 * atributo, regra 5e). Ataque/iniciativa ficam de fora de propósito —
 * nenhuma característica que soma bônus avulso hoje se aplica a eles. */
export type CategoriaRolagemD20 = 'atributoOuSalvaguarda';

/** Uma característica tipo "A Sorte do Próprio Tenebroso" — soma
 * 1 dado avulso a uma rolagem 'd20' já concluída, com usos limitados.
 * Registrado pela Ficha (`FichaShell`) via `registrarBonusExtra`
 * porque o `RollOverlay` é global (montado em `App.tsx`, fora da
 * árvore da Ficha) e não tem acesso direto ao estado do personagem —
 * mesmo problema que Vantagem/Desvantagem não tem (não depende de
 * personagem nenhum). Genérico de propósito: a próxima característica
 * parecida (ex: Orientação/Guidance +1d4) reaproveita sem precisar de
 * um 2º mecanismo. */
export interface BonusExtraProvider {
  /** Rótulo curto pro botão — ex: "Sorte do Ten.". */
  rotulo: string;
  lados: number;
  restantes: number;
  maximo: number;
  /** Consome 1 uso — `false` se não tinha mais uso (não deveria
   * acontecer, já que o botão só aparece com `restantes > 0`, mas a
   * função confia em quem chama pra não duplicar a regra de limite). */
  usar: () => boolean;
}

/** Decisão de acerto depois de um ataque. `critico: true` = 20 natural
 * (Acerto Crítico — dobra os dados de dano, ver `core/danoCritico.ts`).
 * Quem não se importa com crítico pode declarar `onAcertou: () => void`
 * mesmo — o argumento é opcional de ler. `vantagem` = como o d20 foi
 * rolado de fato, inclusive a escolhida depois, no próprio popup. */
export interface ConfirmarAcerto {
  onAcertou: (info: { critico: boolean; vantagem: 'vantagem' | 'desvantagem' | null }) => void;
  onErrou: () => void;
}

/** Botão(ões) de fechamento do popup de dano (ver `RollDadosOptions.
 * confirmarFechamento`). Forma de objeto único = comportamento
 * original (1 botão, `rotulo` ausente = "OK"); array = 2+ botões lado
 * a lado, cada um com `rotulo` obrigatório (ex.: "Normal"/"☀️
 * Radiante" da Arma Sagrada) — qualquer um fecha o popup, chamando seu
 * próprio `aoTocar` se tiver. */
/** `rotulo` como função (em vez de texto fixo) resolve só quando a
 * rolagem já concluiu (`estado.fase === 'concluido'`, dados já
 * resolvidos) — pra texto de botão que depende do RESULTADO (ex.: "Trocar
 * menor resultado (N) por (Y)", N = menor `dadosIndividuais`, só existe
 * depois de rolar). Retornar `null` esconde o botão (ex.: trocar não
 * seria vantajoso) — diferente de omitir o botão inteiro da lista, que
 * precisaria saber isso ANTES de rolar. */
export type ConfirmarFechamento =
  | { rotulo?: string; aoTocar?: () => void }
  | { rotulo: string | ((estado: RollState) => string | null); aoTocar?: () => void }[];

/** Card clicável mostrado DENTRO do popup de dano, abaixo do total e
 * ACIMA do botão de fechar — pra trocar o valor de 1 dado específico por
 * um valor FIXO conhecido de antemão (diferente de `rerollEscolhido`,
 * que é um reroll aleatório). Ex.: Mente Aguçada (Psiônico, UA) —
 * "substituir o número obtido em um dos dados de dano pelo número
 * anotado". `avaliar` só roda com a rolagem já concluída (dados
 * resolvidos) e decide tanto SE o card aparece quanto o texto dele —
 * `null` = não oferece (ex.: trocar não compensaria). Só 1 troca por
 * rolagem (`ofertaTrocaDeDadoUsada`), mesmo com múltiplos dados
 * elegíveis. */
export interface OfertaTrocaDeDado {
  titulo: string;
  avaliar: (estado: RollState) => { texto: string; dadoId: string; novoValor: number } | null;
  /** Chamado por `trocarOfertaDeDado` logo depois de aplicar a troca, já
   * com o NOVO total — quem chama `rolarDados` usa isso pra sincronizar o
   * próprio estado (ex.: travar "1x por turno" fora do popup, e corrigir
   * qualquer total capturado ANTES da troca em `onResultado`/
   * `confirmarFechamento.aoTocar` — ver Mente Aguçada em
   * `FichaShell.tsx`/`CombatTab.tsx`). Nunca dispara se `avaliar` tiver
   * retornado `null` (nada foi trocado). */
  onTrocado?: (novoTotal: number) => void;
}

/** Soma do(s) Dado(s) de Energia Psiônica já rolado(s) nesta rolagem (0 se não houver). */
function somaDadoPsionico(e: { dadoPsionico?: { valores: number[] | null } | null }): number {
  return (e.dadoPsionico?.valores ?? []).reduce((a, b) => a + b, 0);
}

/** Tudo que já foi somado ao d20 nesta rolagem: usado sempre que o dado muda e o total é refeito. */
function parcelasDoD20(e: Pick<RollState, 'mod' | 'bonusExtra' | 'dadoPsionico'>): number {
  return (e.mod ?? 0) + (typeof e.bonusExtra?.valor === 'number' ? e.bonusExtra.valor : 0) + somaDadoPsionico(e);
}

export interface RollState {
  label: string;
  formula: string;
  fase: 'rolando' | 'concluido';
  /** 'd20' = sempre 1 dado de 20 lados (teste/salvaguarda/ataque) — só
   * esse tipo aceita Vantagem/Desvantagem, inclusive escolhida DEPOIS
   * de ver o primeiro resultado. 'dados' = quantidade/lados
   * variáveis (dano e outras rolagens de dado avulso) — nunca tem
   * Vantagem/Desvantagem, regra de D&D não usa esse conceito aqui. */
  tipo: 'd20' | 'dados';
  valorDado: number | string;
  /** Segundo d20, só quando Vantagem/Desvantagem está em jogo (pré-
   * definida na chamada ou escolhida depois pelo jogador). `'🎲'`
   * enquanto rola, `null`/`undefined` quando não há 2º dado. */
  dado2?: number | string | null;
  /** Qual das duas regras está valendo pro par de d20 acima — null
   * quando não há Vantagem/Desvantagem nesta rolagem. */
  vantagem?: Vantagem | null;
  /** Só em rolagens tipo 'd20' — guardado pra poder recalcular o
   * total quando o jogador escolhe Vantagem/Desvantagem depois de já
   * ver o primeiro resultado (ver `escolherVantagemPosRolagem`). */
  mod?: number;
  total: number | null;
  critico: CritTipo;
  /** Mostra os botões Desvantagem/Vantagem — só true pra uma rolagem
   * 'd20' já concluída, sem Vantagem/Desvantagem pré-definida e sem
   * 2º dado ainda escolhido. Vira false assim que o jogador decide. */
  podeEscolherVantagem: boolean;
  /** Categoria opcional — `undefined`/ausente = nenhum bônus extra
   * pode se aplicar a esta rolagem. */
  categoria?: CategoriaRolagemD20;
  /** Quebra do `mod` em partes nomeadas — ver `RollD20Options.
   * explicacaoMod`. Ausente = a rolagem só mostra a fórmula simples,
   * sem ⓘ. */
  explicacaoMod?: ExplicacaoCalculo;
  /** Preenchido quando o jogador já aplicou o `BonusExtraProvider`
   * registrado — guarda rótulo + valor rolado, pra mostrar a quebra
   * do total e travar o botão (regra real: no máximo 1x por jogada).
   * `valor: '🎲'` enquanto anima (mesmo efeito do 2º d20 de Vantagem/
   * Desvantagem) — `total` só soma o valor quando a animação termina. */
  bonusExtra?: { rotulo: string; lados: number; valor: number | string } | null;
  /** Dado de Energia Psiônica já somado a esta rolagem (ver `DadoPsionicoProvider`). `valores: null` enquanto anima; `decidido` = já resolveu se gasta o dado. */
  dadoPsionico?: { opcao: DadoPsionicoOpcao; valores: number[] | null; decidido: boolean; motor3D?: boolean } | null;
  /** `true` = o jogador já usou Sorte (Pequenino) nesta rolagem — só 1x
   * por rolagem, mesmo que o novo resultado também seja 1. */
  sorteUsada?: boolean;
  /** `true` = o jogador já usou Inspiração Heroica nesta rolagem. */
  inspiracaoHeroicaUsada?: boolean;
  /** `true` = rolagem de Salvaguarda (não teste de atributo) — habilita o
   * reroll do Sobrevivente Disciplinado (Monge nível 14). */
  ehSalvaguarda?: boolean;
  /** `true` = Sobrevivente Disciplinado já usado nesta rolagem. */
  sobreviventeUsado?: boolean;
  /** Lados do dado — só preenchido em rolagens 'dados' de 1 dado só
   * elegíveis pro reroll de "saiu 1" (ver `rerollSe1`), pra dar pra
   * rejogar o mesmo dado depois. */
  lados?: number;
  /** "Reroll de 1" genérico (Cura Garantida do Curandeiro, Dano
   * Garantido do Valentão de Taverna — mesma regra: "se esse dado sair
   * 1, pode jogar de novo e usar o novo resultado, só 1x"). `rotulo` é
   * o texto do botão, varia por talento. Só faz sentido numa rolagem
   * 'dados' de 1 dado só (`quantidade === 1` na chamada de
   * `rolarDados`) — com mais de 1 dado não dá pra saber qual dado
   * rerolar sem guardar cada resultado individual, que não existe
   * hoje (só a soma). */
  rerollSe1?: { rotulo: string } | null;
  /** `true` = o jogador já usou o `rerollSe1` desta rolagem — só 1x,
   * mesmo que o novo resultado também seja 1. */
  rerollSe1Usado?: boolean;
  /** Preenchido só quando a rolagem 'dados' tem 2+ dados no total —
   * ver `DadoIndividual`. `undefined`/ausente = rolagem de 1 dado só
   * (ou rolagem 'd20'), sem grid. */
  dadosIndividuais?: DadoIndividual[];
  /** Perfurador (Talento Geral) — rerolar 1 dado À ESCOLHA do
   * jogador, independente do valor que saiu (diferente de
   * `rerollSe1`, que só habilita quando saiu 1). Só faz sentido com
   * `dadosIndividuais` presente (2+ dados) — com 1 dado só não teria
   * "qual escolher", usa `rerollSe1` nesse caso. */
  rerollEscolhido?: { rotulo: string } | null;
  /** `true` = o jogador já usou o `rerollEscolhido` desta rolagem —
   * só 1x, em QUALQUER um dos dados. */
  rerollEscolhidoUsado?: boolean;
  /** Ver `OfertaTrocaDeDado` — card de trocar 1 dado por valor fixo,
   * mostrado dentro do popup entre o total e o fechamento. */
  ofertaTrocaDeDado?: OfertaTrocaDeDado | null;
  /** `true` = a oferta já foi usada nesta rolagem — só 1x. */
  ofertaTrocaDeDadoUsada?: boolean;
  /** Marca que ESTA rolagem 'dados' É o próprio Dado de Energia
   * Psiônica sendo rolado (não um dano/teste comum que por acaso usa o
   * mesmo tipo de dado) — habilita a oferta de Surto Psiônico (ver
   * `SurtoPsionicoProvider`). Setado só pelo funil
   * `rolarDadoDeEnergiaPsionica` (`ui/roll/`), nunca numa chamada de
   * `rolarDados` direta. */
  ehDadoDeEnergiaPsionica?: boolean;
  /** Só relevante com `ehDadoDeEnergiaPsionica: true` — `false` =
   * rolagem sem conceito de turno (ex.: conjuração livre pela aba
   * Magias). Ausente/`undefined` = `true` (os outros 4 pontos que usam
   * o funil — Conexão Telepática, Mente Aguçada, Retaliação Psíquica,
   * Impulso Telecinético — são exclusivos da aba Combate, sempre têm
   * turno). Usado por Força Vital Incandescente pra decidir se trava
   * "1x por turno" de verdade (ver `DECISOES-CLASSES.md` "Efeito '1x
   * por turno' ligado a conjuração"). */
  temContextoDeTurno?: boolean;
  /** `true` = Surto Psiônico já foi usado nesta rolagem (grid de Dado
   * de Energia OU bônus de dado psiônico somado a um d20) — só 1x. */
  surtoPsionicoUsado?: boolean;
  /** Ver `RollDadosOptions.onSurtoPsionicoAplicado`. */
  onSurtoPsionicoAplicado?: ((novoTotal: number) => void) | null;
  /** Preenchido quando a Força Vital Incandescente já foi aplicada
   * NESTA rolagem (`quantidade`/`valores` dos dados extra rolados) —
   * bloqueia reaplicar na mesma rolagem, mesmo sem contexto de turno. */
  forcaVital?: { quantidade: 1 | 2; valores: number[] } | null;
  /** Ver `RollDadosOptions.onForcaVitalAplicada`. */
  onForcaVitalAplicada?: ((novoTotal: number) => void) | null;
  /** Ver `RollDadosOptions.transeDestrutivoElegivel`. */
  transeDestrutivoElegivel?: boolean;
  /** Preenchido quando o Transe Destrutivo já foi aplicado NESTA rolagem
   * (`valor` do dado extra rolado) — bloqueia reaplicar na mesma rolagem. */
  transeDestrutivo?: { valor: number } | null;
  /** Ver `RollDadosOptions.onTranseDestrutivoAplicado`. */
  onTranseDestrutivoAplicado?: ((novoTotal: number) => void) | null;
  /** Ver `RollDadosOptions.biocineseElegivel`. */
  biocineseElegivel?: boolean;
  /** Preenchido quando Biocinese já foi aplicado NESTA rolagem (`valor`
   * do 1d4 extra rolado) — bloqueia reaplicar na mesma rolagem. */
  biocinese?: { valor: number } | null;
  /** Ver `RollDadosOptions.onBiocineseAplicado`. */
  onBiocineseAplicado?: ((novoTotal: number) => void) | null;
  /** `true` = esta rolagem usou o motor 3D (física de verdade,
   * `@3d-dice/dice-box`) em vez de `Math.random()` — Fase B do dado 3D
   * (`sdd/sdd-dado-3d.md`). Pra 'd20': cobre o d20 simples E o 2º dado
   * de Vantagem/Desvantagem, pré-declarada ou escolhida DEPOIS do
   * resultado (`escolherVantagemPosRolagem`) — `RollOverlay` usa isso
   * pra mostrar o canvas físico em vez do `DadoVisual` CSS. Pra 'dados'
   * (dano/outros, B5): cobre TANTO o dado único quanto o grid de 2+
   * dados — mas o grid (`dadosIndividuais`) continua desenhando o
   * `DadoVisual` CSS normal mesmo com `motor3D`, DIFERENTE do 'd20' —
   * o grid não é "o mesmo dado duplicado", é a UI de escolher qual
   * rerolar (Perfurador), tem que continuar clicável mesmo com o dado
   * físico caindo por trás como reforço visual. */
  motor3D?: boolean;
  /** `true` quando o 2º dado d20 (Vantagem/Desvantagem, pré-declarada
   * OU escolhida DEPOIS via `escolherVantagemPosRolagem`) veio do
   * motor 3D — já fica `true` DESDE que o 2º dado começa a cair
   * (não só quando termina), pra `RollOverlay` esconder o `DadoVisual`
   * CSS dele e mostrar "Rolando..." em vez de um dado 2D duplicado por
   * cima do físico. Correção de 2026-09 (pedido do Osmar: padronizar
   * "Rolando..." pra toda rolagem que usa o motor 3D de verdade). */
  dado2Motor3D?: boolean;
  /** House rule "Confirmação de crítico" (ver `core/houseRules.ts`): 2º d20
   * de um ataque com 1/20 natural. Só informativo — nunca muda `total`
   * nem `critico` da rolagem original. */
  confirmacaoCritico?: { fase: 'rolando' | 'concluido'; valor?: number };
  /** Objeto BRUTO devolvido pelo motor 3D pro d20 simples atual
   * (`concluirPlano` em `rolarD20`) — só existe quando `motor3D` é
   * `true`. Guardado pra poder repassar pra `box.reroll()` depois
   * (Sorte/Inspiração Heroica, ver sdd/sdd-dado-3d.md "Rerolagem") —
   * o app nunca lê os campos dele, só passa de volta pra lib. */
  resultadoBrutoD20?: DiceBoxResultado;
  /** `true` = esta rolagem 'd20' é um teste ou Salvaguarda de Força —
   * habilita a Força Indomável (Bárbaro nível 18, ver
   * `core/forcaIndomavel.ts`) quando o personagem tiver a
   * característica. Omitido/false = nunca aplica, mesmo com a
   * característica disponível (não é uma rolagem de Força). */
  permiteForcaIndomavel?: boolean;
  /** `true` = o total desta rolagem foi substituído pelo valor bruto
   * de Força (Força Indomável) — sempre recalculado do zero em toda
   * mudança de total (Vantagem pós-rolagem, Bônus Extra, Sorte,
   * Inspiração Heroica), nunca "gasta" um uso (a característica é
   * sempre vantajosa, sem custo). */
  forcaIndomavelAplicada?: boolean;
  /** Talento Confiável (Ladino nível 7) vale nesta rolagem: o d20 usado conta como no mínimo 10 em todo recálculo do total. */
  talentoConfiavel?: boolean;
  /** [Protótipo, ver `RollD20Options.confirmarAcerto`.] */
  confirmarAcerto?: ConfirmarAcerto | null;
  /** [Protótipo, ver `RollDadosOptions.confirmarFechamento`.] */
  confirmarFechamento?: ConfirmarFechamento | null;
  /** Ver `RollDadosOptions.confirmarAlvoCura`. */
  confirmarAlvoCura?: { onMeCurar: (total: number) => void; onCurarOutro?: () => void } | null;
  /** Mesma ideia de `resultadoBrutoD20`, só que pra uma rolagem 'dados'
   * de 1 DADO SÓ (sem `dadosIndividuais`, ver `rolarDados`) — usado
   * pelo `rerollDadoEscolhido`/`usarRerollSe1` desse caso. Rolagem com
   * 2+ dados guarda o bruto de CADA dado em `DadoIndividual.resultadoBruto`
   * em vez de um único campo aqui. */
  resultadoBrutoDados?: DiceBoxResultado;
}

/** 1 linha do histórico de rolagens (últimas 20, mais recente
 * primeiro) — pedido do Osmar (2026-09): "pegar todas as rolagens, de
 * dentro do rolador de dados [3D avulso] e do resto da ficha [rolagens
 * de verdade, `rolarD20`/`rolarDados`]". Fica no `RollContext` (não em
 * `Dice3dFab.tsx`) porque é o único lugar que os dois mundos
 * enxergam — o resto da Ficha nem sabe que o dado 3D existe. */
export interface RegistroLog {
  id: string;
  /** Nome da perícia/ação (rolagem real, vem de `label`) OU "Rolagem
   * de NdX + ..."/rótulo livre (dado 3D avulso). */
  titulo: string;
  /** Valores de cada dado, na ordem que caíram. */
  valores: (number | string)[];
  /** "Vantagem" | "Desvantagem" — omitido = rolagem sem os dois. */
  tag?: string;
  total: number;
  /** Parcelas somadas pra formar o total (dado(s) mantido(s) +
   * modificador, ou todos os dados de uma rolagem sem modificador). */
  partesTotal: (number | string)[];
}

const MAX_LOG = 20;

/** Converte uma `RollState` concluída (rolagem real da Ficha) numa
 * `RegistroLog` — chamado só de dentro de `fechar()` (1x por sessão de
 * rolagem, não a cada mutação intermediária de Vantagem/reroll/Bônus
 * Extra, já que o jogador só fecha o overlay depois de decidir tudo). */
function criarRegistroLogDaRolagem(estado: RollState): Omit<RegistroLog, 'id'> {
  const mod = estado.mod ?? 0;
  let valores: (number | string)[];
  let usado: number | string;
  let tag: string | undefined;

  if (estado.tipo === 'd20' && estado.dado2 != null) {
    valores = [estado.valorDado, estado.dado2];
    const d1 = typeof estado.valorDado === 'number' ? estado.valorDado : 0;
    const d2 = typeof estado.dado2 === 'number' ? estado.dado2 : 0;
    usado = d20ComTalentoConfiavel(d20Usado(d1, d2, estado.vantagem ?? 'vantagem'), estado.talentoConfiavel);
    tag = estado.vantagem === 'desvantagem' ? 'Desvantagem' : 'Vantagem';
  } else if (estado.dadosIndividuais) {
    valores = estado.dadosIndividuais.map((d) => d.valor);
    usado = valores.reduce((acc: number, v) => acc + (typeof v === 'number' ? v : 0), 0);
  } else {
    valores = [estado.valorDado];
    usado = typeof estado.valorDado === 'number' ? d20ComTalentoConfiavel(estado.valorDado, estado.talentoConfiavel) : estado.valorDado;
  }

  const partesTotal: (number | string)[] = [usado];
  if (estado.bonusExtra && typeof estado.bonusExtra.valor === 'number') {
    partesTotal.push(estado.bonusExtra.valor);
  }
  if (mod !== 0) partesTotal.push(mod);

  return {
    titulo: estado.label,
    valores,
    tag,
    total: estado.total ?? 0,
    partesTotal,
  };
}

/** Inspiração Heroica — flag booleano por personagem (nunca contador,
 * ver SDD): se `disponivel`, rejoga QUALQUER d20 já concluído (sem
 * Vantagem/Desvantagem em jogo) e usa o novo resultado, gastando a
 * inspiração (`usar()` zera o flag no personagem). Registrado pela
 * Ficha do mesmo jeito que `BonusExtraProvider`, pelo mesmo motivo
 * (`RollOverlay` é global, sem acesso direto ao estado do personagem).
 * Só cobre rolagens de D20 por enquanto — reroll de dano fica pro
 * Backlog.md. */
export interface InspiracaoHeroicaProvider {
  disponivel: boolean;
  /** Gasta a Inspiração Heroica no personagem (zera o flag). */
  usar: () => void;
}

/** Disciplinas Psiônicas que somam Dado(s) de Energia a um d20 (Consciência Expandida, Língua Diabólica, Mente Atenta, Mira Inerrante —
 * ver `core/disciplinasPsionicas.ts`). O dado é somado na hora e só é GASTO se a rolagem der certo (sucesso/acerto). */
export interface DadoPsionicoOpcao {
  id: string;
  rotulo: string;
  quantidade: number;
  lados: number;
  /** Preenchido quando já não dá pra usar (ex.: outra Disciplina já usada neste turno) — o botão aparece apagado com este motivo. */
  bloqueioMotivo: string | null;
  /** `false` = rolagem sem conceito de turno (ex.: perícia pela aba Atributos): não bloqueia nem registra uso da disciplina. */
  limitaPorTurno: boolean;
}
export interface DadoPsionicoProvider {
  opcaoPara: (rolagem: { label: string; ehAtaque: boolean }) => DadoPsionicoOpcao | null;
  /** Chamado ao rolar o dado: registra o uso da disciplina no turno. */
  iniciar: (opcao: DadoPsionicoOpcao) => void;
  /** Chamado só quando deu certo: gasta os Dados de Energia. */
  gastar: (opcao: DadoPsionicoOpcao) => void;
}

/** Surto Psiônico (Psiônico nível 7, E5c) — "após rolar 1+ Dados de
 * Energia Psiônica, gaste 1 Dado de Vida pra tratar todo resultado 1/2/3
 * como 4". Registrado 1x pela Ficha (igual `DadoPsionicoProvider`) — o
 * motor decide SOZINHO quando oferecer (ver `ofertaSurtoPsionico` em
 * `RollContextValue`): tanto numa rolagem PURA de Dado de Energia
 * (`RollDadosOptions.ehDadoDeEnergiaPsionica`, via o funil
 * `rolarDadoDeEnergiaPsionica` em `ui/roll/`) quanto no bônus de dado
 * psiônico somado a um d20 (`RollState.dadoPsionico`, disciplinas
 * "+nDx") — nenhum dos dois precisa passar nada específico de Surto,
 * só existir. `disponivel` já cobre nível 7+ E ter Dado de Vida
 * sobrando; `proximoTipo` diz qual tipo `gastar` vai descontar (sempre
 * o menor disponível) e quantos restam DESSE tipo agora — mostrado no
 * card (pedido do Osmar, 2026-10: sem isso o jogador não tem como
 * saber se vale a pena gastar, já que Dado de Vida não tem pips
 * visíveis na aba Combate). */
export interface SurtoPsionicoProvider {
  disponivel: boolean;
  proximoTipo: { tipo: string; restantes: number } | null;
  gastar: () => void;
}

/** Força Vital Incandescente (Psiônico nível 20, E5d) — "1x por turno,
 * ao rolar 1+ Dado de Energia Psiônica, gaste 1 ou 2 Dados de Vida:
 * role 1 Dado de Energia Psiônica ADICIONAL por Dado de Vida gasto e
 * some ao total (sem gastar o Dado de Energia)". Mesma superfície do
 * Surto (`ehDadoDeEnergiaPsionica` OU `dadoPsionico`), mas com 2
 * diferenças: (1) rola dado(s) NOVO(S) em vez de só transformar os já
 * rolados; (2) trava "1x por turno" de verdade — `usadaNoTurno` só
 * importa quando `temContextoDeTurno` é `true` (ver
 * `DisciplinaPosConjuracaoPendente.temContextoDeTurno`,
 * `DECISOES-CLASSES.md` "Efeito '1x por turno' ligado a conjuração");
 * sem contexto de turno (aba Magias), sempre oferece e nunca trava. */
export interface ForcaVitalIncandescenteProvider {
  disponivel: boolean;
  usadaNoTurno: boolean;
  /** Quantos Dados de Vida dá pra oferecer AGORA (0/1/2) — ver
   * `maximoDadosDeVidaForcaVital`. */
  maximo: 0 | 1 | 2;
  /** Quantos Dados de Vida o personagem tem de verdade (sem o teto de
   * 2 do `maximo`) — mostrado no card (pedido do Osmar, 2026-10: mesmo
   * motivo do Surto Psiônico — sem isso o jogador não tem como saber
   * se vale a pena, já que Dado de Vida não tem pips visíveis na aba
   * Combate). */
  totalDisponivel: number;
  /** Gasta `quantidade` Dados de Vida (menor tipo disponível primeiro,
   * repetido pra cada um) — sem rolar nada, só consome. */
  gastarDadosDeVida: (quantidade: 1 | 2) => void;
  /** Marca "usada neste turno" — quem chama (`aplicarForcaVitalIncandescente`)
   * só invoca isso quando a rolagem atual TEM contexto de turno (ver
   * `RollState.temContextoDeTurno`/`DadoPsionicoOpcao.limitaPorTurno`),
   * então o provider pode persistir sempre que for chamado. */
  marcarUsadaNoTurno: () => void;
}

/** Transe Destrutivo (Psiônico, Psicinético nível 6, E6c-f) — "sempre que você conjurar uma magia
 * usando um Espaço de Magia, pode rolar seu Dado de Energia Psiônica e adicionar o valor rolado a
 * uma rolagem de dano dessa magia. Essa rolagem NÃO consome o Dado de Energia Psiônica." Sem
 * `gastar`/`maximo`/`marcarUsadaNoTurno` (diferente de Força Vital Incandescente): é sempre 1
 * dado, sempre grátis, e a regra não menciona nenhuma trava de "1x por turno". */
export interface TranseDestrutivoProvider {
  disponivel: boolean;
  dadosLados: number;
}

/** Biocinese (Talento Selvagem, E7, ver `core/talentosSelvagens.ts`) — "quando magia sua cura PV,
 * pode rolar 1d4 extra e somar à cura". Diferente de Transe Destrutivo: GASTA 1 uso (`restantes`),
 * nunca grátis/ilimitado — `onUsar` consome 1 e devolve `false` sem uso sobrando (mesmo contrato de
 * `RecursoContado.usar`, `ui/ficha/hooks/recursoGasto.ts`). Dado sempre d4 fixo (sem upcast — regra
 * oficial confirmada no PDF, UA 2025 p.21). */
export interface BiocineseProvider {
  disponivel: boolean;
  restantes: number;
  onUsar: () => boolean;
}

/** Sortudo (Talento de Origem): Pontos de Sorte pra dar Vantagem num d20 DEPOIS de ver o resultado —
 * rola um 2º d20 e fica com o maior (mesma mecânica da Vantagem escolhida pós-rolagem). `usar` devolve
 * `false` se não havia ponto pra gastar. */
export interface SortudoProvider {
  disponivel: boolean;
  restantes: number;
  usar: () => boolean;
}

/** Sobrevivente Disciplinado (Monge nível 14): re-rolar uma Salvaguarda
 * gastando 1 Ponto de Foco — mesmo mecanismo de reroll da Inspiração
 * Heroica. `usar` devolve `false` se não conseguiu gastar o Foco. */
export interface SobreviventeDisciplinadoProvider {
  disponivel: boolean;
  usar: () => boolean;
}

interface RollD20Options {
  label: string;
  formula: string;
  mod: number;
  /** Rola 2d20 já de cara e usa o maior ('vantagem') ou o menor
   * ('desvantagem') — omitido = rolagem normal (1d20), com os botões
   * de Vantagem/Desvantagem disponíveis depois do resultado. */
  vantagem?: Vantagem;
  /** Ver `CategoriaRolagemD20` — omitido = nenhum bônus extra
   * registrado pode se aplicar a esta rolagem. */
  categoria?: CategoriaRolagemD20;
  /** Ver `RollState.ehSalvaguarda`. */
  ehSalvaguarda?: boolean;
  /** Quebra do `mod` em partes nomeadas (ex.: FOR +3, Bônus de
   * Proficiência +2) — mesmo formato do popup "ⓘ" que já existe em
   * CA/perícia/iniciativa (`ExplicacaoCalculo`, `core/
   * calculoPersonagem.ts`). Omitido = a rolagem só mostra a fórmula
   * simples (`1d20 + N`), sem ⓘ — nem toda rolagem tem a quebra pronta
   * ainda (ver B7, `EmDev.md`). */
  explicacaoMod?: ExplicacaoCalculo;
  /** Ver `RollState.permiteForcaIndomavel` — omitido/false = rolagem
   * comum, sem a Força Indomável em jogo. */
  permiteForcaIndomavel?: boolean;
  /** `true` = teste de perícia com proficiência: aplica o Talento Confiável se o personagem tiver. */
  permiteTalentoConfiavel?: boolean;
  onResultado?: (total: number, d20: number) => void;
  /** [Protótipo, ver sdd/sdd-fluxo-rolagem.md] Quando presente, troca
   * o ✕ de fechar por 2 botões "Errei"/"Acertei" assim que a rolagem
   * concluir — o popup só fecha por um dos dois (nem tap fora, nem
   * ✕). Opt-in por chamada; `undefined` em qualquer rolagem que não
   * passe isso mantém o comportamento de sempre. */
  confirmarAcerto?: ConfirmarAcerto;
}

export interface RollDadosOptions {
  label: string;
  formula: string;
  quantidade: number;
  lados: number;
  mod: number;
  /** Grupos de dado de OUTROS tipos na MESMA rolagem — ex.: dano
   * 1d20 + 1d4 + 1d6 vira `{ quantidade: 1, lados: 20 }` (principal)
   * + `gruposExtras: [{ quantidade: 1, lados: 4 }, { quantidade: 1,
   * lados: 6 }]`. Cada grupo aparece com seus próprios dados no grid
   * (ver `DadoIndividual`/`RollOverlay.tsx`), sem misturar contagem
   * com o grupo principal. Omitido = só o grupo principal. */
  gruposExtras?: { quantidade: number; lados: LadosDado }[];
  /** Ver `RollState.rerollSe1` — só tem efeito quando `quantidade`
   * é 1 (e sem `gruposExtras`). */
  rerollSe1?: { rotulo: string };
  /** Ver `RollState.rerollEscolhido` — só tem efeito com 2+ dados no
   * total (`quantidade` + soma de `gruposExtras`). */
  rerollEscolhido?: { rotulo: string };
  /** Ver `OfertaTrocaDeDado` — só tem efeito com 2+ dados no total. */
  ofertaTrocaDeDado?: OfertaTrocaDeDado;
  /** Ver `RollState.ehDadoDeEnergiaPsionica` — setado só pelo funil
   * `rolarDadoDeEnergiaPsionica` (`ui/roll/`). */
  ehDadoDeEnergiaPsionica?: boolean;
  /** Ver `RollState.temContextoDeTurno`. */
  temContextoDeTurno?: boolean;
  /** Força o grid de `dadosIndividuais` mesmo com 1 dado só (sem
   * `gruposExtras`) — o funil de Dado de Energia Psiônica usa isso pra
   * garantir que a oferta de Surto Psiônico apareça mesmo numa
   * rolagem de 1 dado só (ex.: Conexão Telepática, Retaliação
   * Psíquica), que hoje usa o atalho `concluirUmDado` (sem grid, sem
   * ofertas) quando `quantidade === 1`. */
  forcarGrid?: boolean;
  /** Chamado por `aplicarSurtoPsionico` logo depois de aplicar a troca,
   * já com o NOVO total — mesmo motivo de `OfertaTrocaDeDado.onTrocado`:
   * quem chama `rolarDados`/`rolarDadoDeEnergiaPsionica` usa isso pra
   * corrigir qualquer total capturado ANTES do Surto em `onResultado`/
   * `confirmarFechamento.aoTocar` (o Surto é oferecido pelo motor, não
   * por quem chama, então não tem como ler o valor novo de outro
   * jeito). Nunca dispara se não havia oferta válida. */
  onSurtoPsionicoAplicado?: (novoTotal: number) => void;
  /** Mesmo motivo de `onSurtoPsionicoAplicado`, pra Força Vital
   * Incandescente (soma dado(s) NOVO(S) ao total). */
  onForcaVitalAplicada?: (novoTotal: number) => void;
  /** Transe Destrutivo (Psiônico, Psicinético nível 6) — `true` só quando
   * quem chamou já confirmou que esta é uma rolagem de DANO de magia que
   * usou um Espaço de Magia de verdade (mesmo par `circuloUsado > 0`/
   * `gastouEspacoDeVerdade` da Colheita Macabra) — ver
   * `core/transeDestrutivo.ts` `transeDestrutivoDanoElegivel`. Diferente
   * de `ehDadoDeEnergiaPsionica`/`dadoPsionico` (Surto/Força Vital): essa
   * superfície é QUALQUER rolagem de dano de magia com espaço, não só
   * rolagens do próprio Dado de Energia Psiônica. */
  transeDestrutivoElegivel?: boolean;
  /** Mesmo motivo de `onSurtoPsionicoAplicado`, pro Transe Destrutivo
   * (soma 1 dado NOVO, grátis, ao total). */
  onTranseDestrutivoAplicado?: (novoTotal: number) => void;
  /** Biocinese (Talento Selvagem, E7) — `true` só quando quem chamou já
   * confirmou que esta é uma rolagem de CURA de magia (`resultado.rollCura`
   * de `decidirConjuracao`) — ver `core/talentosSelvagens.ts`. Diferente
   * de Transe Destrutivo: GASTA 1 uso (Bônus de Proficiência/Descanso
   * Longo, ver `BiocineseProvider`), não é grátis/ilimitado. Sempre
   * combinado com `forcarGrid: true` — cura de truque/magia de 1º círculo
   * costuma rolar 1 dado só (ex.: Palavra Curativa), que sem isso usaria
   * o atalho `concluirUmDado` (sem grid, sem ofertas). */
  biocineseElegivel?: boolean;
  /** Mesmo motivo de `onSurtoPsionicoAplicado`, pro Biocinese (soma 1d4
   * NOVO à cura). */
  onBiocineseAplicado?: (novoTotal: number) => void;
  /** Quebra do dado base/Aprimoramento de Truque/Upcast (dano/cura de
   * magia, B8) — mesmo formato do "ⓘ" de CA/perícia/ataque, mas com
   * notação de dado em vez de número resolvido (ver
   * `CalculoDanoMagia.explicacao`, `core/magiaDano.ts`). Omitido = a
   * rolagem só mostra a fórmula simples, sem ⓘ. */
  explicacaoMod?: ExplicacaoCalculo;
  onResultado?: (total: number) => void;
  /** [Protótipo, ver sdd/sdd-fluxo-rolagem.md] Substitui o fechamento
   * por tap-fora/✕ por 1 botão no rodapé, assim que a rolagem
   * concluir — `rotulo` ausente mostra "OK" simples (só fecha);
   * presente troca o texto (ex.: nome de uma característica com
   * escolha própria, tipo "Golpe Brutal") — tocar fecha e chama
   * `aoTocar` (normalmente abre outro popup/modal, decidido por quem
   * chama, não por aqui). Ausente = comportamento normal (tap-fora/✕
   * fecham, sem botão extra). */
  confirmarFechamento?: ConfirmarFechamento;
  /** Cura que pode ter como alvo o próprio personagem ou outra
   * criatura (Pet/PJ) — fluxo Acerto/Erro aplicado à Cura (ver
   * `sdd/sdd-fluxo-rolagem.md`). Substitui o fechamento normal por 2
   * botões "Curar outro"/"Me curar" assim que a rolagem concluir.
   * "Curar outro" só fecha (não existe seletor de alvo genérico
   * ainda — quem precisa de um alvo específico, tipo Colheita
   * Macabra, continua com o próprio modal dedicado, sem usar essa
   * opção aqui); "Me curar" fecha E aplica o total rolado no PV do
   * personagem (`onMeCurar`). Mutuamente exclusivo com
   * `confirmarFechamento` — nunca as duas juntas na mesma chamada. */
  confirmarAlvoCura?: { onMeCurar: (total: number) => void; onCurarOutro?: () => void };
}

interface RollContextValue {
  estado: RollState | null;
  rolarD20: (opts: RollD20Options) => void;
  rolarDados: (opts: RollDadosOptions) => void;
  /** Só tem efeito numa rolagem 'd20' concluída, sem Vantagem/
   * Desvantagem ainda decidida — rola um 2º d20 e usa o maior
   * ('vantagem') ou o menor ('desvantagem') dos dois, recalculando
   * total e crítico a partir do dado escolhido. */
  escolherVantagemPosRolagem: (tipo: Vantagem, forcar?: boolean) => void;
  fechar: () => void;
  /** Bônus extra registrado agora (ver `BonusExtraProvider`) — `null`
   * quando nenhuma característica desse tipo está disponível pro
   * personagem da tela atual. */
  bonusExtraDisponivel: BonusExtraProvider | null;
  /** A Ficha chama isso num `useEffect` toda vez que o recurso do
   * personagem muda (usos restantes, nível, etc.) — passar `null`
   * remove o registro (ex: ao sair da tela). */
  registrarBonusExtra: (provider: BonusExtraProvider | null) => void;
  /** Consome 1 uso do `bonusExtraDisponivel` atual e soma o dado
   * rolado ao total da rolagem concluída em exibição — só tem efeito
   * numa rolagem 'd20' concluída, com a categoria certa, sem bônus
   * já aplicado, e com usos restantes. */
  aplicarBonusExtra: () => void;
  /** `true` só pro personagem da tela atual ter Sorte (Pequenino) —
   * controla se o botão de reroll aparece quando o d20 mostrar 1. */
  sorteDisponivel: boolean;
  registrarSorte: (disponivel: boolean) => void;
  /** Joga de novo o d20 de uma rolagem 'd20' concluída que mostrou 1,
   * sem Vantagem/Desvantagem em jogo e ainda não usada nesta rolagem —
   * substitui o resultado (não soma um 2º dado, diferente de
   * Vantagem/Desvantagem e do Bônus Extra). Sempre usa a nova jogada,
   * mesmo se também sair 1 (regra real). */
  usarSorte: () => void;
  /** House rule "Confirmação de crítico": rola o 2º d20 informativo de um
   * ataque (`confirmarAcerto`) com 1/20 natural, 1 vez por rolagem. */
  rolarConfirmacaoCritico: () => void;
  /** Joga de novo o dado de uma rolagem 'dados' de 1 dado só (ver
   * `RollState.rerollSe1`) que mostrou 1 e ainda não usou o reroll —
   * substitui o resultado, sempre usa a nova jogada mesmo se também
   * sair 1 (mesma regra do `usarSorte`, só que pra dano/cura em vez
   * de d20). */
  usarRerollSe1: () => void;
  /** Joga de novo 1 dado À ESCOLHA do jogador (ver
   * `RollState.rerollEscolhido`) — passe o `id` do `DadoIndividual`
   * tocado (rolagem com grid, 2+ dados) ou omita (rolagem de 1 dado
   * só, sem grid — mesmo botão do `rerollSe1`, sem exigir que o valor
   * seja 1). Só tem efeito com reroll disponível, ainda não usado
   * nesta rolagem, e o dado apontado com valor numérico (não durante
   * a animação). Substitui o valor desse dado e recalcula o total —
   * os outros dados (se houver) não mudam. */
  rerollDadoEscolhido: (id?: string) => void;
  /** Ver `OfertaTrocaDeDado` — aplica a troca (dado + total) da
   * rolagem concluída atual. Sem efeito se não houver oferta válida ou
   * já tiver sido usada. */
  trocarOfertaDeDado: () => void;
  /** `true` só quando o personagem da tela atual tem Inspiração
   * Heroica agora — controla se o botão de reroll aparece em QUALQUER
   * d20 concluído (sem Vantagem/Desvantagem em jogo). */
  inspiracaoHeroicaDisponivel: boolean;
  registrarInspiracaoHeroica: (provider: InspiracaoHeroicaProvider | null) => void;
  /** Joga de novo o d20 de uma rolagem 'd20' concluída (qualquer
   * resultado, sem Vantagem/Desvantagem em jogo, ainda não usada
   * nesta rolagem) — substitui o resultado e gasta a Inspiração
   * Heroica do personagem (`InspiracaoHeroicaProvider.usar`). */
  usarInspiracaoHeroica: () => void;
  /** Sortudo (Talento de Origem) — ver `SortudoProvider`. */
  sortudoDisponivel: boolean;
  sortudoRestantes: number;
  registrarSortudo: (provider: SortudoProvider | null) => void;
  /** Gasta 1 Ponto de Sorte e rola um 2º d20 (fica com o maior) numa rolagem d20 concluída sem Vantagem/Desvantagem. */
  usarSortudo: () => void;
  /** Dado de Energia Psiônica (Disciplinas) — ver `DadoPsionicoProvider`. `opcaoDadoPsionico` já vem filtrada pra rolagem atual. */
  opcaoDadoPsionico: DadoPsionicoOpcao | null;
  registrarDadoPsionico: (provider: DadoPsionicoProvider | null) => void;
  usarDadoPsionico: () => void;
  /** Diz se o d20 deu certo (sucesso/acerto): gasta o dado só se sim. */
  resolverDadoPsionico: (deuCerto: boolean) => void;
  /** Surto Psiônico (Psiônico nível 7) — ver `SurtoPsionicoProvider`.
   * `ofertaSurtoPsionico` já decide sozinho SE oferece (rolagem
   * concluída, marcada como Dado de Energia Psiônica OU com bônus de
   * dado psiônico, ainda não usada, e pelo menos 1 valor ≤3) e o
   * conteúdo do card, em 2 linhas (pedido do Osmar): `titulo` = a AÇÃO
   * que o jogador toma (gastar 1 Dado de Vida de tal tipo, quantos
   * restam), `descricao` = o EFEITO (quais/quantos dados viram 4).
   * `null` = não mostra nada. */
  ofertaSurtoPsionico: { titulo: string; descricao: string } | null;
  registrarSurtoPsionico: (provider: SurtoPsionicoProvider | null) => void;
  /** Aplica o Surto (todo valor ≤3 vira 4) e gasta 1 Dado de Vida —
   * sem efeito sem oferta válida. */
  aplicarSurtoPsionico: () => void;
  /** Força Vital Incandescente (Psiônico nível 20) — ver
   * `ForcaVitalIncandescenteProvider`. `ofertaForcaVitalIncandescente`
   * já decide sozinho SE oferece e até quantos Dados de Vida (1 ou 2)
   * — `null` = não mostra nada. */
  ofertaForcaVitalIncandescente: { max: 1 | 2; totalDisponivel: number } | null;
  registrarForcaVitalIncandescente: (provider: ForcaVitalIncandescenteProvider | null) => void;
  /** Gasta `quantidade` Dados de Vida, rola `quantidade` Dados de
   * Energia Psiônica NOVOS e soma ao total — sem efeito sem oferta
   * válida ou `quantidade` maior que o oferecido. */
  aplicarForcaVitalIncandescente: (quantidade: 1 | 2) => void;
  /** Transe Destrutivo (Psiônico, Psicinético nível 6) — ver
   * `TranseDestrutivoProvider`. `ofertaTranseDestrutivo` já decide
   * sozinho SE oferece — `null` = não mostra nada. Sempre 1 dado,
   * sempre grátis (sem `max`/`totalDisponivel`, diferente de Força
   * Vital Incandescente). */
  ofertaTranseDestrutivo: { dadosLados: number } | null;
  registrarTranseDestrutivo: (provider: TranseDestrutivoProvider | null) => void;
  /** Rola 1 Dado de Energia Psiônica NOVO e soma ao total, sem gastar
   * nada — sem efeito sem oferta válida. */
  aplicarTranseDestrutivo: () => void;
  /** Biocinese (Talento Selvagem, E7) — ver `BiocineseProvider`.
   * `ofertaBiocinese` já decide sozinho SE oferece (precisa de
   * `restantes > 0`) — `null` = não mostra nada. Mostra `restantes` pro
   * card já dizer quantos usos sobram (pedido do Osmar, mesmo padrão
   * do Grupo B/C). */
  ofertaBiocinese: { restantes: number } | null;
  registrarBiocinese: (provider: BiocineseProvider | null) => void;
  /** Rola 1d4 NOVO e soma ao total, gastando 1 uso de Biocinese — sem
   * efeito sem oferta válida. */
  aplicarBiocinese: () => void;
  /** Sobrevivente Disciplinado (Monge nível 14) — ver `SobreviventeDisciplinadoProvider`. */
  sobreviventeDisciplinadoDisponivel: boolean;
  registrarSobreviventeDisciplinado: (provider: SobreviventeDisciplinadoProvider | null) => void;
  usarSobreviventeDisciplinado: () => void;
  /** Registra o valor bruto de Força do personagem da tela atual
   * (Bárbaro nível 18+) — `null` = não tem a característica. Aplicado
   * sozinho (sem botão) em toda rolagem 'd20' com
   * `permiteForcaIndomavel`, recalculado a cada mudança de total. */
  registrarForcaIndomavel: (valor: number | null) => void;
  /** Ficha avisa se o personagem tem Talento Confiável (Ladino nível 7). */
  registrarTalentoConfiavel: (tem: boolean) => void;
  /** Modo de Teste (ver `AvatarMenu`) — `true` faz todo d20 sair da
   * sequência fixa 1/10/20 em vez de rolar de verdade (dano e
   * outros dados continuam aleatórios). Não persiste entre sessões —
   * sempre nasce desligado, pra nunca "esquecer ligado" sem perceber. */
  modoTeste: boolean;
  alternarModoTeste: () => void;
  /** Preferência SALVA do jogador (`localStorage`, mesmo padrão de
   * `useColapsavel`) — Fase A/B do Dado 3D (`sdd/sdd-dado-3d.md`).
   * Ainda não é lida por nenhuma rolagem real (isso é a próxima
   * entrega, B2) — hoje só controla o switch "🎲 Dado 3D" do
   * `AvatarMenu`. Ligar "Modo de Teste" força essa preferência pra
   * `false` automaticamente (física de verdade é incompatível com
   * resultado fixo pra QA) — não use este valor puro pra decidir o
   * motor de rolagem, use `dado3DAtivo`. */
  preferenciaDado3D: boolean;
  alternarPreferenciaDado3D: () => void;
  /** `false` quando o aparelho não suporta WebGL — calculado 1x
   * (`suportaWebGL`), não muda durante a sessão. */
  dado3DDisponivel: boolean;
  /** Valor DERIVADO pronto pra decidir o motor de rolagem (Fase B):
   * `preferenciaDado3D && dado3DDisponivel && !modoTeste`. */
  dado3DAtivo: boolean;
  /** `true` = o FAB avulso de dado 3D (`Dice3dFab.tsx`) está aberto —
   * junto com `estado?.motor3D`, decide se `Dice3dCanvasHost.tsx`
   * (host global do `<canvas>`, montado 1x em `App.tsx`) fica visível.
   * Só o `Dice3dFab` chama isso; existe aqui (não como estado local
   * dele) porque o host do canvas precisa saber SEM depender do FAB
   * estar montado — ver `Dice3dCanvasHost.tsx` pro motivo completo
   * (bug corrigido: o host antes vivia dentro do FAB, só existia com a
   * Ficha aberta — qualquer rolagem fora dela, ex. `/prototipo`, achava
   * o container ausente e "matava" o motor 3D pro resto da sessão). */
  dado3DFabAberto: boolean;
  registrarDado3DFabAberto: (aberto: boolean) => void;
  /** Histórico compartilhado de rolagens (últimas `MAX_LOG`, mais
   * recente primeiro) — alimentado automaticamente por toda rolagem
   * real (`rolarD20`/`rolarDados`, via `fechar()`) E pelo dado 3D
   * avulso (`Dice3dFab.tsx`, via `adicionarLog`), já que os dois
   * mundos precisam aparecer no mesmo lugar (pedido do Osmar). */
  log: RegistroLog[];
  /** Acrescenta 1 linha ao histórico compartilhado — usado pelo dado 3D
   * avulso (rolagens que não passam por `rolarD20`/`rolarDados`, então
   * não caem sozinhas no log via `fechar()`). */
  adicionarLog: (registro: Omit<RegistroLog, 'id'>) => void;
}

const RollContext = createContext<RollContextValue | null>(null);

/** 1s = tempo pro dado dar 2 voltas completas (ver `.die`/`.dieGrid`
 * em `RollOverlay.module.css`) antes do valor/total aparecer — pedido
 * do Osmar, suspense proposital. Os 2 têm que ficar em sincronia: se
 * mudar aqui, mude a duração do keyframe `spin` também. */
const DURACAO_ANIMACAO_MS = 1000;

/** Modo de Teste (ver `AvatarMenu`): em vez de rolar de verdade, todo
 * d20 sai dessa sequência fixa, em ordem, dando a volta quando chega
 * no fim — pensada pra exercitar os 3 estados visuais de acerto que
 * mais importam testar (1 = falha crítica, 10 = resultado
 * mediano, 20 = sucesso crítico) sem depender de sorte. Quando 2 d20
 * saem juntos (Vantagem/Desvantagem), cada um consome o PRÓXIMO da
 * fila — nunca reseta entre eles — então uma rolagem com Vantagem já
 * sai como "1, depois 10" naturalmente, sem lógica extra. Só afeta
 * d20 — dano e qualquer outro dado (`rolarDados`) continuam de
 * verdade mesmo com o modo ligado, já que o objetivo é testar
 * acerto/crítico, não dano. */
const SEQUENCIA_MODO_TESTE = [1, 10, 20];

/** `modoTeste`/`indice` são refs (não state) de propósito: esta função
 * roda dentro de callbacks memoizados com `[]` de dependência
 * (`rolarD20`, `escolherVantagemPosRolagem`, etc.) — só uma ref
 * garante que a leitura enxergue o valor mais recente do toggle, sem
 * precisar recriar esses callbacks a cada mudança. */
function rolarD20Dado(modoTeste: MutableRefObject<boolean>, indice: MutableRefObject<number>): number {
  if (modoTeste.current) {
    const valor = SEQUENCIA_MODO_TESTE[indice.current % SEQUENCIA_MODO_TESTE.length];
    indice.current += 1;
    return valor;
  }
  return 1 + Math.floor(Math.random() * 20);
}

/** Recalcula o total de uma rolagem 'd20' aplicando a Força Indomável
 * (Bárbaro nível 18) se for o caso — chamado em TODO ponto que
 * (re)computa o total de uma rolagem com `permiteForcaIndomavel`
 * (conclusão inicial, Vantagem pós-rolagem, Bônus Extra, Sorte,
 * Inspiração Heroica), mesmo padrão de sempre re-somar `bonusExtra.valor`
 * nesses mesmos pontos. Sempre vantajoso pro jogador — sem "gastar" nada,
 * por isso aplica sozinho em vez de esperar confirmação. */
function totalComForcaIndomavel(
  totalBase: number,
  permiteForcaIndomavel: boolean | undefined,
  forcaValor: number | null,
): { total: number; aplicada: boolean } {
  const aplicada = !!permiteForcaIndomavel && forcaValor !== null && deveAplicarForcaIndomavel(totalBase, forcaValor);
  return { total: aplicada ? (forcaValor as number) : totalBase, aplicada };
}

function criticoDe(d20: number): CritTipo {
  return d20 === 1 ? 'falha' : d20 === 20 ? 'sucesso' : null;
}

/** `onRollComplete` devolve 1 objeto por GRUPO (não por dado) — o dado
 * individual de verdade, com o `rollId` que `box.reroll()` precisa,
 * mora em `grupo.rolls[0]` (todo grupo que este app monta tem
 * `qty: 1`, ver `DiceBoxResultado`). Usar sempre isso, nunca o grupo
 * cru, em qualquer lugar que guarde um resultado pra rerolar depois. */
function dadoBruto(grupo: DiceBoxResultado): DiceBoxResultado {
  return grupo.rolls?.[0] ?? grupo;
}

/** Rerola FISICAMENTE o dado identificado por `resultadoBruto` (Sorte,
 * Inspiração Heroica, Perfurador — ver "Rerolagem" em
 * sdd/sdd-dado-3d.md) — usado só quando o dado original já veio do
 * motor 3D. Cai pro `onFalha` (2D) se o motor 3D falhar por qualquer
 * motivo — mesmo espírito do fallback de `rolarD20`. A parte de
 * "achar o grupo certo mesmo com 2+ dados vivos na cena" mora em
 * `rerolarGrupo()` (`diceBox3d.ts`, B6.4). */
async function rerolarFisico(
  resultadoBruto: DiceBoxResultado,
  onSucesso: (novoValor: number, novoResultado: DiceBoxResultado) => void,
  onFalha: () => void,
) {
  try {
    const grupo = await rerolarGrupo(resultadoBruto);
    onSucesso(grupo.value, dadoBruto(grupo));
  } catch {
    onFalha();
  }
}

export function RollProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<RollState | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Força Indomável — ref (não state) de propósito: lida dentro de
  // callbacks memoizados (`rolarD20`, `escolherVantagemPosRolagem`,
  // etc.) sem precisar recriá-los a cada mudança, mesmo raciocínio de
  // `modoTesteRef` acima.
  const forcaIndomavelRef = useRef<number | null>(null);
  const registrarForcaIndomavel = useCallback((valor: number | null) => {
    forcaIndomavelRef.current = valor;
  }, []);
  const talentoConfiavelRef = useRef(false);
  const registrarTalentoConfiavel = useCallback((tem: boolean) => {
    talentoConfiavelRef.current = tem;
  }, []);
  const [modoTeste, setModoTesteState] = useState(false);
  const modoTesteRef = useRef(false);
  const indiceModoTesteRef = useRef(0);
  const [preferenciaDado3D, setPreferenciaDado3D] = useColapsavel('preferencia-dado-3d', true);
  const dado3DDisponivel = useMemo(() => suportaWebGL(), []);
  const alternarModoTeste = useCallback(() => {
    modoTesteRef.current = !modoTesteRef.current;
    indiceModoTesteRef.current = 0;
    setModoTesteState(modoTesteRef.current);
    // Física de verdade é incompatível com resultado fixo pra QA — ver
    // "Modo de Teste" em sdd/sdd-dado-3d.md.
    if (modoTesteRef.current) setPreferenciaDado3D(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const alternarPreferenciaDado3D = useCallback(() => {
    setPreferenciaDado3D(!preferenciaDado3D);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferenciaDado3D]);
  const dado3DAtivo = preferenciaDado3D && dado3DDisponivel && !modoTeste;
  const [dado3DFabAberto, setDado3DFabAberto] = useState(false);
  const registrarDado3DFabAberto = useCallback((aberto: boolean) => setDado3DFabAberto(aberto), []);

  const rolarD20 = useCallback(
    ({
      label,
      formula,
      mod,
      vantagem,
      categoria,
      ehSalvaguarda,
      explicacaoMod,
      permiteForcaIndomavel,
      permiteTalentoConfiavel,
      onResultado,
      confirmarAcerto,
    }: RollD20Options) => {
      const talentoConfiavel = !!permiteTalentoConfiavel && talentoConfiavelRef.current;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      const usar3D = dado3DAtivo;
      setEstado({
        label,
        formula,
        fase: 'rolando',
        tipo: 'd20',
        valorDado: '🎲',
        dado2: vantagem ? '🎲' : null,
        vantagem: vantagem ?? null,
        mod,
        total: null,
        critico: null,
        podeEscolherVantagem: false,
        categoria,
        ehSalvaguarda,
        explicacaoMod,
        bonusExtra: null,
        motor3D: usar3D,
        permiteForcaIndomavel,
        talentoConfiavel,
        confirmarAcerto,
      });

      // d20 simples concluído (sem Vantagem/Desvantagem pré-definida) —
      // usado tanto pelo caminho 2D normal quanto pelo fallback quando
      // o motor 3D falha (sem WebGL de repente, erro de rede no
      // `import()` dinâmico) ou nunca completa.
      function concluirPlano(rolagem1: number, viaMotor3D: boolean, resultadoBruto?: DiceBoxResultado) {
        const contado = d20ComTalentoConfiavel(rolagem1, talentoConfiavel);
        const { total, aplicada } = totalComForcaIndomavel(contado + mod, permiteForcaIndomavel, forcaIndomavelRef.current);
        setEstado({
          label,
          formula,
          fase: 'concluido',
          tipo: 'd20',
          valorDado: rolagem1,
          dado2: null,
          vantagem: null,
          mod,
          total,
          critico: criticoDe(contado),
          podeEscolherVantagem: true,
          categoria,
        ehSalvaguarda,
          explicacaoMod,
          bonusExtra: null,
          sorteUsada: false,
          inspiracaoHeroicaUsada: false,
          motor3D: viaMotor3D,
          resultadoBrutoD20: resultadoBruto,
          permiteForcaIndomavel,
          talentoConfiavel,
          forcaIndomavelAplicada: aplicada,
          confirmarAcerto,
        });
        onResultado?.(total, rolagem1);
      }

      // Vantagem/Desvantagem PRÉ-declarada (2 dados de uma vez) —
      // `vantagem` só chega aqui truthy, TypeScript não sabe disso.
      function concluirVantagem(rolagem1: number, rolagem2: number, viaMotor3D: boolean) {
        const usado = d20Usado(rolagem1, rolagem2, vantagem);
        const contado = d20ComTalentoConfiavel(usado, talentoConfiavel);
        const { total, aplicada } = totalComForcaIndomavel(contado + mod, permiteForcaIndomavel, forcaIndomavelRef.current);
        setEstado({
          label,
          formula,
          fase: 'concluido',
          tipo: 'd20',
          valorDado: rolagem1,
          dado2: rolagem2,
          vantagem: vantagem ?? null,
          mod,
          total,
          critico: criticoDe(contado),
          podeEscolherVantagem: false,
          categoria,
        ehSalvaguarda,
          explicacaoMod,
          bonusExtra: null,
          sorteUsada: false,
          inspiracaoHeroicaUsada: false,
          motor3D: viaMotor3D,
          dado2Motor3D: viaMotor3D,
          permiteForcaIndomavel,
          talentoConfiavel,
          forcaIndomavelAplicada: aplicada,
          confirmarAcerto,
        });
        onResultado?.(total, usado);
      }

      if (usar3D) {
        (async () => {
          try {
            if (vantagem) {
              // 1 grupo só ("2d20", não 2 notações "1d20" separadas) —
              // achado testando no celular: com 2 itens de notação
              // concorrentes, a lib tem uma corrida interna (2 forEach
              // assíncronos disputando o mesmo contador de groupId) que
              // podia fazer os 2 dados físicos caírem com valores
              // diferentes na tela mas o mesmo valor no card/histórico.
              // Com 1 grupo só (qty:2), não tem 2 itens disputando nada.
              const [grupo] = await lancarGrupos({ qty: 2, sides: 20 });
              const [d1, d2] = grupo.rolls ?? [];
              concluirVantagem(d1?.value ?? 0, d2?.value ?? 0, true);
            } else {
              const [grupo] = await lancarGrupos({ qty: 1, sides: 20 });
              concluirPlano(grupo.value, true, dadoBruto(grupo));
            }
          } catch {
            timeoutRef.current = setTimeout(() => {
              const rolagem1 = rolarD20Dado(modoTesteRef, indiceModoTesteRef);
              if (vantagem) {
                concluirVantagem(rolagem1, rolarD20Dado(modoTesteRef, indiceModoTesteRef), false);
              } else {
                concluirPlano(rolagem1, false);
              }
            }, DURACAO_ANIMACAO_MS);
          }
        })();
        return;
      }

      timeoutRef.current = setTimeout(() => {
        const rolagem1 = rolarD20Dado(modoTesteRef, indiceModoTesteRef);
        if (vantagem) {
          concluirVantagem(rolagem1, rolarD20Dado(modoTesteRef, indiceModoTesteRef), false);
        } else {
          concluirPlano(rolagem1, false);
        }
      }, DURACAO_ANIMACAO_MS);
    },
    [dado3DAtivo],
  );

  const rolarDados = useCallback(
    ({
      label,
      formula,
      quantidade,
      lados,
      mod,
      gruposExtras,
      rerollSe1,
      rerollEscolhido,
      ofertaTrocaDeDado,
      ehDadoDeEnergiaPsionica,
      temContextoDeTurno,
      forcarGrid,
      onSurtoPsionicoAplicado,
      onForcaVitalAplicada,
      transeDestrutivoElegivel,
      onTranseDestrutivoAplicado,
      biocineseElegivel,
      onBiocineseAplicado,
      explicacaoMod,
      onResultado,
      confirmarFechamento,
      confirmarAlvoCura,
    }: RollDadosOptions) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      const usar3D = dado3DAtivo;
      // "reroll se 1"/reroll de 1 dado só fazem sentido sabendo o
      // valor de UM dado só — com mais de 1 dado (ou grupos extras),
      // vira o grid de `dadosIndividuais` (ver `DadoIndividual`).
      // `forcarGrid` pula esse atalho mesmo com 1 dado só (ver
      // `RollDadosOptions.forcarGrid`).
      const umDadoSo = !forcarGrid && quantidade === 1 && (!gruposExtras || gruposExtras.length === 0);
      // Ordem: grupo principal primeiro, depois cada grupo extra na
      // ordem passada — é a ordem em que aparecem no grid (esquerda→
      // direita, 4 por linha) e a mesma ordem em que os grupos são
      // passados pro motor 3D, então `resultados[i]` bate com
      // `especificacaoDados[i]`.
      const especificacaoDados: { lados: LadosDado }[] = umDadoSo
        ? []
        : [
            ...Array.from({ length: quantidade }, () => ({ lados: lados as LadosDado })),
            ...(gruposExtras ?? []).flatMap((g) => Array.from({ length: g.quantidade }, () => ({ lados: g.lados }))),
          ];
      setEstado({
        label,
        formula,
        fase: 'rolando',
        tipo: 'dados',
        valorDado: '🎲',
        total: null,
        critico: null,
        podeEscolherVantagem: false,
        dadosIndividuais: umDadoSo
          ? undefined
          : especificacaoDados.map((d, i) => ({ id: `d${i}`, lados: d.lados, valor: '🎲' })),
        explicacaoMod,
        motor3D: usar3D,
        confirmarFechamento,
        confirmarAlvoCura,
        ehDadoDeEnergiaPsionica,
      });

      // Dado único concluído (Perfurador com arma de 1 dado só) —
      // usado pelo caminho 2D normal E pelo fallback quando o motor 3D
      // falha, igual ao `concluirPlano` de `rolarD20`.
      function concluirUmDado(soma: number, viaMotor3D: boolean, resultadoBruto?: DiceBoxResultado) {
        const total = soma + mod;
        setEstado({
          label,
          formula,
          fase: 'concluido',
          tipo: 'dados',
          valorDado: soma,
          total,
          critico: null,
          podeEscolherVantagem: false,
          lados,
          mod,
          rerollSe1: rerollSe1 ?? null,
          rerollSe1Usado: false,
          // Perfurador com 1 dado só (arma comum em níveis baixos)
          // reaproveita o botão de reroll de baixo — sem grid,
          // sem exigir toque no dado (não tem ambiguidade de "qual
          // dado" com 1 só). Ver `rerollDadoEscolhido`.
          rerollEscolhido: rerollEscolhido ?? null,
          rerollEscolhidoUsado: false,
          explicacaoMod,
          motor3D: viaMotor3D,
          resultadoBrutoDados: resultadoBruto,
          confirmarFechamento,
          confirmarAlvoCura,
        });
        onResultado?.(total);
      }

      // Grid de 2+ dados concluído — `valores`/`resultadosBrutos` vêm
      // ou da física (mesma ordem de `especificacaoDados`) ou do
      // fallback `Math.random()`.
      function concluirGrid(valores: number[], viaMotor3D: boolean, resultadosBrutos?: DiceBoxResultado[]) {
        const dadosIndividuais: DadoIndividual[] = especificacaoDados.map((d, i) => ({
          id: `d${i}`,
          lados: d.lados,
          valor: valores[i],
          resultadoBruto: resultadosBrutos?.[i],
        }));
        const soma = dadosIndividuais.reduce((acc, d) => acc + (typeof d.valor === 'number' ? d.valor : 0), 0);
        const total = soma + mod;
        setEstado({
          label,
          formula,
          fase: 'concluido',
          tipo: 'dados',
          valorDado: soma,
          total,
          critico: null,
          podeEscolherVantagem: false,
          mod,
          dadosIndividuais,
          rerollEscolhido: rerollEscolhido ?? null,
          rerollEscolhidoUsado: false,
          ofertaTrocaDeDado: ofertaTrocaDeDado ?? null,
          ofertaTrocaDeDadoUsada: false,
          ehDadoDeEnergiaPsionica,
          temContextoDeTurno,
          surtoPsionicoUsado: false,
          onSurtoPsionicoAplicado: onSurtoPsionicoAplicado ?? null,
          onForcaVitalAplicada: onForcaVitalAplicada ?? null,
          forcaVital: null,
          transeDestrutivoElegivel,
          onTranseDestrutivoAplicado: onTranseDestrutivoAplicado ?? null,
          transeDestrutivo: null,
          biocineseElegivel,
          onBiocineseAplicado: onBiocineseAplicado ?? null,
          biocinese: null,
          explicacaoMod,
          motor3D: viaMotor3D,
          confirmarFechamento,
          confirmarAlvoCura,
        });
        onResultado?.(total);
      }

      function rolar2D() {
        if (umDadoSo) {
          concluirUmDado(1 + Math.floor(Math.random() * lados), false);
          return;
        }
        concluirGrid(
          especificacaoDados.map((d) => 1 + Math.floor(Math.random() * d.lados)),
          false,
        );
      }

      if (usar3D) {
        (async () => {
          try {
            if (umDadoSo) {
              const [grupo] = await lancarGrupos({ qty: 1, sides: lados });
              concluirUmDado(grupo.value, true, dadoBruto(grupo));
            } else {
              // 1 grupo por TIPO de dado (não 1 notação por dado): N
              // notações "1dX" concorrentes disparam a mesma corrida
              // interna da lib vista na Vantagem — o 2º dado voltava sem
              // valor e contava 0 no total (achado do Osmar: "2d8+3"
              // somando só 1 dado). Tipos diferentes (ex.: arma + Ataque
              // Furtivo) entram um de cada vez ('add' depois do 1º) pra
              // nunca haver 2 notações em voo ao mesmo tempo.
              const ladosDosDados = especificacaoDados.map((d) => d.lados);
              const pools = new Map<number, DiceBoxResultado[]>();
              for (const [i, g] of agruparDadosPorLados(ladosDosDados).entries()) {
                const [grupo] = await lancarGrupos({ qty: g.qty, sides: g.sides }, { modo: i === 0 ? 'roll' : 'add' });
                pools.set(g.sides, grupo.rolls ?? [grupo]);
              }
              const dados = distribuirPorLados(ladosDosDados, pools);
              concluirGrid(
                dados.map((d) => d?.value ?? 0),
                true,
                dados.map((d) => (d ? dadoBruto(d) : undefined)) as DiceBoxResultado[],
              );
            }
          } catch {
            timeoutRef.current = setTimeout(rolar2D, DURACAO_ANIMACAO_MS);
          }
        })();
        return;
      }

      timeoutRef.current = setTimeout(rolar2D, DURACAO_ANIMACAO_MS);
    },
    [dado3DAtivo],
  );

  /** `id` presente = rolagem com grid (2+ dados), reroleta só o dado
   * apontado — FISICAMENTE (`box.reroll`) se aquele dado tinha vindo
   * do motor 3D, senão 2D clássico. `id` ausente = rolagem de 1 dado
   * só (sem grid — ver `rolarDados`, ramo `umDadoSo`), reroleta o
   * único dado (`valorDado`/`lados`/`resultadoBrutoDados` no nível
   * raiz do estado) — mesmo botão que já existe pro `rerollSe1`, só
   * sem exigir que o valor seja 1. Lê `estado` direto (não só `prev`
   * dentro do setter) porque precisa do objeto BRUTO da lib pra
   * chamar `box.reroll()` — mesmo padrão de `usarSorte`/
   * `usarInspiracaoHeroica`. */
  const rerollDadoEscolhido = useCallback(
    (id?: string) => {
      if (!estado || estado.fase !== 'concluido' || estado.tipo !== 'dados') return;
      if (!estado.rerollEscolhido || estado.rerollEscolhidoUsado) return;
      const usar3D = !!estado.motor3D && dado3DAtivo;

      if (id && estado.dadosIndividuais) {
        const dado = estado.dadosIndividuais.find((d) => d.id === id);
        if (!dado || typeof dado.valor !== 'number') return;
        const resultadoBruto = usar3D ? dado.resultadoBruto : undefined;
        setEstado((prev) =>
          prev && prev.dadosIndividuais
            ? {
                ...prev,
                dadosIndividuais: prev.dadosIndividuais.map((d) => (d.id === id ? { ...d, valor: '🎲' } : d)),
                rerollEscolhidoUsado: true,
              }
            : prev,
        );

        function concluir(novoValor: number, novoResultadoBruto?: DiceBoxResultado) {
          setEstado((prev) => {
            if (!prev || !prev.dadosIndividuais) return prev;
            const novosDados = prev.dadosIndividuais.map((d) =>
              d.id === id ? { ...d, valor: novoValor, resultadoBruto: novoResultadoBruto } : d,
            );
            const soma = novosDados.reduce((acc, d) => acc + (typeof d.valor === 'number' ? d.valor : 0), 0);
            return { ...prev, dadosIndividuais: novosDados, total: soma + (prev.mod ?? 0) };
          });
        }

        if (resultadoBruto) {
          rerolarFisico(resultadoBruto, concluir, () => {
            timeoutRef.current = setTimeout(
              () => concluir(1 + Math.floor(Math.random() * dado.lados)),
              DURACAO_ANIMACAO_MS,
            );
          });
          return;
        }
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(
          () => concluir(1 + Math.floor(Math.random() * dado.lados)),
          DURACAO_ANIMACAO_MS,
        );
        return;
      }

      if (typeof estado.valorDado !== 'number' || estado.lados === undefined) return;
      const lados = estado.lados;
      const resultadoBruto = usar3D ? estado.resultadoBrutoDados : undefined;
      setEstado((prev) =>
        prev ? { ...prev, valorDado: '🎲', rerollEscolhidoUsado: true, fase: resultadoBruto ? 'rolando' : prev.fase } : prev,
      );

      function concluirUnico(novoValor: number, novoResultadoBruto?: DiceBoxResultado) {
        setEstado((prev) =>
          prev
            ? { ...prev, fase: 'concluido', valorDado: novoValor, total: novoValor + (prev.mod ?? 0), resultadoBrutoDados: novoResultadoBruto }
            : prev,
        );
      }

      if (resultadoBruto) {
        rerolarFisico(resultadoBruto, concluirUnico, () => {
          timeoutRef.current = setTimeout(() => concluirUnico(1 + Math.floor(Math.random() * lados)), DURACAO_ANIMACAO_MS);
        });
        return;
      }
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => concluirUnico(1 + Math.floor(Math.random() * lados)), DURACAO_ANIMACAO_MS);
    },
    [estado, dado3DAtivo],
  );

  /** Ver `OfertaTrocaDeDado` (ex.: Mente Aguçada, Psiônico) — diferente
   * de `rerollDadoEscolhido`, o novo valor é FIXO (já conhecido, não
   * sorteado de novo), então não precisa reanimar física nenhuma: só
   * marca `trocado: true` no dado certo (`RollOverlay` usa isso pra um
   * destaque visual) e recalcula o total. */
  const trocarOfertaDeDado = useCallback(() => {
    if (!estado || estado.fase !== 'concluido' || !estado.dadosIndividuais) return;
    if (!estado.ofertaTrocaDeDado || estado.ofertaTrocaDeDadoUsada) return;
    const resultado = estado.ofertaTrocaDeDado.avaliar(estado);
    if (!resultado) return;
    const onTrocado = estado.ofertaTrocaDeDado.onTrocado;
    const novosDados = estado.dadosIndividuais.map((d) =>
      d.id === resultado.dadoId ? { ...d, valor: resultado.novoValor, trocado: true } : d,
    );
    const soma = novosDados.reduce((acc, d) => acc + (typeof d.valor === 'number' ? d.valor : 0), 0);
    const novoTotal = soma + (estado.mod ?? 0);
    setEstado((prev) =>
      prev && prev.dadosIndividuais
        ? { ...prev, dadosIndividuais: novosDados, total: novoTotal, ofertaTrocaDeDadoUsada: true }
        : prev,
    );
    onTrocado?.(novoTotal);
  }, [estado]);

  const escolherVantagemPosRolagem = useCallback(
    (tipo: Vantagem, forcar = false) => {
      if (!estado || estado.fase !== 'concluido' || estado.tipo !== 'd20') return;
      // `forcar` (Sortudo): vale mesmo sem o modo "escolher depois", desde que ainda não haja 2º dado.
      if (forcar ? !!estado.dado2 : !estado.podeEscolherVantagem) return;
      // 1º dado já parou físico (motor3D) — o 2º entra na MESMA cena
      // via box.add() (não limpa o que já está parado, diferente de
      // .roll()) em vez de Math.random(). Ver "Escolha PÓS-rolagem" em
      // sdd/sdd-dado-3d.md.
      const usar3D = !!estado.motor3D && dado3DAtivo;
      // Enquanto o 2º dado é físico de verdade, a fase volta pra
      // 'rolando' (mesmo texto "Rolando..." do 1º dado) e `dado2Motor3D`
      // já fica `true` de antemão — esconde o `DadoVisual` CSS do 2º
      // dado (que senão apareceria com "🎲" por cima do dado físico
      // caindo atrás, duplicado). Sem 3D, mantém o comportamento de
      // sempre (2D com o ícone girando, fase continua 'concluido').
      setEstado((prev) =>
        prev
          ? {
              ...prev,
              dado2: '🎲',
              vantagem: tipo,
              podeEscolherVantagem: false,
              fase: usar3D ? 'rolando' : prev.fase,
              dado2Motor3D: usar3D,
            }
          : prev,
      );

      function concluir(rolagem2: number, viaMotor3D: boolean) {
        setEstado((prev) => {
          if (!prev || prev.tipo !== 'd20') return prev;
          const rolagem1 = typeof prev.valorDado === 'number' ? prev.valorDado : 0;
          const contado = d20ComTalentoConfiavel(d20Usado(rolagem1, rolagem2, prev.vantagem), prev.talentoConfiavel);
          const { total, aplicada } = totalComForcaIndomavel(contado + parcelasDoD20(prev), prev.permiteForcaIndomavel, forcaIndomavelRef.current);
          return {
            ...prev,
            fase: 'concluido',
            dado2: rolagem2,
            total,
            critico: criticoDe(contado),
            dado2Motor3D: viaMotor3D,
            forcaIndomavelAplicada: aplicada,
          };
        });
      }

      if (usar3D) {
        (async () => {
          try {
            const [grupo] = await lancarGrupos({ qty: 1, sides: 20 }, { modo: 'add' });
            concluir(grupo.value, true);
          } catch {
            timeoutRef.current = setTimeout(() => {
              concluir(rolarD20Dado(modoTesteRef, indiceModoTesteRef), false);
            }, DURACAO_ANIMACAO_MS);
          }
        })();
        return;
      }

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        concluir(rolarD20Dado(modoTesteRef, indiceModoTesteRef), false);
      }, DURACAO_ANIMACAO_MS);
    },
    [estado, dado3DAtivo],
  );

  const [sortudoProvider, setSortudoProvider] = useState<SortudoProvider | null>(null);
  const registrarSortudo = useCallback((provider: SortudoProvider | null) => setSortudoProvider(provider), []);
  const usarSortudo = useCallback(() => {
    if (!sortudoProvider?.disponivel) return;
    if (!estado || estado.fase !== 'concluido' || estado.tipo !== 'd20' || estado.dado2) return;
    if (!sortudoProvider.usar()) return;
    escolherVantagemPosRolagem('vantagem', true);
  }, [sortudoProvider, estado, escolherVantagemPosRolagem]);

  const [dadoPsionicoProvider, setDadoPsionicoProvider] = useState<DadoPsionicoProvider | null>(null);
  const registrarDadoPsionico = useCallback((provider: DadoPsionicoProvider | null) => setDadoPsionicoProvider(provider), []);
  const opcaoDadoPsionico =
    dadoPsionicoProvider && estado && estado.fase === 'concluido' && estado.tipo === 'd20' && !estado.dadoPsionico
      ? dadoPsionicoProvider.opcaoPara({ label: estado.label, ehAtaque: !!estado.confirmarAcerto })
      : null;
  const usarDadoPsionico = useCallback(() => {
    if (!dadoPsionicoProvider || !opcaoDadoPsionico || opcaoDadoPsionico.bloqueioMotivo) return;
    if (!estado || estado.fase !== 'concluido' || estado.tipo !== 'd20' || estado.dadoPsionico) return;
    const opcao = opcaoDadoPsionico;
    dadoPsionicoProvider.iniciar(opcao);
    // Mesmo padrão do 2º d20 da Vantagem pós-rolagem: se o d20 foi físico (motor 3D), o dado psiônico entra na MESMA cena via
    // `add()` (não limpa o que já está parado) e o `DadoVisual` 2D dele fica escondido; sem 3D, cai no 2D de sempre.
    const usar3D = !!estado.motor3D && dado3DAtivo;
    setEstado((prev) =>
      prev ? { ...prev, fase: usar3D ? 'rolando' : prev.fase, dadoPsionico: { opcao, valores: null, decidido: false, motor3D: usar3D } } : prev,
    );

    function concluir(valores: number[], viaMotor3D: boolean) {
      setEstado((prev) => {
        if (!prev) return prev;
        const soma = valores.reduce((a, b) => a + b, 0);
        const { total, aplicada } = totalComForcaIndomavel((prev.total ?? 0) + soma, prev.permiteForcaIndomavel, forcaIndomavelRef.current);
        return { ...prev, fase: 'concluido', dadoPsionico: { opcao, valores, decidido: false, motor3D: viaMotor3D }, total, forcaIndomavelAplicada: aplicada };
      });
    }
    const sortear = () => Array.from({ length: opcao.quantidade }, () => 1 + Math.floor(Math.random() * opcao.lados));

    if (usar3D) {
      (async () => {
        try {
          const [grupo] = await lancarGrupos({ qty: opcao.quantidade, sides: opcao.lados }, { modo: 'add' });
          const valores = grupo.rolls ? grupo.rolls.map((r) => r.value) : [grupo.value];
          concluir(valores, true);
        } catch {
          timeoutRef.current = setTimeout(() => concluir(sortear(), false), DURACAO_ANIMACAO_MS);
        }
      })();
      return;
    }
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => concluir(sortear(), false), DURACAO_ANIMACAO_MS);
  }, [dadoPsionicoProvider, opcaoDadoPsionico, estado, dado3DAtivo]);
  const resolverDadoPsionico = useCallback(
    (deuCerto: boolean) => {
      if (!dadoPsionicoProvider || !estado?.dadoPsionico || estado.dadoPsionico.decidido || !estado.dadoPsionico.valores) return;
      if (deuCerto) dadoPsionicoProvider.gastar(estado.dadoPsionico.opcao);
      setEstado((prev) => (prev && prev.dadoPsionico ? { ...prev, dadoPsionico: { ...prev.dadoPsionico, decidido: true } } : prev));
    },
    [dadoPsionicoProvider, estado],
  );

  // Surto Psiônico (Psiônico nível 7) — ver `SurtoPsionicoProvider`.
  // Cobre as DUAS formas de "Dado de Energia Psiônica já rolado"
  // existentes no motor: o grid genérico (`dadosIndividuais`, quando
  // `ehDadoDeEnergiaPsionica` foi setado pelo funil `ui/roll/
  // rolarDadoDeEnergiaPsionica.ts`) e o bônus somado a um d20
  // (`dadoPsionico.valores`, disciplinas "+nDx") — qualquer
  // característica nova que use um dos dois ganha o Surto de graça,
  // sem precisar saber que ele existe.
  const [surtoPsionicoProvider, setSurtoPsionicoProvider] = useState<SurtoPsionicoProvider | null>(null);
  const registrarSurtoPsionico = useCallback((provider: SurtoPsionicoProvider | null) => setSurtoPsionicoProvider(provider), []);
  const ofertaSurtoPsionico = (() => {
    if (!surtoPsionicoProvider?.disponivel || !surtoPsionicoProvider.proximoTipo) return null;
    if (!estado || estado.fase !== 'concluido' || estado.surtoPsionicoUsado) return null;
    const valoresEmJogo = estado.ehDadoDeEnergiaPsionica && estado.dadosIndividuais
      ? estado.dadosIndividuais.map((d) => d.valor).filter((v): v is number => typeof v === 'number')
      : (estado.dadoPsionico?.valores ?? null);
    if (!valoresEmJogo) return null;
    const elegiveis = dadosElegiveisSurtoPsionico(valoresEmJogo);
    if (elegiveis <= 0) return null;
    const { tipo, restantes } = surtoPsionicoProvider.proximoTipo;
    return {
      titulo: `Gastar 1 Dado de Vida (${tipo}, ${restantes} restante${restantes > 1 ? 's' : ''})`,
      descricao: `Resultados 1, 2 ou 3 viram 4 (${elegiveis} dado${elegiveis > 1 ? 's' : ''} afetado${elegiveis > 1 ? 's' : ''})`,
    };
  })();
  const aplicarSurtoPsionico = useCallback(() => {
    if (!surtoPsionicoProvider || !ofertaSurtoPsionico || !estado || estado.fase !== 'concluido' || estado.surtoPsionicoUsado) return;
    if (estado.ehDadoDeEnergiaPsionica && estado.dadosIndividuais) {
      surtoPsionicoProvider.gastar();
      const novosDados = estado.dadosIndividuais.map((d) =>
        typeof d.valor === 'number' && d.valor <= 3 ? { ...d, valor: 4, trocado: true } : d,
      );
      const soma = novosDados.reduce((acc, d) => acc + (typeof d.valor === 'number' ? d.valor : 0), 0);
      const novoTotal = soma + (estado.mod ?? 0);
      setEstado((prev) =>
        prev && prev.dadosIndividuais
          ? { ...prev, dadosIndividuais: novosDados, total: novoTotal, surtoPsionicoUsado: true }
          : prev,
      );
      estado.onSurtoPsionicoAplicado?.(novoTotal);
      return;
    }
    if (estado.dadoPsionico?.valores) {
      const valoresAtuais = estado.dadoPsionico.valores;
      surtoPsionicoProvider.gastar();
      const novosValores = aplicarSurtoPsionicoEmValores(valoresAtuais);
      const diferenca = novosValores.reduce((a, b) => a + b, 0) - valoresAtuais.reduce((a, b) => a + b, 0);
      setEstado((prev) =>
        prev && prev.dadoPsionico
          ? { ...prev, dadoPsionico: { ...prev.dadoPsionico, valores: novosValores }, total: (prev.total ?? 0) + diferenca, surtoPsionicoUsado: true }
          : prev,
      );
    }
  }, [surtoPsionicoProvider, ofertaSurtoPsionico, estado]);

  // Força Vital Incandescente (Psiônico nível 20, E5d) — ver
  // `ForcaVitalIncandescenteProvider`. Mesma superfície do Surto
  // (grid OU `dadoPsionico`), mas rola dado(s) NOVO(S) de verdade (2D —
  // sem física/motor 3D nesta 1ª versão, ver EmDev.md) em vez de só
  // transformar os já rolados, e respeita "1x por turno" de verdade. O
  // "tem contexto de turno" é lido POR ROLAGEM (não do provider, que é
  // registrado 1x): grid usa `estado.temContextoDeTurno` (`undefined` =
  // true, os 4 pontos que usam o funil sem passar nada são exclusivos
  // da aba Combate); `dadoPsionico` reaproveita
  // `opcao.limitaPorTurno`, que já existe pra "1 disciplina por turno"
  // (`rolagemTemLimiteDeTurno`) e significa a MESMA coisa aqui.
  const [forcaVitalProvider, setForcaVitalProvider] = useState<ForcaVitalIncandescenteProvider | null>(null);
  const registrarForcaVitalIncandescente = useCallback(
    (provider: ForcaVitalIncandescenteProvider | null) => setForcaVitalProvider(provider),
    [],
  );
  function temContextoDeTurnoNaRolagem(e: RollState): boolean {
    if (e.ehDadoDeEnergiaPsionica) return e.temContextoDeTurno ?? true;
    if (e.dadoPsionico) return e.dadoPsionico.opcao.limitaPorTurno;
    return true;
  }
  const ofertaForcaVitalIncandescente = (() => {
    if (!forcaVitalProvider?.disponivel) return null;
    const max = forcaVitalProvider.maximo;
    if (max !== 1 && max !== 2) return null;
    if (!estado || estado.fase !== 'concluido' || estado.forcaVital) return null;
    if (temContextoDeTurnoNaRolagem(estado) && forcaVitalProvider.usadaNoTurno) return null;
    const temSurface = (estado.ehDadoDeEnergiaPsionica && estado.dadosIndividuais) || estado.dadoPsionico?.valores;
    if (!temSurface) return null;
    return { max, totalDisponivel: forcaVitalProvider.totalDisponivel };
  })();
  const aplicarForcaVitalIncandescente = useCallback(
    (quantidade: 1 | 2) => {
      if (!forcaVitalProvider || !ofertaForcaVitalIncandescente || quantidade > ofertaForcaVitalIncandescente.max) return;
      if (!estado || estado.fase !== 'concluido' || estado.forcaVital) return;
      const lados =
        estado.ehDadoDeEnergiaPsionica && estado.dadosIndividuais
          ? estado.dadosIndividuais[0]?.lados
          : estado.dadoPsionico?.opcao.lados;
      if (!lados) return;
      forcaVitalProvider.gastarDadosDeVida(quantidade);
      if (temContextoDeTurnoNaRolagem(estado)) forcaVitalProvider.marcarUsadaNoTurno();
      const novosValores = Array.from({ length: quantidade }, () => 1 + Math.floor(Math.random() * lados));
      const soma = novosValores.reduce((a, b) => a + b, 0);
      if (estado.ehDadoDeEnergiaPsionica && estado.dadosIndividuais) {
        const dadosExtras: DadoIndividual[] = novosValores.map((v, i) => ({
          id: `fv${i}`,
          lados: lados as LadosDado,
          valor: v,
        }));
        setEstado((prev) => {
          if (!prev || !prev.dadosIndividuais) return prev;
          const novosDados = [...prev.dadosIndividuais, ...dadosExtras];
          const somaTotal = novosDados.reduce((acc, d) => acc + (typeof d.valor === 'number' ? d.valor : 0), 0);
          const novoTotal = somaTotal + (prev.mod ?? 0);
          return { ...prev, dadosIndividuais: novosDados, total: novoTotal, forcaVital: { quantidade, valores: novosValores } };
        });
        const novoTotal = (estado.total ?? 0) + soma;
        estado.onForcaVitalAplicada?.(novoTotal);
        return;
      }
      if (estado.dadoPsionico?.valores) {
        const novoTotal = (estado.total ?? 0) + soma;
        setEstado((prev) =>
          prev && prev.dadoPsionico
            ? {
                ...prev,
                dadoPsionico: { ...prev.dadoPsionico, valores: [...prev.dadoPsionico.valores!, ...novosValores] },
                total: novoTotal,
                forcaVital: { quantidade, valores: novosValores },
              }
            : prev,
        );
        estado.onForcaVitalAplicada?.(novoTotal);
      }
    },
    [forcaVitalProvider, ofertaForcaVitalIncandescente, estado],
  );

  // Transe Destrutivo (Psiônico, Psicinético nível 6, E6c-f) — ver
  // `TranseDestrutivoProvider`. Diferente de Surto/Força Vital, a
  // superfície não é `ehDadoDeEnergiaPsionica`/`dadoPsionico` (rolagens do
  // próprio Dado de Energia) — é `estado.transeDestrutivoElegivel`,
  // setado por quem chama `rolarDados` em QUALQUER rolagem de dano de
  // magia que usou Espaço de Magia de verdade (ver
  // `core/transeDestrutivo.ts`). Exige grid (`dadosIndividuais`) —
  // mesma limitação já aceita por Força Vital Incandescente: rolagem de
  // 1 dado só (`concluirUmDado`) nunca oferece.
  const [transeDestrutivoProvider, setTranseDestrutivoProvider] = useState<TranseDestrutivoProvider | null>(null);
  const registrarTranseDestrutivo = useCallback(
    (provider: TranseDestrutivoProvider | null) => setTranseDestrutivoProvider(provider),
    [],
  );
  const ofertaTranseDestrutivo = (() => {
    if (!transeDestrutivoProvider?.disponivel) return null;
    if (!estado || estado.fase !== 'concluido' || estado.transeDestrutivo) return null;
    if (!estado.transeDestrutivoElegivel || !estado.dadosIndividuais) return null;
    return { dadosLados: transeDestrutivoProvider.dadosLados };
  })();
  const aplicarTranseDestrutivo = useCallback(() => {
    if (!transeDestrutivoProvider || !ofertaTranseDestrutivo) return;
    if (!estado || estado.fase !== 'concluido' || estado.transeDestrutivo || !estado.dadosIndividuais) return;
    const lados = ofertaTranseDestrutivo.dadosLados;
    const valor = 1 + Math.floor(Math.random() * lados);
    setEstado((prev) => {
      if (!prev || !prev.dadosIndividuais) return prev;
      const novoDado: DadoIndividual = { id: 'td0', lados: lados as LadosDado, valor };
      const novosDados = [...prev.dadosIndividuais, novoDado];
      const somaTotal = novosDados.reduce((acc, d) => acc + (typeof d.valor === 'number' ? d.valor : 0), 0);
      const novoTotal = somaTotal + (prev.mod ?? 0);
      return { ...prev, dadosIndividuais: novosDados, total: novoTotal, transeDestrutivo: { valor } };
    });
    const novoTotal = (estado.total ?? 0) + valor;
    estado.onTranseDestrutivoAplicado?.(novoTotal);
  }, [transeDestrutivoProvider, ofertaTranseDestrutivo, estado]);

  // Biocinese (Talento Selvagem, E7, ver `core/talentosSelvagens.ts`) —
  // mesmo formato de `transeDestrutivoProvider` acima, só que GASTA 1 uso
  // (`provider.onUsar`) em vez de ser grátis, e o dado é sempre d4 fixo
  // (sem upcast — regra oficial). Superfície é `estado.biocineseElegivel`,
  // setado só em rolagem de CURA (`resultado.rollCura`), sempre combinado
  // com `forcarGrid: true` por quem chama (cura de truque costuma ser 1
  // dado só, que sem isso usaria `concluirUmDado`, sem grid, sem ofertas).
  const [biocineseProvider, setBiocineseProvider] = useState<BiocineseProvider | null>(null);
  const registrarBiocinese = useCallback((provider: BiocineseProvider | null) => setBiocineseProvider(provider), []);
  const ofertaBiocinese = (() => {
    if (!biocineseProvider?.disponivel || biocineseProvider.restantes <= 0) return null;
    if (!estado || estado.fase !== 'concluido' || estado.biocinese) return null;
    if (!estado.biocineseElegivel || !estado.dadosIndividuais) return null;
    return { restantes: biocineseProvider.restantes };
  })();
  const aplicarBiocinese = useCallback(() => {
    if (!biocineseProvider || !ofertaBiocinese) return;
    if (!estado || estado.fase !== 'concluido' || estado.biocinese || !estado.dadosIndividuais) return;
    if (!biocineseProvider.onUsar()) return;
    const valor = 1 + Math.floor(Math.random() * 4);
    setEstado((prev) => {
      if (!prev || !prev.dadosIndividuais) return prev;
      const novoDado: DadoIndividual = { id: 'bio0', lados: 4, valor };
      const novosDados = [...prev.dadosIndividuais, novoDado];
      const somaTotal = novosDados.reduce((acc, d) => acc + (typeof d.valor === 'number' ? d.valor : 0), 0);
      const novoTotal = somaTotal + (prev.mod ?? 0);
      return { ...prev, dadosIndividuais: novosDados, total: novoTotal, biocinese: { valor } };
    });
    const novoTotal = (estado.total ?? 0) + valor;
    estado.onBiocineseAplicado?.(novoTotal);
  }, [biocineseProvider, ofertaBiocinese, estado]);

  const rolarConfirmacaoCritico = useCallback(() => {
    if (!estado || estado.fase !== 'concluido' || !estado.confirmarAcerto || estado.confirmacaoCritico) return;
    const usar3D = !!estado.motor3D && dado3DAtivo;
    setEstado((prev) => (prev ? { ...prev, confirmacaoCritico: { fase: 'rolando' } } : prev));

    function concluir(valor: number) {
      setEstado((prev) => (prev ? { ...prev, confirmacaoCritico: { fase: 'concluido', valor } } : prev));
    }

    if (usar3D) {
      (async () => {
        try {
          // 'add' — não limpa o d20 do ataque que ainda tá na cena
          const [grupo] = await lancarGrupos({ qty: 1, sides: 20 }, { modo: 'add' });
          concluir(grupo.value);
        } catch {
          timeoutRef.current = setTimeout(() => concluir(rolarD20Dado(modoTesteRef, indiceModoTesteRef)), DURACAO_ANIMACAO_MS);
        }
      })();
      return;
    }
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => concluir(rolarD20Dado(modoTesteRef, indiceModoTesteRef)), DURACAO_ANIMACAO_MS);
  }, [estado, dado3DAtivo]);

  const [log, setLog] = useState<RegistroLog[]>([]);
  const adicionarLog = useCallback((registro: Omit<RegistroLog, 'id'>) => {
    const id = `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setLog((prev) => [{ ...registro, id }, ...prev].slice(0, MAX_LOG));
  }, []);

  const fechar = useCallback(() => {
    setEstado((prev) => {
      if (prev && prev.fase === 'concluido') adicionarLog(criarRegistroLogDaRolagem(prev));
      return null;
    });
  }, [adicionarLog]);

  const [bonusExtraProvider, setBonusExtraProvider] = useState<BonusExtraProvider | null>(null);
  const registrarBonusExtra = useCallback((provider: BonusExtraProvider | null) => setBonusExtraProvider(provider), []);

  const aplicarBonusExtra = useCallback(() => {
    if (!estado || estado.fase !== 'concluido' || estado.tipo !== 'd20') return;
    if (!estado.categoria || estado.bonusExtra) return;
    if (!bonusExtraProvider || bonusExtraProvider.restantes <= 0) return;
    if (!bonusExtraProvider.usar()) return;
    const { rotulo, lados } = bonusExtraProvider;
    setEstado((prev) => (prev ? { ...prev, bonusExtra: { rotulo, lados, valor: '🎲' } } : prev));
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      const valor = 1 + Math.floor(Math.random() * lados);
      setEstado((prev) => {
        if (!prev) return prev;
        const { total, aplicada } = totalComForcaIndomavel((prev.total ?? 0) + valor, prev.permiteForcaIndomavel, forcaIndomavelRef.current);
        return { ...prev, bonusExtra: { rotulo, lados, valor }, total, forcaIndomavelAplicada: aplicada };
      });
    }, DURACAO_ANIMACAO_MS);
  }, [estado, bonusExtraProvider]);

  const [sorteDisponivel, setSorteDisponivel] = useState(false);
  const registrarSorte = useCallback((disponivel: boolean) => setSorteDisponivel(disponivel), []);

  const usarSorte = useCallback(() => {
    if (!sorteDisponivel) return;
    if (!estado || estado.fase !== 'concluido' || estado.tipo !== 'd20') return;
    if (estado.valorDado !== 1 || estado.dado2 || estado.sorteUsada) return;
    const resultadoBruto = estado.motor3D && dado3DAtivo ? estado.resultadoBrutoD20 : undefined;
    // Fase volta pra 'rolando' (texto "Rolando...") só quando o reroll é
    // físico de verdade — sem 3D, mantém 'concluido' com o ícone 2D
    // girando, comportamento de sempre.
    setEstado((prev) => (prev ? { ...prev, valorDado: '🎲', sorteUsada: true, fase: resultadoBruto ? 'rolando' : prev.fase } : prev));

    function concluir(novaRolagem: number, novoResultadoBruto?: DiceBoxResultado) {
      setEstado((prev) => {
        if (!prev || prev.tipo !== 'd20') return prev;
        const contado = d20ComTalentoConfiavel(novaRolagem, prev.talentoConfiavel);
        const totalBase = contado + parcelasDoD20(prev);
        const { total, aplicada } = totalComForcaIndomavel(totalBase, prev.permiteForcaIndomavel, forcaIndomavelRef.current);
        return {
          ...prev,
          fase: 'concluido',
          valorDado: novaRolagem,
          total,
          critico: criticoDe(contado),
          resultadoBrutoD20: novoResultadoBruto,
          forcaIndomavelAplicada: aplicada,
        };
      });
    }

    if (resultadoBruto) {
      rerolarFisico(
        resultadoBruto,
        (novoValor, novoResultado) => concluir(novoValor, novoResultado),
        () => {
          timeoutRef.current = setTimeout(() => concluir(rolarD20Dado(modoTesteRef, indiceModoTesteRef)), DURACAO_ANIMACAO_MS);
        },
      );
      return;
    }

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      concluir(rolarD20Dado(modoTesteRef, indiceModoTesteRef));
    }, DURACAO_ANIMACAO_MS);
  }, [estado, sorteDisponivel, dado3DAtivo]);

  const usarRerollSe1 = useCallback(() => {
    if (!estado || estado.fase !== 'concluido' || estado.tipo !== 'dados') return;
    if (!estado.rerollSe1 || estado.rerollSe1Usado) return;
    if (estado.valorDado !== 1 || estado.lados === undefined) return;
    const lados = estado.lados;
    const resultadoBruto = estado.motor3D && dado3DAtivo ? estado.resultadoBrutoDados : undefined;
    setEstado((prev) =>
      prev ? { ...prev, valorDado: '🎲', rerollSe1Usado: true, fase: resultadoBruto ? 'rolando' : prev.fase } : prev,
    );

    function concluir(novaRolagem: number, novoResultadoBruto?: DiceBoxResultado) {
      setEstado((prev) =>
        prev
          ? { ...prev, fase: 'concluido', valorDado: novaRolagem, total: novaRolagem + (prev.mod ?? 0), resultadoBrutoDados: novoResultadoBruto }
          : prev,
      );
    }

    if (resultadoBruto) {
      rerolarFisico(resultadoBruto, concluir, () => {
        timeoutRef.current = setTimeout(() => concluir(1 + Math.floor(Math.random() * lados)), DURACAO_ANIMACAO_MS);
      });
      return;
    }
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => concluir(1 + Math.floor(Math.random() * lados)), DURACAO_ANIMACAO_MS);
  }, [estado, dado3DAtivo]);

  const [inspiracaoHeroicaProvider, setInspiracaoHeroicaProvider] = useState<InspiracaoHeroicaProvider | null>(null);
  const registrarInspiracaoHeroica = useCallback(
    (provider: InspiracaoHeroicaProvider | null) => setInspiracaoHeroicaProvider(provider),
    [],
  );

  /** Joga de novo o d20 concluído e fica com o novo valor — compartilhado por
   * Inspiração Heroica e Sobrevivente Disciplinado (`marca` = flag de "já
   * usado nesta rolagem" de cada um). */
  const rerolarD20Atual = useCallback((provider: { disponivel: boolean; usar: () => boolean | void } | null, marca: 'inspiracaoHeroicaUsada' | 'sobreviventeUsado') => {
    if (!provider?.disponivel) return;
    if (!estado || estado.fase !== 'concluido' || estado.tipo !== 'd20') return;
    if (estado.dado2 || estado[marca]) return;
    const resultadoBruto = estado.motor3D && dado3DAtivo ? estado.resultadoBrutoD20 : undefined;
    if (provider.usar() === false) return;
    setEstado((prev) =>
      prev ? { ...prev, valorDado: '🎲', [marca]: true, fase: resultadoBruto ? 'rolando' : prev.fase } : prev,
    );

    function concluir(novaRolagem: number, novoResultadoBruto?: DiceBoxResultado) {
      setEstado((prev) => {
        if (!prev || prev.tipo !== 'd20') return prev;
        const contado = d20ComTalentoConfiavel(novaRolagem, prev.talentoConfiavel);
        const totalBase = contado + parcelasDoD20(prev);
        const { total, aplicada } = totalComForcaIndomavel(totalBase, prev.permiteForcaIndomavel, forcaIndomavelRef.current);
        return {
          ...prev,
          fase: 'concluido',
          valorDado: novaRolagem,
          total,
          critico: criticoDe(contado),
          resultadoBrutoD20: novoResultadoBruto,
          forcaIndomavelAplicada: aplicada,
        };
      });
    }

    if (resultadoBruto) {
      rerolarFisico(
        resultadoBruto,
        (novoValor, novoResultado) => concluir(novoValor, novoResultado),
        () => {
          timeoutRef.current = setTimeout(() => concluir(rolarD20Dado(modoTesteRef, indiceModoTesteRef)), DURACAO_ANIMACAO_MS);
        },
      );
      return;
    }

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      concluir(rolarD20Dado(modoTesteRef, indiceModoTesteRef));
    }, DURACAO_ANIMACAO_MS);
  }, [estado, dado3DAtivo]);

  const usarInspiracaoHeroica = useCallback(
    () => rerolarD20Atual(inspiracaoHeroicaProvider, 'inspiracaoHeroicaUsada'),
    [rerolarD20Atual, inspiracaoHeroicaProvider],
  );

  const [sobreviventeProvider, setSobreviventeProvider] = useState<SobreviventeDisciplinadoProvider | null>(null);
  const registrarSobreviventeDisciplinado = useCallback(
    (provider: SobreviventeDisciplinadoProvider | null) => setSobreviventeProvider(provider),
    [],
  );
  const usarSobreviventeDisciplinado = useCallback(
    () => rerolarD20Atual(sobreviventeProvider, 'sobreviventeUsado'),
    [rerolarD20Atual, sobreviventeProvider],
  );

  return (
    <RollContext.Provider
      value={{
        estado,
        rolarD20,
        rolarDados,
        escolherVantagemPosRolagem,
        fechar,
        bonusExtraDisponivel: bonusExtraProvider,
        registrarBonusExtra,
        aplicarBonusExtra,
        sorteDisponivel,
        registrarSorte,
        usarSorte,
        rolarConfirmacaoCritico,
        usarRerollSe1,
        rerollDadoEscolhido,
        trocarOfertaDeDado,
        inspiracaoHeroicaDisponivel: inspiracaoHeroicaProvider?.disponivel ?? false,
        registrarInspiracaoHeroica,
        usarInspiracaoHeroica,
        opcaoDadoPsionico,
        registrarDadoPsionico,
        usarDadoPsionico,
        resolverDadoPsionico,
        ofertaSurtoPsionico,
        registrarSurtoPsionico,
        aplicarSurtoPsionico,
        ofertaForcaVitalIncandescente,
        registrarForcaVitalIncandescente,
        aplicarForcaVitalIncandescente,
        ofertaTranseDestrutivo,
        registrarTranseDestrutivo,
        aplicarTranseDestrutivo,
        ofertaBiocinese,
        registrarBiocinese,
        aplicarBiocinese,
        sortudoDisponivel: sortudoProvider?.disponivel ?? false,
        sortudoRestantes: sortudoProvider?.restantes ?? 0,
        registrarSortudo,
        usarSortudo,
        sobreviventeDisciplinadoDisponivel: sobreviventeProvider?.disponivel ?? false,
        registrarSobreviventeDisciplinado,
        usarSobreviventeDisciplinado,
        registrarForcaIndomavel,
        registrarTalentoConfiavel,
        modoTeste,
        alternarModoTeste,
        preferenciaDado3D,
        alternarPreferenciaDado3D,
        dado3DDisponivel,
        dado3DAtivo,
        dado3DFabAberto,
        registrarDado3DFabAberto,
        log,
        adicionarLog,
      }}
    >
      {children}
    </RollContext.Provider>
  );
}

export function useRoll(): RollContextValue {
  const ctx = useContext(RollContext);
  if (!ctx) throw new Error('useRoll precisa estar dentro de um <RollProvider>');
  return ctx;
}
