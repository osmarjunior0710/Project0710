import { useEffect, useRef, useState } from 'react';
import type { EstiloDeLuta } from '../../../data/rulesets/dnd2024/estilosDeLuta';
import type { Magia } from '../../../data/rulesets/dnd2024/magias';
import type { OpcaoSubescolha } from '../../../data/rulesets/dnd2024/especies';
import type { CaracteristicaNivel } from '../../../core/levelUp';
import type { MagiaFixaDeClasse } from '../../../core/magiasFixasDeClasse';
import type { DisciplinaPosConjuracaoPendente } from '../../../core/conjurarMagia';
import type { AtaqueResolvido } from '../../../core/ataque';
import type { ExplicacaoCalculo } from '../../../core/calculoPersonagem';
import { TEXTO_EMPURRAO_ELEMENTAL, podeAtaqueElemental } from '../../../core/ataquesElementais';
import { elegivelTrocaTipoDeDanoTalentoSelvagem } from '../../../core/talentosSelvagens';
import {
  cdEmpurrarImobilizar,
  explicarCdEmpurrarImobilizar,
  TEXTO_EMPURRAR,
  textosImobilizar,
} from '../../../core/empurrarImobilizar';
import {
  TIPOS_RESISTENCIA_APICE,
  BONUS_DESLOCAMENTO_PASSO_DESTRUTIVO_M,
  golpesPotencializadosApiceDisponivel,
  passoDestrutivoSeAplica,
} from '../../../core/apiceElemental';
import {
  CUSTO_FOCO_EXPLOSAO_ELEMENTAL,
  formulaDanoExplosaoElemental,
  metadeDoDanoDaExplosao,
  podeUsarExplosaoElemental,
  temExplosaoElemental,
} from '../../../core/explosaoElemental';
import ElementoSintoniaModal from '../combat/ElementoSintoniaModal';
import { ModoTorrenteModal, OpcaoAtaqueTorrenteModal } from '../combat/TorrenteOpcoesModal';
import { golpesPotencializadosAtivo, TIPOS_DANO_GOLPES_POTENCIALIZADOS } from '../../../core/golpesPotencializados';
import { ataquesTorrenteComFoco, temFocoAprimorado } from '../../../core/focoAprimorado';
import { pontosDeFocoRecuperadosFocoPerfeito } from '../../../core/focoPerfeito';
import { dadosRecuperadosReservasPsionicas } from '../../../core/reservasPsionicas';
import { CUSTO_FOCO_SINTONIA_ELEMENTAL, podeAtivarSintoniaElemental, SUBCLASSE_ELEMENTOS } from '../../../core/sintoniaElemental';
import { CUSTO_FOCO_DEFESA_SUPERIOR, podeAtivarDefesaSuperior } from '../../../core/defesaSuperior';
import { golpeAtordoanteDisponivel } from '../../../core/golpeAtordoante';
import { formulaRedirecionarDefletir, formulaReducaoDefletirAtaques } from '../../../core/defletirAtaques';
import { explicarReducaoRetaliacaoPsiquica, reducaoRetaliacaoPsiquica } from '../../../core/retaliacaoPsiquica';
import {
  danoCampoDeRebatimento,
  danoCampoDeRebatimentoSucesso,
  explicarDanoCampoDeRebatimento,
} from '../../../core/campoDeRebatimento';
import { esmagamentoAprimoradoElegivel, AVISO_ESMAGAMENTO_APRIMORADO } from '../../../core/esmagamentoTelecineticoAprimorado';
import EsmagamentoAprimoradoEscolha from '../combat/EsmagamentoAprimoradoEscolha';
import TelecineseIntensificadaEscolha from '../combat/TelecineseIntensificadaEscolha';
import { danoComCritico, dadoExtraPerfurador } from '../../../core/danoCritico';
import {
  truqueElegivelTruquePotente,
  aplicarEvocacaoPotencializadaAoDano,
  sobrecargaElegivel,
  danoMaximoSobrecarga,
  danoNecroticoSobrecarga,
} from '../../../core/evocador';
import SobrecargaEscolha from '../combat/SobrecargaEscolha';
import EscolherMontariaModal from '../combat/EscolherMontariaModal';
import type { EspacoDeMagiaAtivo, PoolDePonte, MagiaComClasseOpcional, ResumoConjuracaoPorClasse } from '../../../core/magiasPersonagem';
import type { AcaoBase, AtaqueInfo } from '../../../data/exampleCombat';
import type { AjustesPet, Pet } from '../../../core/pets';
import { cdConjuracao, cdConjuracaoPorClasse } from '../../../core/magiasPersonagem';
import type { PreferenciasPillsMagia } from '../../../core/preferenciasPillsMagia';
import { calcularDanoMagia, calcularDanoCondicionalMagia, atributoSalvaguarda, rotuloBotaoDanoMagia } from '../../../core/magiaDano';
import { useRoll, type LadosDado } from '../../roll/RollContext';
import { rolarDadoDeEnergiaPsionica } from '../../roll/rolarDadoDeEnergiaPsionica';
import { danoProjetilTelecinetico, type EfeitoTecnicasTelecineticas } from '../../../core/tecnicasTelecineticas';
import { ofertaMenteAgucada } from '../../roll/ofertaMenteAgucada';
import { alcanceConexaoTelepatica } from '../../../core/conexaoTelepatica';
import InfoChip from '../../components/InfoChip';
import BarraDeVida from '../../components/BarraDeVida';
import ContadorUsos from '../../components/ContadorUsos';
import { corDoRecursoDaClasse } from '../../../core/corRecursoClasse';
import SidePanel from '../combat/SidePanel';
import EsquivaSobrenaturalModal from '../combat/EsquivaSobrenaturalModal';
import PvManualModal from '../combat/PvManualModal';
import MaosConsagradasModal from '../combat/MaosConsagradasModal';
import TecnicaMongeModal, { type TipoTecnicaMonge } from '../combat/TecnicaMongeModal';
import AvisoModal from '../combat/AvisoModal';
import RecursosDeClasse from '../combat/RecursosDeClasse';
import type { RecursoVisivel } from '../../../core/recursosVisiveis';
import AcaoPanelContent, { type PedidoEfeitosAoAcertar } from '../combat/AcaoPanelContent';
import EfeitosAoAcertarModal from '../../components/EfeitosAoAcertarModal';
import EscolherProximoEfeitoModal from '../../components/EscolherProximoEfeitoModal';
import {
  dadosRestantes,
  marcadosDaFase,
  proximoPassoDaFila,
  removerDaFila,
  type EfeitoAoAcertar,
  rotuloDosExtras,
  type DadoExtraDano,
} from '../../../core/efeitosAoAcertar';
import { efeitoGolpeAstutoPorId, efeitosGolpeAstutoLadino, textoRetirada, type EfeitoGolpeAstuto } from '../../../core/golpeAstuto';
import {
  efeitoAtaqueFurtivoLadino,
  ID_ATAQUE_FURTIVO,
  temElusivoLadino,
  temEsquivaSobrenaturalLadino,
  TEXTO_ELUSIVO,
  temAcaoArdilosaLadino,
  temMiraFirmeLadino,
  usarMiraFirmeNoAtaque,
  type EstadoMiraFirme,
} from '../../../core/ladino';
import { resolverVantagem, fmtMod, type PericiaFinal } from '../../../core/calculoPersonagem';
import EscolherEfeitoModal, { type PedidoEscolhaDeEfeito } from '../../components/EscolherEfeitoModal';
import AtivarEfeitoModal from '../../components/AtivarEfeitoModal';
import BonusPanelContent from '../combat/BonusPanelContent';
import ReacaoPanelContent from '../combat/ReacaoPanelContent';
import DescansoFab from '../DescansoFab';
import InfoValor from '../../components/InfoValor';
import SalvaguardaDoAlvoModal from '../combat/SalvaguardaDoAlvoModal';
import ImpulsoTelecineticoModal from '../combat/ImpulsoTelecineticoModal';
import styles from './CombatTab.module.css';

/** Duração total da "piscada" de Fim do Turno (ver `fimDoTurno`) — os
 * 2 planos fecham na 1ª metade e abrem na 2ª. */
const DURACAO_PISCADA_MS = 500;

export type RecursoTurno = 'acao' | 'bonus' | 'reacao';
export type EstadoRecurso = 'disponivel' | 'usada';

/** Forma repetida por boa parte dos recursos "gasta e recupera" da
 * ficha (G4.2 do foco de saúde do projeto, ver `EmDevB.md`) — cada
 * característica nova de classe/espécie que só soma/consome usos
 * reaproveita esta forma em vez de 3 props soltas. */
interface RecursoContado {
  maximo: number;
  restantes: number;
  onUsar: () => boolean;
}

interface CombatTabProps {
  /** `true` = Armadura equipada (Leve/Média/Pesada) sem treinamento —
   * Desvantagem em D20 de Força ou Destreza (SDD "Penalidades por
   * Falta de Proficiência", ver `core/proficienciaArmadura.ts`).
   * Afeta Iniciativa e qualquer rolagem de ataque (todo ataque com
   * arma/desarmado usa Força ou Destreza). */
  desvantagemForcaDestreza: boolean;
  /** As perícias finais do personagem (mesma lista da aba Atributos,
   * `core/calculoPersonagem.ts` `PericiaFinal[]`) — usado só pelas 4
   * Ações genéricas do Cap. 1 que têm teste de perícia próprio
   * (Analisar/Esconder/Influenciar/Procurar, ver `data/exampleCombat.ts`
   * `periciasTeste`), pra rolar com o mod./ⓘ certos em vez de só
   * mostrar texto. */
  pericias: PericiaFinal[];
  /** Nome da armadura equipada quando ela impõe Desvantagem em
   * Furtividade — mesmo campo/mesma regra de `AtributosTab.tsx`. */
  desvantagemFurtividadeArmadura: string | null;
  /** Bárbaro nível 7 (Instintos Primitivos) — Vantagem em Iniciativa.
   * Combinada com `desvantagemForcaDestreza` via `resolverVantagem`
   * (se coincidirem, cancelam — regra real). */
  temInstintosPrimitivos: boolean;
  pvAtual: number;
  pvMax: number;
  /** PV Temporário atual (ex: Vigor Ínfero/Vitalidade Vazia) — absorve
   * dano antes do PV normal. 0 = nenhum, linha some. */
  pvTemporario: number;
  /** Recursos de classe com contador de todas as classes (passivo, abaixo do HP). */
  recursosDeClasse: RecursoVisivel[];
  onAlterarPv: (delta: number) => void;
  /** Aplica a cura de magia no PV E dispara o efeito visual de Cura
   * (ver `FichaShell.tsx` `onCuraDeMagiaAplicada`) — diferente de
   * `onAlterarPv` puro (usado por Recuperar Fôlego e os botões
   * manuais de PV, que não disparam esse efeito). */
  onCuraDeMagiaAplicada: (total: number) => void;
  /** Cria um Pet a partir do catálogo de `Criatura` (ver `core/pets.ts`)
   * — usado por Convocar Montaria (Paladino, Montaria Fiel). Mesma
   * função que a aba Pets já usa pra "Adicionar Pet"/Familiar. */
  onAdicionarPet: (nome: string, criaturaId: string, origemInvocacaoId?: string, ajustes?: AjustesPet) => void;
  /** Bênção do Tenebroso (Bruxo, Patrono Ínfero, nível 3+). */
  bencaoDoTenebroso: { disponivel: boolean; onAplicar: () => void };
  /** Lançar no Inferno (Bruxo, Patrono Ínfero, nível 14) — 1x por
   * Descanso Longo, ou gasta 1 Espaço de Pacto pra recuperar o uso. */
  lancarNoInferno: {
    disponivel: boolean;
    gasto: boolean;
    onUsar: () => boolean;
    onRecuperarComEspacoDePacto: () => boolean;
  };
  turnState: Record<RecursoTurno, EstadoRecurso>;
  onMarcarUsado: (categoria: RecursoTurno) => void;
  onFimDoTurno: () => void;
  espacos: EspacoDeMagiaAtivo[];
  espacosGastosPorCirculo: Record<number, number>;
  onGastarSlotCirculo: (circulo: number, classeNome?: string) => boolean;
  /** Nome da classe ATIVA — dona do pool acima. Ver `MagiasTab.tsx`. */
  classeAtivaNome: string;
  /** Ponte de Magia de Pacto (SDD Multiclasse seção 8.5) — `null` pra
   * quem não tem Bruxo + outra classe conjuradora ao mesmo tempo. */
  ponte: PoolDePonte | null;
  estiloDeLuta: EstiloDeLuta | null;
  /** Nível TOTAL do personagem (soma das classes): dano/cura de magia escala por ele (Livro, Cap. 2 Multiclasse). */
  nivel: number;
  /** Nível da classe que dá Recuperar Fôlego / Indomável (Guerreiro) — o `nivel` acima segue a classe em foco. */
  nivelRecuperarFolego: number;
  nivelIndomavel: number;
  /** Recuperar Fôlego / Mente Tática (Guerreiro). */
  folego: RecursoContado;
  /** Canalizar Divindade (Paladino) — `maximo` 0 = antes do nível 3 ou
   * sem a classe. Sentido Divino gasta 1 uso deste banco. */
  canalizarDivindade: RecursoContado;
  /** Mãos Consagradas (Paladino) — `maximo`/`restantes` em PONTOS de PV
   * (não em usos). Um toque só pode curar PV E remover condição(ões) ao
   * mesmo tempo (regra real — Toque Restaurador nível 14 só ADICIONA
   * opções de condição ao mesmo gasto, não é exclusivo com curar),
   * então `onConfirmar` recebe tudo junto e desconta o total de uma vez
   * só. `pontosCurar` só aplica no PV de verdade quando `alvo === 'self'`
   * (sem ficha de aliado no app pra aplicar em outra criatura — e
   * remover condição nunca restaura PV de ninguém, regra real). */
  maosConsagradas: {
    maximo: number;
    restantes: number;
    condicoesDisponiveis: string[];
    onConfirmar: (pontosCurar: number, alvo: 'self' | 'outro' | null, condicoes: string[]) => boolean;
  };
  /** Conhecimento de Pedras (Anão) — `maximo` 0 = espécie não é Anão. */
  conhecimentoDePedras: RecursoContado;
  /** Conexão Telepática (Psiônico, UA) — `disponivel` `false` = personagem sem a classe. */
  conexaoTelepatica: {
    disponivel: boolean;
    dadosMaximo: number;
    dadosRestantes: number;
    lados: number;
    gratisDisponivel: boolean;
    alcanceAtual: number | null;
    onIniciar: () => boolean;
    onResultado: (alcance: number) => void;
    /** Impulso Telecinético: CD de magia do Psiônico e gasto de 1 dado (só quando o alvo falha). */
    cdImpulso: number | null;
    onGastarDado: () => boolean;
  };
  /** Técnicas Telecinéticas (Psiônico, subclasse Psicinético, nível 3) — adiciona a opção de
   * dado 1d4 (nunca gasta recurso) e a escolha de efeito extra ao Impulso Telecinético acima.
   * `false` = personagem sem a característica (fluxo de Impulso Telecinético fica idêntico a
   * antes dela existir). */
  tecnicasTelecineticasDisponivel: boolean;
  /** Pico de Adrenalina (Orc) — `maximo` 0 = espécie não é Orc. */
  picoDeAdrenalina: RecursoContado;
  /** Ataque de Sopro (Draconato) — `disponivel` `false` = espécie não
   * é Draconato. */
  ataqueDeSopro: RecursoContado & {
    disponivel: boolean;
    cd: number;
    explicacaoCd: ExplicacaoCalculo;
    numDados: number;
    tipoDano: string | null;
  };
  /** Voo Dracônico (Draconato, nível 5+) — `disponivel` `false` = não
   * disponível. */
  vooDraconico: { disponivel: boolean; gasto: boolean; onUsar: () => boolean };
  /** Ancestralidade Gigante (Golias) — `escolhida` é o nome da opção
   * escolhida na criação (ex.: "Arrepio do Gelo (Gigante do Gelo)"),
   * `null` = não é Golias. Mesmo contador de usos pras 6 opções
   * possíveis. */
  ancestralidadeGigante: RecursoContado & { escolhida: string | null };
  modConstituicaoAtual: number;
  /** Forma Grande (Golias, nível 5+) — `disponivel` `false` = não
   * disponível. `ativa` = transformado AGORA (diferente de `gasto` —
   * ver comentário em `armazenamentoPersonagens.ts`). */
  formaGrande: { disponivel: boolean; gasto: boolean; ativa: boolean; onUsar: () => boolean };
  /** Fúria (Bárbaro) — ver sdd/sdd-barbaro-furia.md. `disponivel` =
   * classe tem esse recurso (`maximo > 0`). Card fixo sempre visível
   * nesta aba (não só dentro do painel de Ação Bônus) — decisão
   * confirmada com o Osmar: ativar consome 1 uso no painel de Bônus,
   * mas o estado/efeitos ficam num card na tela principal do Combate,
   * com botão "Encerrar Fúria" ali mesmo. */
  furia: {
    disponivel: boolean;
    maximo: number;
    restantes: number;
    ativa: boolean;
    /** Dano da Fúria no nível atual — soma no dano de ataques baseados
     * em Força enquanto ativa (já embutido em `ataqueAtual`/
     * `ataqueBonus` quando `ativa`; aqui só pra exibir no card). */
    bonusDano: number;
    onUsar: () => boolean;
    /** Fúria Persistente (Bárbaro nível 15+) — `true` só quando: tem a
     * característica, já gastou pelo menos 1 uso de Fúria, e ainda não
     * usou essa recuperação desde o último Descanso Longo. Não trava
     * no instante exato de rolar Iniciativa (regra real) — vira um
     * botão sempre visível no card enquanto disponível, mesma ideia de
     * outros botões condicionais de card (ex.: Bênção do Tenebroso). */
    persistenteDisponivel: boolean;
    onRecuperarPersistente: () => void;
    /** Trilha da Árvore do Mundo (nível 3+) — Força Revigorante: no
     * início do turno rola Xd6 (X = bônus de Dano da Fúria) de PV
     * Temporário pra OUTRA criatura — o app não aplica sozinho (não
     * modela "outra criatura"), só rola e mostra o total. */
    vitalidadeDaArvoreDisponivel: boolean;
    /** Força Revigorante — 1x por turno (reseta no Fim do Turno, mesmo
     * padrão de Golpe de Escudo/Esmagador/Talhador — troca da versão
     * anterior sem trava, decisão do Osmar 2026-09). `onMarcarUsada`
     * só marca o flag — a rolagem em si continua local a este
     * componente (`usarForcaRevigorante`, já rola o Xd6). */
    forcaRevigoranteUsadaTurno: boolean;
    onMarcarForcaRevigoranteUsada: () => void;
  };
  /** Ataque Imprudente (Bárbaro, nível 2+) — decidido só na 1ª jogada
   * de ataque do turno (o painel de Ação abre um mini-picker "Ataque
   * Normal"/"Ataque Imprudente" nesse momento), mas `ativo` vale pro
   * turno inteiro (Ataque Extra não pergunta de novo). Reseta sozinho
   * no Fim do Turno. `onAtivar` só liga — nunca desliga manualmente
   * (a regra real não dá esse controle; só acaba no fim do turno). */
  ataqueImprudente: { disponivel: boolean; ativo: boolean; onAtivar: () => void };
  /** Grupo A dos Talentos Selvagens (Atmocinese/Criocinese/Pirocinese) —
   * `tipo` = o novo tipo de dano (ou `null` sem o talento);
   * `usadoTurno` reseta no Fim do Turno. Ver `core/talentosSelvagens.ts`. */
  trocaTipoDeDanoTalentoSelvagem: { tipo: string | null; usadoTurno: boolean; onUsar: () => void };
  /** Grupo B dos Talentos Selvagens (Clarividência/Empata) — `acao` =
   * "Procurar" ou "Influenciar" (ou `null` sem o talento); usos =
   * Bônus de Proficiência/Descanso Longo, mesmo `RecursoContado` de
   * Ancestralidade Gigante. Ver `core/talentosSelvagens.ts`. */
  vantagemTalentoSelvagem: RecursoContado & { acao: string | null };
  /** Grupo C dos Talentos Selvagens (Modelador de Carne/Trapaceiro
   * Psiônico) — `atual` é `nome`/`atributo`/`pericias` do talento
   * ATIVO, ou `null` sem o talento. Afeta o card "Influenciar"
   * (Enganação/Persuasão também são roladas lá — ver CLAUDE.md §6.6).
   * Ver `core/talentosSelvagens.ts`. */
  testeBonificadoTalentoSelvagem: RecursoContado & { atual: { nome: string; atributo: string; pericias: string[] } | null };
  /** Biocinese (Talento Selvagem, E7) — "quando magia sua cura PV, pode
   * rolar 1d4 extra e somar" (ver `core/talentosSelvagens.ts`); repassado
   * pros 3 painéis que conjuram magia com cura. */
  temBiocineseAtiva: boolean;
  /** Golpe Brutal (Bárbaro, nível 9+) — precisa do Ataque Imprudente
   * já ativo nesse turno (regra real). `dados` = 1 (nível 9-16) ou 2
   * (17+, "2d10"). `efeitosNivel13`/`escolhas` decidem quais efeitos
   * aparecem no picker pós-rolagem e se é 1 ou 2 escolhas (nível 17).
   * `usadoTurno` — 1x por turno, reseta no Fim do Turno (mesmo padrão
   * de `ataqueImprudente` acima, mas sem "desligar" manual). */
  golpeBrutal: {
    disponivel: boolean;
    dados: number;
    efeitosNivel13: boolean;
    escolhas: number;
    usadoTurno: boolean;
    onUsar: () => void;
  };
  /** Cortar (Mestre em Armas Grandes) — `disponivel` = talento presente
   * + arma Corpo a Corpo equipada (gate pro botão manual "Reduziu a 0
   * PV?"). `ataque` = MESMA arma do ataque principal, só não-`null`
   * quando o Crítico foi detectado sozinho OU o jogador confirmou
   * manualmente — vira a linha de Ação Bônus (mesmo padrão de
   * `ataqueBonus`). `onUsar` consome o uso (reseta pro próximo
   * Crítico/confirmação). Reseta sozinho no Fim do Turno. */
  cortar: {
    disponivel: boolean;
    ataque: AtaqueResolvido | null;
    onConfirmarReduziuAZero: () => void;
    onUsar: () => void;
  };
  /** Golpe de Escudo (Mestre em Escudos) — `disponivel` = talento +
   * arma Corpo a Corpo + Escudo equipado. Sem rolagem de dano (só
   * empurra/derruba) — o app mostra a CD, jogador resolve na mesa e
   * marca `onUsar` (1x por turno, reseta no Fim do Turno). */
  golpeDeEscudo: {
    disponivel: boolean;
    cd: number | null;
    explicacaoCd: ExplicacaoCalculo | null;
    usadoTurno: boolean;
    onUsar: () => void;
  };
  /** Ramos da Árvore (Bárbaro, Trilha da Árvore do Mundo, nível 6) —
   * `disponivel` = Fúria ativa + nível 6+. Reação de verdade (não
   * ligada ao SEU ataque, diferente de Golpe de Escudo) — mora no
   * painel de Reação e consome o mesmo slot genérico de Reação do
   * turno (`turnState.reacao`), não um `usadoTurno` próprio. */
  ramosDaArvore: {
    disponivel: boolean;
    cd: number | null;
    explicacaoCd: ExplicacaoCalculo | null;
  };
  /** Raízes Devastadoras (Bárbaro, Trilha da Árvore do Mundo, nível 10)
   * — `disponivel` = nível 10+ (SEM checar Fúria — diferente de Ramos
   * da Árvore/Percorrer a Árvore, o texto não menciona Fúria) + arma do
   * ataque PRINCIPAL com propriedade Pesada ou Versátil (checado em
   * `FichaShell.tsx`). Segue o Fluxo Acerto/Erro igual Esmagador/
   * Talhador: ao ACERTAR com essa arma, o popup de dano ganha o botão
   * "🌳 Raízes Devastadoras" — toca nele, abre `EscolherEfeitoModal`
   * (Derrubar/Empurrar); Empurrar é automático (sem salvaguarda),
   * Derrubar abre `SalvaguardaDoAlvoModal` com esta CD (mesma fórmula
   * de Ramos da Árvore/Golpe de Escudo, arquivo próprio
   * `core/raizesDevastadoras.ts`). Sem limite de 1x/turno (o livro não
   * restringe) — pode oferecer em mais de 1 ataque do mesmo turno. */
  raizesDevastadoras: {
    disponivel: boolean;
    cd: number | null;
    explicacaoCd: ExplicacaoCalculo | null;
  };
  /** Percorrer a Árvore (Bárbaro, Trilha da Árvore do Mundo, nível 14)
   * — `disponivel` = Fúria ativa + nível 14+. 2 cards (pedido do
   * Osmar, 2026-09, testando): a versão base (18m) é um Ação Bônus
   * normal, disponível todo turno (só a economia genérica de Ação
   * Bônus do turno trava, igual qualquer outro recurso desse painel);
   * "Longa Distância" (45m + até 6 criaturas) é 1x por FÚRIA
   * (`estendidaDisponivel`, reseta ao reativar a Fúria — ver
   * `usarFuria` em `FichaShell.tsx`), sem CD/rolagem em nenhuma das
   * duas (é só teleporte, sem dano). */
  percorrerArvore: {
    disponivel: boolean;
    estendidaDisponivel: boolean;
    onUsarEstendida: () => boolean;
  };
  /** Esmagador/Talhador — `esmagadorDisponivel`/`talhadorDisponivel` =
   * talento + ataque PRINCIPAL causa o tipo de dano certo + ainda não
   * usado neste turno (checado em `FichaShell.tsx`). Segue o Fluxo
   * Acerto/Erro: ao ACERTAR o ataque normal, o popup de dano ganha um
   * botão do talento que abre `AtivarEfeitoModal` — "Ativar" chama
   * `onAtivarX` (marca o uso); "Não usar" só fecha (flag continua
   * livre pro próximo ataque do turno). Sem controle de Crítico
   * (Vantagem/Desvantagem contra o alvo) — decisão do Osmar, 2026-09,
   * fora de escopo (app não modela turno/alvo nesse nível). */
  golpeCondicional: {
    esmagadorDisponivel: boolean;
    talhadorDisponivel: boolean;
    onAtivarEsmagador: () => void;
    onAtivarTalhador: () => void;
  };
  /** Mãos Curativas (Aasimar) — `disponivel` `false` = espécie não é
   * Aasimar. */
  maosCurativas: { disponivel: boolean; gasto: boolean; dados: number; onUsar: () => boolean };
  /** Sussurrador Mental (Talento Selvagem, E7) — 1 uso só, recupera no
   * Descanso Curto OU Longo (reset já é feito em `FichaShell.tsx`, não
   * aqui). Ver `core/talentosSelvagens.ts`. */
  sussurradorMental: { disponivel: boolean; gasto: boolean; onUsar: () => boolean };
  /** Repudiar Inimigos (Paladino, nível 9) — `false` antes do nível 9.
   * Gasta 1 uso do MESMO banco de Canalizar Divindade que Sentido
   * Divino (`canalizarDivindade` acima), tempo Ação (não Bônus). */
  temRepudiarInimigos: boolean;
  /** Golpes Radiantes (Paladino, nível 11) — `false` antes do nível 11.
   * Repassada direto pro `AcaoPanelContent.tsx`, sem estado próprio
   * aqui (sempre ativa, sem gasto de recurso). */
  temGolpesRadiantes: boolean;
  /** Arma Sagrada (Paladino, Juramento da Devoção, nível 3) — toggle
   * sem contador de tempo (mesmo padrão da Fúria, ver
   * `DECISOES-COMBATE.md`): card fixo no corpo da aba Combate enquanto
   * `ativa`, com botão "Encerrar". `disponivel` = tem a característica
   * (independe da arma atual); `elegivel` = a arma ATUALMENTE equipada
   * é Corpo a Corpo de verdade (não Ataque Desarmado) — só entra na
   * conta pra oferecer a ATIVAÇÃO; encerrar funciona mesmo sem
   * `elegivel` (jogador pode ter trocado de arma). `bonus` já vem
   * zerado quando a arma atual não é mais elegível (ver
   * `FichaShell.tsx`). */
  /** Defesa Superior (Monge nível 18) — card com Ativar (3 Foco)/Encerrar. */
  /** Sintonia Elemental (Monge/Elementos nível 3) — card com Ativar (1 Foco)/Encerrar. */
  /** Ápice Elemental (Monge/Elementos nível 17) — Golpes Potencializados (1x por turno). */
  /** Ladino — `nivel` 0 = não tem a classe (ver `core/ladino.ts`). */
  ladino: {
    nivel: number;
    ataqueFurtivoUsadoTurno: boolean;
    onUsarAtaqueFurtivo: () => void;
    miraFirme: EstadoMiraFirme;
    onMudarMiraFirme: (estado: EstadoMiraFirme) => void;
    explicacaoCdGolpeAstuto: ExplicacaoCalculo;
    temKitDeVeneno: boolean;
    deslocamentoM: number;
  };
  apiceElemental: {
    disponivel: boolean;
    golpesUsadoTurno: boolean;
    onUsarGolpes: () => void;
    /** Passo Destrutivo (2ª parte do Ápice) — ligado no turno ao usar o Passo do Vento. */
    passoDestrutivoAtivoTurno: boolean;
    onLigarPassoDestrutivo: () => void;
    /** Resistência a Dano do Ápice (3ª parte): tipo escolhido (trocável a cada turno) e o setter. */
    resistencia: string | null;
    onEscolherResistencia: (tipo: string) => void;
  };
  sintoniaElemental: {
    disponivel: boolean;
    ativa: boolean;
    onAlternar: () => boolean;
  };
  defesaSuperior: {
    disponivel: boolean;
    ativa: boolean;
    onAlternar: () => boolean;
  };
  defesaPsionica: {
    disponivel: boolean;
    ativa: boolean;
    dadosRestantes: number;
    onAtivar: () => boolean;
  };
  menteAgucada: {
    disponivel: boolean;
    ativa: boolean;
    anotado: number | null;
    usadaNoTurno: boolean;
    dadosRestantes: number;
    onAtivar: () => void;
    onEncerrar: () => void;
    onTrocado: () => void;
  };
  /** Transe Destrutivo (Psiônico, Psicinético nível 6, E6c-f) — mesmo formato de
   * `defesaPsionica`, mas com `onEncerrar` manual (igual Mente Aguçada, ver
   * `core/transeDestrutivo.ts`). O bônus de dano (rolar o Dado de Energia grátis ao conjurar com
   * Espaço de Magia) não precisa de callback aqui — é oferecido pelo motor de rolagem direto
   * (`TranseDestrutivoProvider`), só exige `transeDestrutivo.ativa` ligado. */
  transeDestrutivo: {
    disponivel: boolean;
    ativa: boolean;
    dadosRestantes: number;
    onAtivar: () => boolean;
    onEncerrar: () => void;
  };
  retaliacaoPsiquica: {
    disponivel: boolean;
    dadosRestantes: number;
    dadosLados: number;
    cd: number | null;
    onGastarDado: () => boolean;
  };
  /** Campo de Rebatimento (Psiônico, subclasse Psicinético, nível 6, E6c-d) — mesmo formato de
   * `retaliacaoPsiquica`. */
  campoDeRebatimento: {
    disponivel: boolean;
    dadosRestantes: number;
    dadosLados: number;
    cd: number | null;
    onGastarDado: () => boolean;
  };
  /** Chamado com o valor de PV Temporário ganho (sempre, independente do resultado da
   * salvaguarda) — `FichaShell.tsx` aplica via `ganharPvTemporario`. */
  onGanharPvTempCampoDeRebatimento: (valor: number) => void;
  /** Esmagamento Telecinético Aprimorado (Psiônico, subclasse Psicinético, nível 10, E6c-e) —
   * sem `cd` própria (reaproveita a salvaguarda da magia em si). */
  esmagamentoAprimorado: {
    disponivel: boolean;
    dadosRestantes: number;
    dadosLados: number;
    onGastarDado: () => boolean;
  };
  /** Telecinese Intensificada (Psiônico, subclasse Psicinético, nível 14, E6c-g) — gasta 4 Dados
   * de Energia Psiônica (`onGastarDados` desconta os 4 de uma vez, igual nos 2 jeitos de
   * conjurar). */
  telecineseIntensificada: {
    disponivel: boolean;
    dadosRestantes: number;
    dadosLados: number;
    onGastarDados: () => boolean;
  };
  restauracaoPsionica: {
    disponivel: boolean;
    usada: boolean;
    dadosGastos: number;
    onUsar: () => boolean;
  };
  armaSagrada: {
    disponivel: boolean;
    elegivel: boolean;
    ativa: boolean;
    bonus: number;
    nomeArma: string;
    onUsar: () => boolean;
  };
  /** Resplendor Sagrado (Paladino, Juramento da Devoção, nível 20) —
   * toggle sem contador de tempo (mesmo padrão de Arma Sagrada), mas
   * com 1 uso só por Descanso Longo (`gasto`) em vez de um banco
   * contado. Ação Bônus pra ativar (card no painel de Bônus, ver
   * `BonusPanelContent.tsx`); os 3 efeitos são `textonly` — só o
   * `dano` (mod. Carisma + Bônus de Proficiência) aparece como texto
   * informativo no card "ATIVA", pro jogador aplicar manualmente.
   * `onRecuperarComEspaco` gasta 1 espaço de 5º círculo pra liberar o
   * uso de novo antes do próximo Descanso Longo. */
  resplendorSagrado: {
    disponivel: boolean;
    ativa: boolean;
    gasto: boolean;
    dano: number;
    onUsar: () => boolean;
    onRecuperarComEspaco: () => boolean;
  };
  /** Revelação Celestial (Aasimar, nível 3+) — escolhida de novo a
   * cada uso (natureza `escolha_reutilizavel`), por isso a lista de
   * `opcoes` vem daqui, não do wizard. */
  revelacaoCelestial: {
    disponivel: boolean;
    gasto: boolean;
    formaAtiva: string | null;
    opcoes: OpcaoSubescolha[];
    danoBonus: number;
    cdManto: number;
    onUsar: (formaEscolhida: string) => boolean;
  };
  /** Ações genéricas do Cap. 1 (ex.: Procurar/Analisar) que algum
   * Talento Geral (Analítico/Mente Aguçada) também libera como Ação
   * Bônus — continuam disponíveis na lista de Ação normal também, o
   * jogador escolhe qual usar a cada turno. Vazio = nenhum talento
   * desse tipo. */
  acoesGenericasBonus: AcaoBase[];
  /** Falar com Animais - Traço de Gnomo (Gnomo do Bosque) —
   * `disponivel` `false` = não é essa sub-escolha. */
  falarComAnimaisGnomo: RecursoContado & { disponivel: boolean };
  conjura: boolean;
  /** Truques/Magias Preparadas já roteados por Tempo de Conjuração
   * (Ação/Ação Bônus/Reação) — ver `useMagiasEConjuracao.ts`. Cada
   * painel do Combate só recebe a lista do seu próprio tipo. */
  truquesAcao: MagiaComClasseOpcional[];
  truquesBonus: MagiaComClasseOpcional[];
  magiasPreparadasAcao: MagiaComClasseOpcional[];
  magiasPreparadasBonus: MagiaComClasseOpcional[];
  magiasPreparadasReacao: MagiaComClasseOpcional[];
  /** Maestria de Magias (Mago, nível 18) — `{1: nomeMagia, 2: nomeMagia}`,
   * `{}` pra quem não tem a característica. Vale pros painéis de Ação
   * e Ação Bônus (não filtrado por tipo, é só consulta). */
  maestriaDeMagiasAtuais: Record<number, string>;
  /** Assinatura Mágica (Mago, nível 20) — as 2 magias escolhidas,
   * `[]` pra quem não tem. Vale pros painéis de Ação e Ação Bônus,
   * mesmo espírito de `maestriaDeMagiasAtuais`. */
  assinaturaMagicaAtuais: string[];
  /** Quais das 2 já conjuraram de graça neste período (zera em
   * Descanso Curto E Longo) — ver `core/assinaturaMagica.ts`. */
  assinaturaMagicaGastas: string[];
  /** Magia fixa de classe base (Destruição Divina do Paladino,
   * Montaria Fiel...) — `[]` pra quem não tem nenhuma. Mesmo espírito
   * de `assinaturaMagicaAtuais`, ver `core/magiasFixasDeClasse.ts`. */
  magiasFixasClasseAtuais: MagiaFixaDeClasse[];
  /** Usos grátis já gastos de cada magia fixa (chave = nome da magia),
   * zera só no Descanso Longo. */
  magiasFixasClasseGastas: Record<string, number>;
  /** Chamado sempre que uma magia conjura de graça (Maestria,
   * Assinatura OU magia fixa de classe) — quem chama decide se
   * precisa marcar "gasta". */
  onUsarMagiaGratisDeClasse: (nomeMagia: string) => void;
  modAcertoConjuracao: number | null;
  /** Resumo de conjuração JÁ calculado por CADA classe conjuradora do
   * personagem (Entrega 5c) — usado pra resolver o mod./CD pela
   * classe DONA da magia sendo conjurada, não só pela classe ativa
   * (pill), ver `core/magiasPersonagem.ts`
   * `modAcertoConjuracaoPorClasse` e `PENDENCIAS.md` "Multiclasse —
   * acerto/CD de magia...". */
  resumosPorClasse: ResumoConjuracaoPorClasse[];
  /** Quebra do `modAcertoConjuracao` pro popup de rolagem (B7) —
   * `null` nos mesmos casos que `modAcertoConjuracao`. */
  explicacaoAcertoConjuracao: ExplicacaoCalculo | null;
  /** Quebra da CD de magia (B8) — usada nos popups de Salvaguarda de
   * Magia e Lançar no Inferno (mesma CD, ver `cdConjuracao`). `null`
   * nos mesmos casos que `modAcertoConjuracao`. */
  explicacaoCdConjuracao: ExplicacaoCalculo | null;
  /** NOME do truque vinculado a Explosão Agonizante + mod. de Carisma
   * — ver `MagiasTab.tsx`/`core/invocacoesMisticas.ts`. */
  truqueVinculadoAgonizante: string | undefined;
  modCarisma: number;
  /** Truque Potente (Mago/Evocador, nível 3, regra oficial — ver
   * `core/evocador.ts`) — metade de dano no erro/salvaguarda de truque
   * com dano, sem efeitos adicionais. */
  truquePotenteAtivo: boolean;
  /** Evocação Potencializada (Mago/Evocador, nível 10, regra oficial —
   * ver `core/evocador.ts`) — soma o mod. de Inteligência ao dano de
   * magia de Evocação de Mago. */
  evocacaoPotencializadaAtiva: boolean;
  /** Sobrecarga (Mago/Evocador, nível 14, regra oficial — ver
   * `core/evocador.ts`) — pode causar dano máximo em vez de rolar
   * (magia de Mago com dano, espaço de 1º a 5º círculo). */
  sobrecargaAtiva: boolean;
  sobrecargaUsosDesdeDescanso: number;
  onUsarSobrecarga: () => void;
  numAtaques: number;
  indomavel: RecursoContado;
  pontosDeSorte: RecursoContado;
  /** Valentão de Taverna (Dano Garantido) — `true` = pode rerolar 1 no
   * dano do Ataque Desarmado. */
  danoDesarmadoRerollDisponivel: boolean;
  /** Perfurador — `true` = pode rerolar 1 dado à escolha quando o dano
   * causado for Perfurante (ver `core/rerollDanoTalento.ts`). */
  perfuradorDisponivel: boolean;
  surto: RecursoContado & { usadoTurno: boolean };
  mestreTatico: CaracteristicaNivel | null;
  ataquesEstudados: CaracteristicaNivel | null;
  ajusteTatico: CaracteristicaNivel | null;
  ataqueAtual: AtaqueResolvido | null;
  /** Ataque de Oportunidade: a arma principal se for Corpo a Corpo, senão o Ataque Desarmado. */
  ataqueOportunidade: AtaqueResolvido | null;
  ataqueBonus: AtaqueResolvido | null;
  /** Torrente de Golpes (Monge) — sempre Ataque Desarmado, `null` =
   * personagem sem Pontos de Foco (não é Monge nível 2+). */
  ataqueTorrente: AtaqueResolvido | null;
  /** Pontos de Foco (Monge) — gasto pelas 3 técnicas do painel de Ação
   * Bônus. Ver sdd/sdd-monge.md seção 3. */
  pontosDeFoco: RecursoContado;
  /** Metabolismo Incomum (Monge nível 2, ver sdd/sdd-monge.md seção 8)
   * — `false` quando não é Monge nível 2+, ou já usado desde o último
   * Descanso Longo. Oferecido como pergunta Sim/Não ao rolar
   * Iniciativa (nunca automático — é opcional). */
  metabolismoIncomumDisponivel: boolean;
  /** Dado de Artes Marciais do Monge (6/8/10/12) — usado na rolagem de
   * cura de Metabolismo Incomum. `0` se `metabolismoIncomumDisponivel`
   * for `false`. */
  ladosArtesMarciaisMonge: number;
  /** Nível de Monge (não o nível total do personagem) — soma na
   * rolagem de cura de Metabolismo Incomum. */
  nivelMonge: number;
  /** Mod. de Destreza — Defletir Ataques (Monge nível 3). */
  desModMonge: number;
  /** Deslocamento já formatado + a conta do ⓘ — `core/deslocamento.ts` (linha passiva embaixo da Reação). */
  deslocamento: string;
  explicacaoDeslocamento: ExplicacaoCalculo;
  /** Foco Perfeito (Monge nível 15) — devolve N Pontos de Foco gastos. */
  onRecuperarPontosDeFoco: (quantidade: number) => void;
  /** Reservas Psiônicas (Psiônico nível 18, E5b) — nível de Psiônico (0 = não tem a classe) e Dados de Energia Psiônica restantes AGORA, pra decidir quanto devolver ao rolar Iniciativa. */
  nivelPsionico: number;
  dadosEnergiaRestantes: number;
  onRecuperarDadosEnergiaPsionica: (quantidade: number) => void;
  /** Foco Aprimorado (Defesa Paciente) — soma PV Temporário (não acumula, fica o maior). */
  onGanharPvTemporario: (valor: number) => void;
  /** Golpe Atordoante (Monge nível 5) — CD (8+SAB+prof) e controle de
   * 1x por turno. Aparece como botão no popup de dano de um acerto com
   * arma de Monge/Desarmado e abre `SalvaguardaDoAlvoModal`. */
  golpeAtordoante: {
    explicacaoCd: ExplicacaoCalculo;
    usadoTurno: boolean;
    onUsar: () => void;
  };
  /** Zera Pontos de Foco gastos + marca a característica como usada
   * até o próximo Descanso Longo. A ROLAGEM de cura (dado de Artes
   * Marciais + nível de Monge) acontece aqui no CombatTab — ver
   * `confirmarMetabolismoIncomum`. */
  onConfirmarMetabolismoIncomum: () => void;
  /** Inspiração de Bardo / Perícia Inigualável — mesmo banco de usos. */
  inspiracao: RecursoContado & {
    tamanhoDado: number;
    fonteDeInspiracao: boolean;
    onRecuperarComEspaco: () => boolean;
    onDevolverUso: () => void;
  };
  contraEncantamentoDisponivel: boolean;
  palavrasDeInterrupcaoDisponivel: boolean;
  periciaInigualavelDisponivel: boolean;
  iniciativaMod: number | null;
  /** Quebra do `iniciativaMod` (mesmo `ExplicacaoCalculo` já usado no
   * "ⓘ" de `AtributosTab`) — passada pro popup de rolagem (B7). */
  explicacaoIniciativa: ExplicacaoCalculo;
  onRolarIniciativa?: () => void;
  /** Colheita Macabra (Necromante, nível 3+) — o modal de verdade mora
   * no `FichaShell.tsx` (sobrevive à troca de aba); aqui só repassa pro
   * painel de Ação avisar quando a conjuração se qualifica, ver
   * `core/necromante.ts`. */
  colheitaMacabra: { disponivel: boolean; onDisponivel: (cura: number) => void };
  /** Disciplinas Psiônicas pós-conjuração (Psiônico UA, E4c: Aperfeiçoamento
   * de Precognição/Bio-Retorno/Insinuação do Id/Pensamentos Destrutivos) —
   * mesmo motivo da Colheita Macabra acima (modal de verdade mora no
   * `FichaShell.tsx`). `conhecidas` é `[]` pra quem não é Psiônico. */
  disciplinaPosConjuracao: {
    conhecidas: string[];
    bloqueadaNoTurno: boolean;
    onDisponivel: (d: DisciplinaPosConjuracaoPendente) => void;
  };
  /** Colheita dos Mortos (Necromante, nível 10) — passo de escolha de
   * pet fica dentro do próprio painel de Reação (não precisa
   * sobreviver a troca de aba, diferente da Colheita Macabra: a
   * Reação inteira acontece sem fechar o painel no meio). */
  colheitaDosMortos: {
    disponivel: boolean;
    personagemEnsanguentado: boolean;
    opcoes: { pet: Pet; cura: number }[];
    onEscolher: (petId: string, cura: number) => void;
  };
  mestreDaMorte: {
    disponivel: boolean;
    pets: Pet[];
    pvTemp: number;
    onUsar: (petIds: string[]) => void;
    explosaoLiberada: boolean;
  };
  modIntAtual: number;
  /** Quais pills de info aparecem em cada linha de magia — preferência
   * do aparelho (ver `core/preferenciasPillsMagia.ts`). */
  preferenciasPillsMagia: PreferenciasPillsMagia;
}

const LABELS: Record<RecursoTurno, { icone: string; nome: string }> = {
  acao: { icone: '⚔', nome: 'Ação' },
  bonus: { icone: '⚡', nome: 'Bônus' },
  reacao: { icone: '🛡', nome: 'Reação' },
};

/** Partículas decorativas da vinheta de Fúria (pedido do Osmar) —
 * posições fixas espalhadas pelas 4 bordas da tela, cada uma com seu
 * próprio `dx`/`dy` (direção "pra dentro" da tela, ver
 * `.furiaParticula` no CSS) e atraso/duração pra não pulsarem todas
 * juntas. Lista fixa (não sorteada) — decoração puramente visual, não
 * precisa variar entre renders. */
const PARTICULAS_FURIA: { top: string; left: string; dx: string; dy: string; delay: string; duration: string }[] = [
  { top: '4%', left: '0%', dx: '46px', dy: '10px', delay: '0s', duration: '3.1s' },
  { top: '18%', left: '0%', dx: '50px', dy: '-6px', delay: '0.6s', duration: '2.6s' },
  { top: '38%', left: '0%', dx: '42px', dy: '4px', delay: '1.4s', duration: '3.4s' },
  { top: '62%', left: '0%', dx: '48px', dy: '-8px', delay: '0.2s', duration: '2.9s' },
  { top: '82%', left: '0%', dx: '44px', dy: '6px', delay: '1.8s', duration: '3.2s' },
  { top: '4%', left: '100%', dx: '-46px', dy: '10px', delay: '0.9s', duration: '2.8s' },
  { top: '24%', left: '100%', dx: '-50px', dy: '-4px', delay: '0.3s', duration: '3.3s' },
  { top: '48%', left: '100%', dx: '-42px', dy: '8px', delay: '1.6s', duration: '2.7s' },
  { top: '70%', left: '100%', dx: '-48px', dy: '-6px', delay: '1.1s', duration: '3.0s' },
  { top: '90%', left: '100%', dx: '-44px', dy: '4px', delay: '0.5s', duration: '2.5s' },
  { top: '0%', left: '15%', dx: '6px', dy: '46px', delay: '0.4s', duration: '3.1s' },
  { top: '0%', left: '45%', dx: '-4px', dy: '50px', delay: '1.3s', duration: '2.7s' },
  { top: '0%', left: '75%', dx: '5px', dy: '44px', delay: '0.8s', duration: '3.4s' },
  { top: '100%', left: '25%', dx: '-6px', dy: '-48px', delay: '1.7s', duration: '2.9s' },
  { top: '100%', left: '55%', dx: '4px', dy: '-44px', delay: '0.1s', duration: '3.2s' },
  { top: '100%', left: '85%', dx: '-5px', dy: '-50px', delay: '1.0s', duration: '2.6s' },
];

/** Efeitos de Golpe Brutal (Bárbaro nível 9+, "Fortalecido" no 13) —
 * texto derivado das descrições reais em `caracteristicasClasse.ts`
 * (Golpe Brutal/Golpe Brutal Fortalecido), encurtado só pro card de
 * escolha. Fica aqui (não em `data/`) porque é texto de exibição da UI
 * do Combate, não dado consumido por `core/` — mesmo raciocínio do
 * texto hardcoded do picker "Ataque Normal/Imprudente". Puramente
 * informativo: o app não rastreia alvo/Deslocamento/status de
 * inimigo, então escolher só atualiza o feedback com o lembrete —
 * nenhum efeito é aplicado de verdade (ver Backlog.md, "ferramenta de
 * tracking de status" parada de propósito). */
const EFEITOS_GOLPE_BRUTAL: { nome: string; texto: string; nivelMinimo: 9 | 13 }[] = [
  {
    nome: 'Golpe Debilitador',
    texto: 'O Deslocamento do alvo é reduzido em 4,5m até o início do seu próximo turno (só 1 de cada vez, o mais recente).',
    nivelMinimo: 9,
  },
  {
    nome: 'Golpe Poderoso',
    texto:
      'O alvo é empurrado 4,5m pra longe de você — em seguida, você pode se mover até metade do seu Deslocamento em direção a ele sem provocar Ataques de Oportunidade.',
    nivelMinimo: 9,
  },
  {
    nome: 'Golpe Atordoante',
    texto: 'O alvo tem Desvantagem na próxima salvaguarda que realizar e não pode fazer Ataques de Oportunidade até o início do seu próximo turno.',
    nivelMinimo: 13,
  },
  {
    nome: 'Golpe Destruidor',
    texto: 'Até o início do seu próximo turno, a PRÓXIMA jogada de ataque de outra criatura contra o alvo ganha +5 (só 1 bônus de cada vez).',
    nivelMinimo: 13,
  },
];

export default function CombatTab({
  desvantagemForcaDestreza,
  pericias,
  desvantagemFurtividadeArmadura,
  temInstintosPrimitivos,
  pvAtual,
  pvMax,
  pvTemporario,
  recursosDeClasse,
  onAlterarPv,
  onCuraDeMagiaAplicada,
  onAdicionarPet,
  bencaoDoTenebroso: { disponivel: bencaoDoTenebrosoDisponivel, onAplicar: onAplicarBencaoDoTenebroso },
  lancarNoInferno: {
    disponivel: lancarNoInfernoDisponivel,
    gasto: lancarNoInfernoGasto,
    onUsar: onUsarLancarNoInferno,
    onRecuperarComEspacoDePacto: onRecuperarLancarNoInfernoComEspacoDePacto,
  },
  turnState,
  onMarcarUsado,
  onFimDoTurno,
  espacos,
  espacosGastosPorCirculo,
  onGastarSlotCirculo,
  classeAtivaNome,
  ponte,
  estiloDeLuta,
  nivel,
  nivelRecuperarFolego,
  nivelIndomavel,
  folego: { maximo: usosFolegoMaximo, restantes: usosFolegoRestantes, onUsar: onUsarUsoFolego },
  canalizarDivindade: {
    maximo: usosCanalizarMaximo,
    restantes: usosCanalizarRestantes,
    onUsar: onUsarUsoCanalizar,
  },
  maosConsagradas: {
    maximo: maosConsagradasMaximo,
    restantes: maosConsagradasRestantes,
    condicoesDisponiveis: condicoesMaosConsagradas,
    onConfirmar: onConfirmarMaosConsagradas,
  },
  conhecimentoDePedras: {
    maximo: usosConhecimentoDePedrasMaximo,
    restantes: usosConhecimentoDePedrasRestantes,
    onUsar: onUsarConhecimentoDePedras,
  },
  conexaoTelepatica,
  tecnicasTelecineticasDisponivel,
  picoDeAdrenalina: {
    maximo: usosPicoDeAdrenalinaMaximo,
    restantes: usosPicoDeAdrenalinaRestantes,
    onUsar: onUsarPicoDeAdrenalina,
  },
  ataqueDeSopro: {
    disponivel: ataqueDeSoproDisponivel,
    maximo: usosAtaqueDeSoproMaximo,
    restantes: usosAtaqueDeSoproRestantes,
    cd: cdAtaqueDeSopro,
    explicacaoCd: explicacaoCdAtaqueDeSopro,
    numDados: numDadosAtaqueDeSopro,
    tipoDano: tipoDanoAtaqueDeSopro,
    onUsar: onUsarAtaqueDeSopro,
  },
  vooDraconico: { disponivel: vooDraconicoDisponivel, gasto: vooDraconicoGasto, onUsar: onUsarVooDraconico },
  ancestralidadeGigante: {
    escolhida: ancestralidadeGiganteEscolhida,
    maximo: usosAncestralidadeGiganteMaximo,
    restantes: usosAncestralidadeGiganteRestantes,
    onUsar: onUsarAncestralidadeGigante,
  },
  modConstituicaoAtual,
  formaGrande: {
    disponivel: formaGrandeDisponivel,
    gasto: formaGrandeGasto,
    ativa: formaGrandeAtiva,
    onUsar: onUsarFormaGrande,
  },
  furia: {
    disponivel: furiaDisponivel,
    maximo: furiaMaximo,
    restantes: furiaRestantes,
    ativa: furiaAtiva,
    bonusDano: furiaBonusDano,
    onUsar: onUsarFuria,
    persistenteDisponivel: furiaPersistenteDisponivel,
    onRecuperarPersistente: onRecuperarFuriaPersistente,
    vitalidadeDaArvoreDisponivel,
    forcaRevigoranteUsadaTurno,
    onMarcarForcaRevigoranteUsada,
  },
  ataqueImprudente: {
    disponivel: ataqueImprudenteDisponivel,
    ativo: ataqueImprudenteAtivo,
    onAtivar: onAtivarAtaqueImprudente,
  },
  trocaTipoDeDanoTalentoSelvagem: {
    tipo: tipoDanoTrocaTalentoSelvagemAtual,
    usadoTurno: trocaTipoDeDanoTalentoSelvagemUsadaTurno,
    onUsar: onUsarTrocaTipoDeDanoTalentoSelvagem,
  },
  vantagemTalentoSelvagem: {
    acao: acaoVantagemTalentoSelvagemAtual,
    maximo: usosVantagemTalentoSelvagemMaximo,
    restantes: usosVantagemTalentoSelvagemRestantes,
    onUsar: onUsarVantagemTalentoSelvagem,
  },
  testeBonificadoTalentoSelvagem: {
    atual: testeBonificadoTalentoSelvagemAtual,
    maximo: usosTesteBonificadoTalentoSelvagemMaximo,
    restantes: usosTesteBonificadoTalentoSelvagemRestantes,
    onUsar: onUsarTesteBonificadoTalentoSelvagem,
  },
  temBiocineseAtiva,
  golpeBrutal: {
    disponivel: golpeBrutalDisponivel,
    dados: golpeBrutalDados,
    efeitosNivel13: golpeBrutalEfeitosNivel13,
    escolhas: golpeBrutalEscolhas,
    usadoTurno: golpeBrutalUsadoTurno,
    onUsar: onUsarGolpeBrutal,
  },
  cortar: {
    disponivel: cortarDisponivel,
    ataque: cortarAtaque,
    onConfirmarReduziuAZero: onConfirmarCortarReduzirAZero,
    onUsar: onUsarCortar,
  },
  golpeDeEscudo: {
    disponivel: golpeDeEscudoDisponivel,
    cd: cdGolpeDeEscudo,
    explicacaoCd: explicacaoCdGolpeDeEscudo,
    usadoTurno: golpeDeEscudoUsadoTurno,
    onUsar: onUsarGolpeDeEscudo,
  },
  ramosDaArvore: {
    disponivel: ramosDaArvoreDisponivel,
    cd: cdRamosDaArvore,
    explicacaoCd: explicacaoCdRamosDaArvore,
  },
  raizesDevastadoras: {
    disponivel: raizesDevastadorasDisponivel,
    cd: cdRaizesDevastadoras,
    explicacaoCd: explicacaoCdRaizesDevastadoras,
  },
  percorrerArvore: {
    disponivel: percorrerArvoreDisponivel,
    estendidaDisponivel: percorrerArvoreEstendidaDisponivel,
    onUsarEstendida: onUsarPercorrerArvoreEstendida,
  },
  golpeCondicional: {
    esmagadorDisponivel,
    talhadorDisponivel,
    onAtivarEsmagador,
    onAtivarTalhador,
  },
  maosCurativas: {
    disponivel: maosCurativasDisponivel,
    gasto: maosCurativasGasto,
    dados: dadosMaosCurativas,
    onUsar: onUsarMaosCurativas,
  },
  sussurradorMental: {
    disponivel: temSussurradorMentalAtivo,
    gasto: sussurradorMentalGasto,
    onUsar: onUsarSussurradorMental,
  },
  temRepudiarInimigos,
  temGolpesRadiantes,
  apiceElemental,
  ladino,
  sintoniaElemental,
  defesaSuperior,
  defesaPsionica,
  menteAgucada,
  transeDestrutivo,
  retaliacaoPsiquica,
  campoDeRebatimento,
  onGanharPvTempCampoDeRebatimento,
  esmagamentoAprimorado,
  telecineseIntensificada,
  restauracaoPsionica,
  armaSagrada,
  resplendorSagrado,
  revelacaoCelestial: {
    disponivel: revelacaoCelestialDisponivel,
    gasto: revelacaoCelestialGasto,
    formaAtiva: revelacaoCelestialFormaAtiva,
    opcoes: opcoesRevelacaoCelestial,
    danoBonus: danoBonusRevelacaoCelestial,
    cdManto: cdMantoNecrotico,
    onUsar: onUsarRevelacaoCelestial,
  },
  acoesGenericasBonus,
  falarComAnimaisGnomo: {
    disponivel: falarComAnimaisGnomoDisponivel,
    maximo: usosFalarComAnimaisGnomoMaximo,
    restantes: usosFalarComAnimaisGnomoRestantes,
    onUsar: onUsarFalarComAnimaisGnomo,
  },
  conjura,
  truquesAcao,
  truquesBonus,
  magiasPreparadasAcao,
  magiasPreparadasBonus,
  magiasPreparadasReacao,
  maestriaDeMagiasAtuais,
  assinaturaMagicaAtuais,
  assinaturaMagicaGastas,
  magiasFixasClasseAtuais,
  magiasFixasClasseGastas,
  onUsarMagiaGratisDeClasse,
  modAcertoConjuracao,
  resumosPorClasse,
  explicacaoAcertoConjuracao,
  explicacaoCdConjuracao,
  truqueVinculadoAgonizante,
  modCarisma,
  truquePotenteAtivo,
  evocacaoPotencializadaAtiva,
  sobrecargaAtiva,
  sobrecargaUsosDesdeDescanso,
  onUsarSobrecarga,
  numAtaques,
  indomavel: { maximo: indomavelMaximo, restantes: indomavelRestantes, onUsar: onUsarIndomavel },
  pontosDeSorte: { maximo: pontosDeSorteMaximo, restantes: pontosDeSorteRestantes, onUsar: onUsarPontoDeSorte },
  danoDesarmadoRerollDisponivel,
  perfuradorDisponivel,
  surto: { maximo: surtoMaximo, restantes: surtoRestantes, usadoTurno: surtoUsadoTurno, onUsar: onUsarSurto },
  mestreTatico,
  ataquesEstudados,
  ajusteTatico,
  ataqueAtual,
  ataqueOportunidade,
  ataqueBonus,
  ataqueTorrente,
  pontosDeFoco: { maximo: pontosDeFocoMaximo, restantes: pontosDeFocoRestantes, onUsar: onUsarPontoDeFoco },
  metabolismoIncomumDisponivel,
  ladosArtesMarciaisMonge,
  nivelMonge,
  desModMonge,
  deslocamento,
  explicacaoDeslocamento,
  onRecuperarPontosDeFoco,
  nivelPsionico,
  dadosEnergiaRestantes,
  onRecuperarDadosEnergiaPsionica,
  onGanharPvTemporario,
  golpeAtordoante,
  onConfirmarMetabolismoIncomum,
  inspiracao: {
    maximo: usosInspiracaoMaximo,
    restantes: usosInspiracaoRestantes,
    tamanhoDado: tamanhoDadoInspiracao,
    fonteDeInspiracao,
    onUsar: onUsarInspiracao,
    onRecuperarComEspaco: onRecuperarInspiracaoComEspaco,
    onDevolverUso: onDevolverUsoInspiracao,
  },
  contraEncantamentoDisponivel,
  palavrasDeInterrupcaoDisponivel,
  periciaInigualavelDisponivel,
  iniciativaMod,
  explicacaoIniciativa,
  onRolarIniciativa,
  colheitaMacabra: { disponivel: colheitaMacabraDisponivel, onDisponivel: onColheitaMacabraDisponivel },
  disciplinaPosConjuracao: {
    conhecidas: disciplinasPsionicasConhecidas,
    bloqueadaNoTurno: disciplinaPsionicaBloqueadaNoTurno,
    onDisponivel: onDisciplinaPosConjuracaoDisponivel,
  },
  colheitaDosMortos: {
    disponivel: colheitaDosMortosDisponivel,
    personagemEnsanguentado,
    opcoes: opcoesColheitaDosMortos,
    onEscolher: onColheitaDosMortos,
  },
  mestreDaMorte: {
    disponivel: mestreDaMorteDisponivel,
    pets: petsMortoVivo,
    pvTemp: pvTempMestreDaMorte,
    onUsar: onUsarMestreDaMorte,
    explosaoLiberada: mestreDaMorteExplosaoLiberada,
  },
  modIntAtual,
  preferenciasPillsMagia,
}: CombatTabProps) {
  const [esquivaSobrenaturalAberta, setEsquivaSobrenaturalAberta] = useState(false);
  const [pvManualAberto, setPvManualAberto] = useState(false);
  const [maosConsagradasAberto, setMaosConsagradasAberto] = useState(false);
  // Popup de escolha das 3 técnicas do Monge (ver TecnicaMongeModal.tsx
  // — pedido do Osmar, 2026-10: popup central, não sub-tela do painel).
  const [tecnicaMongeAberta, setTecnicaMongeAberta] = useState<TipoTecnicaMonge | null>(null);
  /** Popup de resultado informativo sem rolagem (ex.: Queda Lenta) —
   * `AvisoModal.tsx`, pedido do Osmar (2026-10). */
  const [redirecionamentoDefletir, setRedirecionamentoDefletir] = useState<{ dano: number } | null>(null);
  const [retaliacaoPsiquicaPendente, setRetaliacaoPsiquicaPendente] = useState<{ dadoRolado: number; modInt: number } | null>(
    null,
  );
  const [campoDeRebatimentoPendente, setCampoDeRebatimentoPendente] = useState<{ dadoRolado: number; modInt: number } | null>(
    null,
  );
  const [avisoReacao, setAvisoReacao] = useState<{ titulo: string; texto: string } | null>(null);
  const [painelAberto, setPainelAberto] = useState<RecursoTurno | null>(null);
  const [detalhesAtivo, setDetalhesAtivo] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  /** Golpe Brutal (Bárbaro nível 9+) — `true` depois de confirmar o
   * popup de dano (botão "🔨 Golpe Brutal", `confirmarFechamento`),
   * abre o modal de escolha de efeito (`EscolherEfeitoModal`). Só
   * textual (o app não rastreia alvo/status de inimigo) — escolher só
   * atualiza o feedback com o lembrete da regra. */
  const [golpeBrutalEfeitoPendente, setGolpeBrutalEfeitoPendente] = useState(false);
  // `danoRolado: null` = magia sem fórmula de dano própria (não tem o
  // que rolar); `number` = já rolou sozinho ao abrir (ver
  // `abrirSalvaguarda` — Fluxo Acerto/Erro estendido pra Salvaguarda do
  // Alvo, 2026-09, ver DECISOES-COMBATE.md).
  const [telaSalvaguarda, setTelaSalvaguarda] = useState<{
    magia: Magia;
    circuloUsado: number;
    danoRolado: number | null;
    upcastNaoAutomatico: boolean;
    /** Resultado de uma Disciplina Psiônica que exige salvaguarda
     * (Insinuação do Id/Pensamentos Destrutivos, E4c) — texto pronto
     * pra virar linha extra no popup (ver `aviso` no render), já
     * resolvido ANTES de abrir essa tela (mesmo motivo do Colheita
     * Macabra: não deixar 2 popups abrindo ao mesmo tempo e um
     * "sumindo" atrás do outro). `null` = não usou a Disciplina (ou
     * não se aplica). */
    avisoDisciplina: string | null;
    /** Classe (ou talento, ver `Talento.usaAtributoProprioAsi`) DONA
     * da magia — usada pra achar a CD certa em `resumosPorClasse`
     * (`cdConjuracaoPorClasse`), em vez de sempre cair na classe ATIVA
     * (bug corrigido, ver `sdd/sdd-atributo-talento.md`). `null` =
     * sem dono ambíguo possível de marcar (mesmo significado de
     * `MagiaComClasseOpcional.classe`). */
    classeDonaDaMagia: string | null;
  } | null>(null);
  // Sobrecarga (Mago/Evocador) — mesmo padrão de `MagiasTab.tsx`:
  // escolha "rolar normal vs. dano máximo", pausando a rolagem
  // automática só quando `sobrecargaElegivel` é `true`.
  const [escolhaSobrecarga, setEscolhaSobrecarga] = useState<{
    nomeMagia: string;
    danoMaximo: number;
    aoRolarNormal: () => void;
    aoUsarSobrecarga: () => void;
  } | null>(null);
  // Esmagamento Telecinético Aprimorado (Psiônico/Psicinético, E6c-e) — mesmo padrão de tela
  // flutuante de `escolhaSobrecarga` acima.
  const [escolhaEsmagamentoAprimorado, setEscolhaEsmagamentoAprimorado] = useState<{
    aoRolarNormal: () => void;
    aoUsarAprimorado: () => void;
  } | null>(null);
  // Convocar Montaria (Paladino) — mesmo padrão de tela flutuante de
  // `escolhaSobrecarga` acima. `null` = fechado.
  const [escolhaMontaria, setEscolhaMontaria] = useState<{ circuloUsado: number } | null>(null);
  // Telecinese Intensificada (Psiônico/Psicinético, E6c-g) — mesmo padrão de tela flutuante de
  // `escolhaSobrecarga` acima.
  const [escolhaTelecineseIntensificada, setEscolhaTelecineseIntensificada] = useState<{
    aoConjurarNormal: () => void;
    aoConjurarSemConcentracao: () => void;
  } | null>(null);
  // Ponte genérica de "abrir popup de escolha de efeito a partir de dentro de um SidePanel" —
  // AcaoPanelContent/BonusPanelContent/ReacaoPanelContent/useUsarMagiaPainel chamam
  // `onAbrirEscolhaDeEfeito(pedido)` em vez de guardar o próprio estado/`EscolherEfeitoModal`
  // (que ficaria preso dentro do `transform` do SidePanel — ver doc-comment de
  // `EscolherEfeitoModal.tsx`). Mesmo espírito de `escolhaSobrecarga` acima, só que reaproveitável
  // por QUALQUER característica nova que precise só de "Normal vs. Opção X", sem um state próprio
  // pra cada uma (pedido do Osmar, 2026-10).
  const [escolhaEfeitoGenerica, setEscolhaEfeitoGenerica] = useState<PedidoEscolhaDeEfeito | null>(null);
  const [ataquesFeitos, setAtaquesFeitos] = useState(0);
  // Torrente de Golpes (Monge) — mesmo padrão de `numAtaques`/`ataquesFeitos`
  // do Ataque Extra, só que escopado à Ação Bônus: 0 = técnica ainda não
  // ativada nesse turno. Ver `sdd/sdd-monge.md` seção 5.
  const [numAtaquesTorrente, setNumAtaquesTorrente] = useState(0);
  const [ataquesTorrenteFeitos, setAtaquesTorrenteFeitos] = useState(0);
  const [piscando, setPiscando] = useState(false);
  const [iniciativaValor, setIniciativaValor] = useState<number | null>(null);
  // Metabolismo Incomum (Monge) — pergunta Sim/Não disparada pela
  // rolagem de Iniciativa (ver `alternarIniciativa`), não um recurso
  // permanente na tela — por isso fica como estado local transitório,
  // igual `periciaInigualavelPendente`.
  const [metabolismoIncomumPendente, setMetabolismoIncomumPendente] = useState(false);
  const [periciaInigualavelPendente, setPericiaInigualavelPendente] = useState(false);
  // `null` = popup fechado; `number` = aberto com esse total já rolado
  // (mesmo padrão de `telaSalvaguarda.danoRolado`).
  const [lancarNoInfernoDano, setLancarNoInfernoDano] = useState<number | null>(null);
  const [ataqueDeSoproDano, setAtaqueDeSoproDano] = useState<number | null>(null);
  const [golpeDeEscudoAberto, setGolpeDeEscudoAberto] = useState(false);
  // Impulso Telecinético (Psiônico, UA): `distancia` em metros. `origem` 'energia' = rolou um
  // Dado de Energia Psiônica (só é gasto se o alvo falhar); 'd4' = Técnicas Telecinéticas
  // (nunca gasta recurso); 'nenhum' = sem dado nenhum (1,5m fixo). `valorDado` = o resultado
  // bruto do dado usado (energia ou d4), pro Projétil Telecinético de Técnicas Telecinéticas
  // usar o mesmo valor sem rolar de novo — `null` quando `origem` é 'nenhum'.
  const [impulsoEscolhaAberta, setImpulsoEscolhaAberta] = useState(false);
  const [impulsoAberto, setImpulsoAberto] = useState<{
    origem: 'nenhum' | 'energia' | 'd4';
    distancia: number;
    valorDado: number | null;
  } | null>(null);
  const [impulsoEfeitoExtraAberto, setImpulsoEfeitoExtraAberto] = useState(false);
  // `aoFechar` = o que continua depois do Ok (ex.: próximo ataque da Torrente).
  // Marca que não fica velha: o 2º ataque da Torrente é disparado de dentro
  // do callback do 1º (closure antiga, `golpeAtordoante.usadoTurno` ainda
  // `false`) — sem isso o botão reaparecia no 2º acerto do mesmo turno.
  const golpeAtordoanteUsadoRef = useRef(golpeAtordoante.usadoTurno);
  useEffect(() => {
    golpeAtordoanteUsadoRef.current = golpeAtordoante.usadoTurno;
  }, [golpeAtordoante.usadoTurno]);
  // Ataques Elementais (Sintonia Elemental): `elementoPendente` = escolhendo o elemento;
  // `empurraoElemental` = popup de salvaguarda de Força do alvo. `aoFechar` = o que
  // continua depois (ex.: próximo ataque da Torrente de Golpes).
  // Explosão Elemental (nível 6): `explosaoEscolhendo` = escolhendo o elemento; `explosaoResultado` =
  // popup de salvaguarda de Destreza com o dano já rolado.
  // Ataque Desarmado — Empurrar/Imobilizar (Glossário): popup de salvaguarda do alvo.
  const [empurrarImobilizar, setEmpurrarImobilizar] = useState<{
    tipo: 'empurrar' | 'imobilizar';
    cd: number;
    explicacao: ExplicacaoCalculo;
    /** O que continua depois do Ok (ex.: próximo ataque da Torrente de Golpes). */
    aoFechar?: () => void;
  } | null>(null);
  // Torrente de Golpes/Ataque Adicional: 1ª pergunta (só atacar x empurrar/imobilizar) e, no modo
  // "escolher", a pergunta de CADA ataque. O modo vive num ref porque a sequência encadeia os ataques
  // dentro de callbacks (closure velha — mesma lição do Golpe Atordoante).
  const [modoTorrentePendente, setModoTorrentePendente] = useState<{ comFoco: boolean } | null>(null);
  const [opcaoAtaqueTorrente, setOpcaoAtaqueTorrente] = useState<{ numero: number; total: number } | null>(null);
  const modoTorrenteRef = useRef<'dano' | 'escolher'>('dano');
  const [passoDestrutivoEscolhendo, setPassoDestrutivoEscolhendo] = useState(false);
  const [explosaoEscolhendo, setExplosaoEscolhendo] = useState(false);
  const [explosaoResultado, setExplosaoResultado] = useState<{ elemento: string; dano: number } | null>(null);
  const [elementoPendente, setElementoPendente] = useState<{ aoFechar?: () => void } | null>(null);
  const [empurraoElemental, setEmpurraoElemental] = useState<{ elemento: string; aoFechar?: () => void } | null>(null);
  const [golpeAstutoAberto, setGolpeAstutoAberto] = useState<{ efeito: EfeitoGolpeAstuto; aoFechar: () => void } | null>(null);
  const [golpeAtordoanteAberto, setGolpeAtordoanteAberto] = useState<{ aoFechar?: () => void } | null>(null);
  const [ramosDaArvoreAberto, setRamosDaArvoreAberto] = useState(false);
  const [repudiarInimigosAberto, setRepudiarInimigosAberto] = useState(false);
  // Esmagador/Talhador — qual popup de "Ativar efeito" está aberto
  // agora (`null` = nenhum), disparado pelo botão do talento no popup
  // de dano (mesmo padrão de `golpeBrutalEfeitoPendente`).
  const [golpeCondicionalPendente, setGolpeCondicionalPendente] = useState<'esmagador' | 'talhador' | null>(null);
  // Raízes Devastadoras — igual Esmagador/Talhador, mas em vez de
  // "Ativar/Não usar" é uma ESCOLHA (Derrubar/Empurrar), disparada pelo
  // mesmo botão no popup de dano. Empurrar fecha direto (sem
  // salvaguarda, é automático); Derrubar abre a 2ª tela com a CD.
  const [raizesDevastadorasEscolhaAberta, setRaizesDevastadorasEscolhaAberta] = useState(false);
  const [raizesDevastadorasSalvaguardaAberta, setRaizesDevastadorasSalvaguardaAberta] = useState(false);
  const cdConjuracaoClasseAtual = modAcertoConjuracao !== null ? cdConjuracao(modAcertoConjuracao) : null;
  const temEspacoDePactoDisponivel = espacos.some((e) => (espacosGastosPorCirculo[e.circulo] ?? 0) < e.maximo);
  const { rolarD20, rolarDados } = useRoll();

  function alternarIniciativa() {
    if (iniciativaValor !== null) {
      setIniciativaValor(null);
      return;
    }
    if (iniciativaMod === null) return;
    rolarD20({
      label: 'Iniciativa',
      formula: `1d20 + ${iniciativaMod}`,
      mod: iniciativaMod,
      explicacaoMod: explicacaoIniciativa,
      vantagem: resolverVantagem(temInstintosPrimitivos, desvantagemForcaDestreza),
      onResultado: (total) => setIniciativaValor(total),
    });
    onRolarIniciativa?.();
    // Foco Perfeito e Reservas Psiônicas são automáticos e podem disparar
    // JUNTOS (personagem com Monge 15+ E Psiônico 18+ — ex.: Char
    // Multiclasse) — combina as 2 mensagens em vez de uma sobrescrever a
    // outra em `feedback` (string única).
    const mensagens = [aplicarFocoPerfeito(), aplicarReservasPsionicas()].filter((m): m is string => m !== null);
    if (mensagens.length > 0) setFeedback(mensagens.join(' '));
    if (metabolismoIncomumDisponivel) setMetabolismoIncomumPendente(true);
  }

  /** Foco Perfeito (Monge nível 15) — automático em TODA Iniciativa. A regra
   * diz "sem usar Metabolismo Incomum", mas o Metabolismo restaura todos os
   * Pontos de Foco, então aplicar o Foco Perfeito antes e depois deixar o
   * jogador usar o Metabolismo por cima dá o mesmo resultado final. */
  function aplicarFocoPerfeito(): string | null {
    const qtd = pontosDeFocoRecuperadosFocoPerfeito(nivelMonge, pontosDeFocoRestantes);
    if (qtd <= 0) return null;
    onRecuperarPontosDeFoco(qtd);
    return `🎯 Foco Perfeito — recuperou ${qtd} Ponto${qtd === 1 ? '' : 's'} de Foco (você volta a ter 4).`;
  }

  /** Reservas Psiônicas (Psiônico nível 18, E5b) — automático em TODA
   * Iniciativa, mesmo molde de Foco Perfeito (sem escolha do jogador). */
  function aplicarReservasPsionicas(): string | null {
    const qtd = dadosRecuperadosReservasPsionicas(nivelPsionico, dadosEnergiaRestantes);
    if (qtd <= 0) return null;
    onRecuperarDadosEnergiaPsionica(qtd);
    return `🧠 Reservas Psiônicas — recuperou ${qtd} Dado${qtd === 1 ? '' : 's'} de Energia Psiônica (você volta a ter 4).`;
  }

  /** "Fim do Turno" = uma piscada de olho (pedido do Osmar) — 2 planos
   * pretos fecham por 250ms (metade da animação de 500ms), o reset de
   * verdade acontece bem no meio (tela coberta, ninguém vê o "salto"),
   * e os planos abrem de novo pelos mesmos 250ms restantes. Cada
   * turno de mesa dura no máximo 6s — a ideia é que resetar pareça
   * rápido/instantâneo assim como um piscar. */
  function fimDoTurno() {
    setPiscando(true);
    setTimeout(() => {
      onFimDoTurno();
      setFeedback(null);
      setAtaquesFeitos(0);
      setNumAtaquesTorrente(0);
      setAtaquesTorrenteFeitos(0);
      setGolpeBrutalEfeitoPendente(false);
    }, DURACAO_PISCADA_MS / 2);
    setTimeout(() => setPiscando(false), DURACAO_PISCADA_MS);
  }

  /** `onMarcarUsado` já marca a categoria como "usada" no 1º ataque de
   * uma sequência de vários (Ataque Extra na Ação, Torrente de Golpes
   * na Ação Bônus) — "usada" não quer dizer "não sobra mais nada
   * dentro dela", só "já comprometeu a categoria neste turno". Por
   * isso o card continua reabrindo enquanto sobrar ataque pendente
   * dessas sequências (achado reaproveitando o mesmo padrão pro
   * Torrente de Golpes do Monge, ver sdd/sdd-monge.md seção 5 —
   * corrige de quebra o mesmo gap que já existia pro 2º+ ataque do
   * Ataque Extra). */
  function abrirPainel(categoria: RecursoTurno) {
    // `onMarcarUsado` já marca a categoria "usada" no 1º ataque de uma
    // sequência de vários (Ataque Extra) — "usada" não quer dizer "não
    // sobra mais nada dentro dela". A Torrente de Golpes NÃO precisa
    // dessa exceção (diferente de versões anteriores desta função):
    // o botão de atacar dela mora fora do painel de Ação Bônus agora
    // (card fixo no corpo do Combate, ver `ataquesTorrenteFeitos`
    // abaixo) — pedido do Osmar, 2026-10.
    const temAtaqueExtraPendente = categoria === 'acao' && ataquesFeitos > 0 && ataquesFeitos < numAtaques;
    if (turnState[categoria] === 'usada' && !temAtaqueExtraPendente) return;
    setFeedback(null);
    setGolpeBrutalEfeitoPendente(false);
    setPainelAberto(categoria);
  }

  function fecharPainel() {
    setPainelAberto(null);
  }

  function escolherNoPainel(categoria: RecursoTurno, nome: string, desc: string) {
    onMarcarUsado(categoria);
    setPainelAberto(null);
    setFeedback(`${nome} — ${desc}`);
  }

  /** Mesmo efeito de `escolherNoPainel('reacao', ...)` (marca usada +
   * fecha painel), mas abre `AvisoModal.tsx` em vez de só deixar como
   * `feedback` no corpo da aba — pra resultado informativo sem
   * rolagem que é fácil de não notar ali embaixo (Queda Lenta, pedido
   * do Osmar 2026-10). */
  /** Defletir Ataques (Monge nível 3, ver sdd/sdd-monge.md seção 7) —
   * Reação: rola a REDUÇÃO (1d10+DES+nível de Monge); o jogador desconta
   * do dano pelos botões de PV. Se zerar o dano, o popup do dado oferece
   * redirecionar (1 Foco): rola 2 dados de Artes Marciais+DES e abre o
   * popup de salvaguarda do alvo. */
  function usarDefletirAtaques() {
    onMarcarUsado('reacao');
    setPainelAberto(null);
    const reducao = formulaReducaoDefletirAtaques(desModMonge, nivelMonge);
    rolarDados({
      label: 'Defletir Ataques — redução',
      formula: reducao.formula,
      quantidade: 1,
      lados: 10,
      mod: reducao.mod,
      confirmarFechamento:
        pontosDeFocoRestantes >= 1
          ? [{ rotulo: 'OK' }, { rotulo: '🛡 Zerou o dano — redirecionar (1 Foco)', aoTocar: redirecionarDefletir }]
          : { },
    });
  }

  function redirecionarDefletir() {
    if (!onUsarPontoDeFoco()) return;
    const d = formulaRedirecionarDefletir(ladosArtesMarciaisMonge, desModMonge);
    let totalRolado = 0;
    rolarDados({
      label: 'Defletir — dano redirecionado',
      formula: d.formula,
      quantidade: 2,
      lados: ladosArtesMarciaisMonge,
      mod: d.mod,
      onResultado: (total) => {
        totalRolado = total;
      },
      confirmarFechamento: { aoTocar: () => setRedirecionamentoDefletir({ dano: totalRolado }) },
    });
  }

  /** Retaliação Psíquica (Psiônico, UA, E4d-c) — mesmo padrão de Defletir
   * Ataques: Reação, rola 1 Dado de Energia Psiônica, calcula a redução
   * (`reducaoRetaliacaoPsiquica`) e abre o popup de Salvaguarda do Alvo já
   * com os 2 valores prontos (redução sempre vale; dano Psíquico extra só
   * se o atacante falhar) — o app não tem ficha de monstro pra aplicar
   * nenhum dos dois sozinho. */
  function usarRetaliacaoPsiquica() {
    if (!retaliacaoPsiquica.onGastarDado()) return;
    onMarcarUsado('reacao');
    setPainelAberto(null);
    let totalRolado = 0;
    rolarDadoDeEnergiaPsionica(rolarDados, {
      label: 'Retaliação Psíquica — Dado de Energia Psiônica',
      formula: `1d${retaliacaoPsiquica.dadosLados}`,
      quantidade: 1,
      lados: retaliacaoPsiquica.dadosLados,
      mod: 0,
      onResultado: (total) => {
        totalRolado = total;
      },
      onSurtoPsionicoAplicado: (novoTotal) => {
        totalRolado = novoTotal;
      },
      onForcaVitalAplicada: (novoTotal) => {
        totalRolado = novoTotal;
      },
      confirmarFechamento: {
        aoTocar: () => setRetaliacaoPsiquicaPendente({ dadoRolado: totalRolado, modInt: modIntAtual }),
      },
    });
  }

  /** Campo de Rebatimento (Psiônico, subclasse Psicinético, E6c-d) — mesmo padrão de Retaliação
   * Psíquica acima: Reação, gasta 1 Dado de Energia Psiônica, rola e abre a Salvaguarda de Destreza
   * com os 2 valores (falha/sucesso) já calculados. PV Temporário é aplicado automaticamente nos 2
   * desfechos (`onGanharPvTempCampoDeRebatimento`) — o app já rastreia o próprio personagem. */
  function usarCampoDeRebatimento() {
    if (!campoDeRebatimento.onGastarDado()) return;
    onMarcarUsado('reacao');
    setPainelAberto(null);
    let totalRolado = 0;
    rolarDadoDeEnergiaPsionica(rolarDados, {
      label: 'Campo de Rebatimento — Dado de Energia Psiônica',
      formula: `1d${campoDeRebatimento.dadosLados}`,
      quantidade: 1,
      lados: campoDeRebatimento.dadosLados,
      mod: 0,
      onResultado: (total) => {
        totalRolado = total;
      },
      onSurtoPsionicoAplicado: (novoTotal) => {
        totalRolado = novoTotal;
      },
      onForcaVitalAplicada: (novoTotal) => {
        totalRolado = novoTotal;
      },
      confirmarFechamento: {
        aoTocar: () => setCampoDeRebatimentoPendente({ dadoRolado: totalRolado, modInt: modIntAtual }),
      },
    });
  }

  function abrirAvisoReacao(titulo: string, texto: string) {
    onMarcarUsado('reacao');
    setPainelAberto(null);
    setAvisoReacao({ titulo, texto });
  }

  // Fluxo Acerto/Erro estendido pra Salvaguarda do Alvo (2026-09, ver
  // DECISOES-COMBATE.md "Salvaguarda do Alvo — popup único"): quando a
  // magia tem fórmula de dano própria, já rola sozinho ao abrir (sem
  // botão manual de "Rolar Dano") — o popup final só abre depois que o
  // dado resolve, com Falha/Sucesso já calculados.
  function abrirSalvaguarda(
    magia: Magia,
    circuloUsado: number,
    avisoDisciplina: string | null = null,
    classeDonaDaMagia: string | null = null,
  ) {
    const danoBase = calcularDanoMagia(magia, circuloUsado, nivel);
    if (!danoBase) {
      setTelaSalvaguarda({ magia, circuloUsado, danoRolado: null, upcastNaoAutomatico: false, avisoDisciplina, classeDonaDaMagia });
      return;
    }
    const dano = aplicarEvocacaoPotencializadaAoDano(danoBase, magia, evocacaoPotencializadaAtiva, modIntAtual);
    const rolarNormal = () => {
      let totalRolado = 0;
      rolarDados({
        label: `Dano — ✨ ${magia.nome}`,
        formula: `${dano.quantidade}d${dano.lados}${dano.mod ? ` + ${dano.mod}` : ''}`,
        quantidade: dano.quantidade,
        lados: dano.lados,
        mod: dano.mod,
        explicacaoMod: dano.explicacao,
        onResultado: (total) => {
          totalRolado = total;
        },
        confirmarFechamento: {
          aoTocar: () =>
            setTelaSalvaguarda({
              magia,
              circuloUsado,
              danoRolado: totalRolado,
              upcastNaoAutomatico: dano.upcastNaoAutomatico,
              avisoDisciplina,
              classeDonaDaMagia,
            }),
        },
        // `onTrocado` atualiza `totalRolado` (não só o `onResultado` original)
        // — sem isso, uma troca feita DEPOIS do resultado inicial nunca
        // chegaria no `danoRolado` passado pra tela de Sucesso/Falha.
        // Aba Combate — TEM conceito de turno.
        ofertaTrocaDeDado: ofertaMenteAgucada(dano.tipo, menteAgucada.ativa, menteAgucada.anotado, menteAgucada.usadaNoTurno, true, (novoTotal) => {
          totalRolado = novoTotal;
          menteAgucada.onTrocado();
        }),
        // Transe Destrutivo (Psicinético nível 6, E6c-f): rolar e somar é
        // oferecido pelo motor direto (`TranseDestrutivoProvider`) — só precisa
        // confirmar aqui que é dano de magia com Espaço de Magia de verdade
        // (truque = `circuloUsado === 0`, já excluído).
        transeDestrutivoElegivel: transeDestrutivo.ativa && circuloUsado > 0,
        onTranseDestrutivoAplicado: (novoTotal) => {
          totalRolado = novoTotal;
        },
      });
    };
    // Esmagamento Telecinético Aprimorado (Psiônico/Psicinético, E6c-e): rola o Dado de Energia
    // Psiônica PRIMEIRO (pelo funil, pra Surto/Força Vital se aplicarem só a esse dado, nunca aos
    // dados normais da magia), soma o resultado ao `mod` do dano e acrescenta o aviso de
    // Deslocamento reduzido (vale falhando ou passando — vira o `aviso` do popup de Salvaguarda).
    const rolarComEsmagamentoAprimorado = () => {
      if (!esmagamentoAprimorado.onGastarDado()) return;
      let valorDado = 0;
      rolarDadoDeEnergiaPsionica(rolarDados, {
        label: '💥 Esmagamento Telecinético Aprimorado — Dado de Energia Psiônica',
        formula: `1d${esmagamentoAprimorado.dadosLados}`,
        quantidade: 1,
        lados: esmagamentoAprimorado.dadosLados,
        mod: 0,
        onResultado: (total) => {
          valorDado = total;
        },
        onSurtoPsionicoAplicado: (novoTotal) => {
          valorDado = novoTotal;
        },
        onForcaVitalAplicada: (novoTotal) => {
          valorDado = novoTotal;
        },
        confirmarFechamento: {
          aoTocar: () => {
            const avisoCombinado = [avisoDisciplina, AVISO_ESMAGAMENTO_APRIMORADO].filter(Boolean).join('\n\n');
            let totalRolado = 0;
            rolarDados({
              label: `Dano — ✨ ${magia.nome}`,
              formula: `${dano.quantidade}d${dano.lados} + ${dano.mod + valorDado}`,
              quantidade: dano.quantidade,
              lados: dano.lados,
              mod: dano.mod + valorDado,
              explicacaoMod: dano.explicacao,
              onResultado: (total) => {
                totalRolado = total;
              },
              confirmarFechamento: {
                aoTocar: () =>
                  setTelaSalvaguarda({
                    magia,
                    circuloUsado,
                    danoRolado: totalRolado,
                    upcastNaoAutomatico: dano.upcastNaoAutomatico,
                    avisoDisciplina: avisoCombinado,
                    classeDonaDaMagia,
                  }),
              },
              ofertaTrocaDeDado: ofertaMenteAgucada(dano.tipo, menteAgucada.ativa, menteAgucada.anotado, menteAgucada.usadaNoTurno, true, (novoTotal) => {
                totalRolado = novoTotal;
                menteAgucada.onTrocado();
              }),
              transeDestrutivoElegivel: transeDestrutivo.ativa && circuloUsado > 0,
              onTranseDestrutivoAplicado: (novoTotal) => {
                totalRolado = novoTotal;
              },
            });
          },
        },
      });
    };
    if (esmagamentoAprimoradoElegivel(magia, esmagamentoAprimorado.disponivel, esmagamentoAprimorado.dadosRestantes)) {
      setEscolhaEsmagamentoAprimorado({
        aoRolarNormal: () => {
          setEscolhaEsmagamentoAprimorado(null);
          rolarNormal();
        },
        aoUsarAprimorado: () => {
          setEscolhaEsmagamentoAprimorado(null);
          rolarComEsmagamentoAprimorado();
        },
      });
      return;
    }
    if (sobrecargaElegivel(magia, circuloUsado, sobrecargaAtiva)) {
      setEscolhaSobrecarga({
        nomeMagia: magia.nome,
        danoMaximo: danoMaximoSobrecarga(dano.quantidade, dano.lados, dano.mod, false),
        aoRolarNormal: () => {
          setEscolhaSobrecarga(null);
          rolarNormal();
        },
        aoUsarSobrecarga: () => {
          setEscolhaSobrecarga(null);
          const max = danoMaximoSobrecarga(dano.quantidade, dano.lados, dano.mod, false);
          const necrotico = danoNecroticoSobrecarga(sobrecargaUsosDesdeDescanso, circuloUsado);
          onUsarSobrecarga();
          setTelaSalvaguarda({ magia, circuloUsado, danoRolado: max, upcastNaoAutomatico: dano.upcastNaoAutomatico, avisoDisciplina, classeDonaDaMagia });
          if (necrotico) {
            let totalNecrotico = 0;
            rolarDados({
              label: '☠️ Sobrecarga — Dano Necrótico auto-infligido',
              formula: `${necrotico.quantidade}d12`,
              quantidade: necrotico.quantidade,
              lados: necrotico.lados,
              mod: 0,
              onResultado: (total) => {
                totalNecrotico = total;
              },
              confirmarFechamento: { aoTocar: () => onAlterarPv(-totalNecrotico) },
            });
          }
        },
      });
      return;
    }
    rolarNormal();
  }

  // Ver `danoCondicionalDado` em magias.ts — só Badalar Fúnebre hoje
  // (dano diferente se o alvo já estiver ferido, algo que o app não
  // rastreia). Diferente do dano principal (`abrirSalvaguarda`), esse
  // continua manual/à parte — fecha o popup e rola direto, sem juntar
  // no Falha/Sucesso.
  function rolarDanoCondicionalSalvaguarda() {
    if (!telaSalvaguarda) return;
    const dano = calcularDanoCondicionalMagia(telaSalvaguarda.magia, telaSalvaguarda.circuloUsado, nivel);
    const texto = telaSalvaguarda.magia.danoCondicionalTexto;
    setTelaSalvaguarda(null);
    if (!dano) return;
    rolarDados({
      label: `Dano (${texto}) — ✨ ${telaSalvaguarda.magia.nome}`,
      formula: `${dano.quantidade}d${dano.lados}${dano.mod ? ` + ${dano.mod}` : ''}`,
      quantidade: dano.quantidade,
      lados: dano.lados,
      mod: dano.mod,
      explicacaoMod: dano.explicacao,
    });
  }

  function usarConhecimentoDePedras() {
    if (!onUsarConhecimentoDePedras()) return;
    onMarcarUsado('bonus');
  }

  // Conexão Telepática (Psiônico, UA): rola o Dado de Energia (grátis na 1ª vez após o Descanso Longo)
  // e anota o alcance (9 m + 3 × resultado).
  function usarConexaoTelepatica() {
    if (turnState.bonus === 'usada') return; // 1 Ação Bônus por turno — o painel fica aberto só pra mostrar o alcance
    if (!conexaoTelepatica.onIniciar()) return;
    onMarcarUsado('bonus');
    // Só anota o alcance ao FECHAR (não em `onResultado`) — o Surto
    // Psiônico pode subir o resultado depois da rolagem concluir, e
    // anotar cedo demais usaria o valor de ANTES do Surto.
    let totalRolado = 0;
    rolarDadoDeEnergiaPsionica(rolarDados, {
      label: '🧠 Conexão Telepática — alcance +3 m por ponto',
      formula: `1d${conexaoTelepatica.lados}`,
      quantidade: 1,
      lados: conexaoTelepatica.lados,
      mod: 0,
      onResultado: (total) => {
        totalRolado = total;
      },
      onSurtoPsionicoAplicado: (novoTotal) => {
        totalRolado = novoTotal;
      },
      onForcaVitalAplicada: (novoTotal) => {
        totalRolado = novoTotal;
      },
      confirmarFechamento: {
        aoTocar: () => conexaoTelepatica.onResultado(alcanceConexaoTelepatica(totalRolado)),
      },
    });
  }

  // Impulso Telecinético (Psiônico, UA): Ação Bônus. Tocar no card abre o popup com o texto e as saídas (sem dado / com Dado de
  // Energia / com 1d4, só com Técnicas Telecinéticas); a Ação Bônus só é gasta ao escolher uma delas. O Dado de Energia só é
  // gasto se o alvo falhar (popup da salvaguarda) — o 1d4 de Técnicas Telecinéticas nunca gasta nada.
  function abrirImpulsoTelecinetico() {
    if (turnState.bonus === 'usada') return;
    setPainelAberto(null);
    setImpulsoEscolhaAberta(true);
  }

  function escolherImpulsoTelecinetico(origem: 'nenhum' | 'energia' | 'd4') {
    setImpulsoEscolhaAberta(false);
    if (origem === 'energia' && conexaoTelepatica.dadosRestantes <= 0) return;
    onMarcarUsado('bonus');
    if (origem === 'nenhum') {
      setImpulsoAberto({ origem: 'nenhum', distancia: 1.5, valorDado: null });
      return;
    }
    const lados = origem === 'energia' ? conexaoTelepatica.lados : 4;
    let totalRolado = 0;
    const opcoesRolagem = {
      label: '💥 Impulso Telecinético — 5 m por ponto',
      formula: `1d${lados}`,
      quantidade: 1,
      lados,
      mod: 0,
      onResultado: (total: number) => {
        totalRolado = total;
      },
      confirmarFechamento: {
        aoTocar: () => setImpulsoAberto({ origem, distancia: 5 * totalRolado, valorDado: totalRolado }),
      },
    };
    if (origem === 'energia') {
      rolarDadoDeEnergiaPsionica(rolarDados, {
        ...opcoesRolagem,
        onSurtoPsionicoAplicado: (novoTotal: number) => {
          totalRolado = novoTotal;
        },
        onForcaVitalAplicada: (novoTotal: number) => {
          totalRolado = novoTotal;
        },
      });
    } else {
      // 1d4 de Técnicas Telecinéticas: dado comum, NÃO é Dado de Energia Psiônica — Surto
      // Psiônico/Força Vital Incandescente não devem (e não podem, sem o funil) se aplicar aqui.
      rolarDados(opcoesRolagem);
    }
  }

  /** Efeito extra de Técnicas Telecinéticas, oferecido só quando o alvo FALHA na resistência
   * do Impulso Telecinético. "Nenhum" é o comportamento de sempre (só gasta o Dado de Energia
   * se foi essa a origem); os outros 3 são a escolha do texto da característica — Projétil
   * Telecinético reaproveita o `valorDado` já rolado pra Propulsão, nunca rola de novo. */
  function finalizarEfeitoTecnicasTelecineticas(nomes: string[]) {
    if (!impulsoAberto) return;
    const escolhido = nomes[0] as EfeitoTecnicasTelecineticas | undefined;
    if (impulsoAberto.origem === 'energia') conexaoTelepatica.onGastarDado();
    if (escolhido === 'Impulso') {
      setFeedback('💥 Impulso — velocidade do alvo +3m até o início do seu próximo turno.');
    } else if (escolhido === 'Desorientar') {
      setFeedback('💥 Desorientar — o alvo não pode fazer Ataques de Oportunidade até o início do seu próximo turno.');
    } else if (escolhido === 'Projétil Telecinético' && impulsoAberto.valorDado !== null) {
      setFeedback(`💥 Projétil Telecinético — ${danoProjetilTelecinetico(impulsoAberto.valorDado)} de dano de Força agora.`);
    }
    setImpulsoEfeitoExtraAberto(false);
    setImpulsoAberto(null);
  }

  function usarPicoDeAdrenalina() {
    if (!onUsarPicoDeAdrenalina()) return;
    onMarcarUsado('bonus');
  }

  function usarVooDraconico() {
    if (!onUsarVooDraconico()) return;
    onMarcarUsado('bonus');
  }

  /** Ancestralidade Gigante "ao acertar" (Arrepio do Gelo/Queimadura de
   * Fogo/Tombo da Colina) — retrofit 2026-09 (ver `DECISOES-COMBATE.md`):
   * chamado pelo `confirmarFechamento` do popup de dano do ataque
   * principal (`AcaoPanelContent.tsx`), não mais um card avulso solto
   * na tela. Continua morando aqui (não em `AcaoPanelContent.tsx`)
   * porque só o `CombatTab` tem o resto do estado (Salto da Nuvem usa
   * o MESMO contador de usos). */
  function usarAncestralidadeGiganteAoAcertar() {
    if (!onUsarAncestralidadeGigante()) return;
    if (ancestralidadeGiganteEscolhida === 'Arrepio do Gelo (Gigante do Gelo)') {
      rolarDados({ label: 'Arrepio do Gelo — Dano', formula: '1d6', quantidade: 1, lados: 6, mod: 0 });
      setFeedback('🧊 Arrepio do Gelo — soma esse dano Gélido e reduz o Deslocamento do alvo em 3m até o início do seu próximo turno.');
    } else if (ancestralidadeGiganteEscolhida === 'Queimadura de Fogo (Gigante de Fogo)') {
      rolarDados({ label: 'Queimadura de Fogo — Dano', formula: '1d10', quantidade: 1, lados: 10, mod: 0 });
      setFeedback('🔥 Queimadura de Fogo — soma esse dano Ígneo.');
    } else if (ancestralidadeGiganteEscolhida === 'Tombo da Colina (Gigante da Colina)') {
      setFeedback('⛰️ Tombo da Colina — o alvo (Grande ou menor) fica Caído, sem dano extra.');
    }
  }

  function usarSaltoDaNuvem() {
    if (!onUsarAncestralidadeGigante()) return;
    onMarcarUsado('bonus');
    setFeedback('☁️ Salto da Nuvem — teleporte até 9m pra um espaço desocupado à sua vista.');
  }

  function usarFormaGrande() {
    if (!onUsarFormaGrande()) return;
    onMarcarUsado('bonus');
  }

  /** Ativar Fúria gasta a Ação Bônus (marca 'bonus' como usada);
   * encerrar (o mesmo toggle, quando já ativa) é de graça — a regra
   * real não cobra nada pra sair da Fúria voluntariamente. */
  function usarFuria() {
    const ativandoAgora = !furiaAtiva;
    if (!onUsarFuria()) return;
    if (ativandoAgora) onMarcarUsado('bonus');
  }

  /** Arma Sagrada (Paladino) — grátis dentro da ação Atacar (não marca
   * Ação/Bônus/Reação como usada, diferente de Fúria/Sentido Divino). */
  function usarArmaSagrada() {
    if (!armaSagrada.onUsar()) return;
    setPainelAberto(null);
  }

  /** Resplendor Sagrado (Paladino) — ativar gasta a Ação Bônus (marca
   * 'bonus' como usada); encerrar é de graça, mesmo espírito de
   * `usarFuria`. */
  function usarResplendorSagrado() {
    const ativandoAgora = !resplendorSagrado.ativa;
    if (!resplendorSagrado.onUsar()) return;
    if (ativandoAgora) onMarcarUsado('bonus');
    setPainelAberto(null);
  }

  /** Força Revigorante (Trilha da Árvore do Mundo, nível 3+) — sempre
   * pra OUTRA criatura, nunca pro próprio personagem (o app não modela
   * "outra criatura" na cena, só rola e mostra o total pro jogador
   * aplicar na mesa). 1x por turno — reseta no Fim do Turno, mesmo
   * padrão de Golpe de Escudo (troca da versão anterior sem trava,
   * decisão do Osmar 2026-09). */
  function usarForcaRevigorante() {
    if (forcaRevigoranteUsadaTurno) return;
    rolarDados({
      label: '🌳 Força Revigorante (PV Temp. pra outra criatura)',
      formula: `${furiaBonusDano}d6`,
      quantidade: furiaBonusDano,
      lados: 6,
      mod: 0,
    });
    onMarcarForcaRevigoranteUsada();
  }

  /** Percorrer a Árvore (Trilha da Árvore do Mundo, nível 14) — versão
   * BASE (18m): Ação Bônus normal, sem custo de recurso próprio, então
   * só a economia genérica de Ação Bônus do turno trava. Reaproveita
   * `escolherNoPainel` (mesmo padrão de "selecionar e fechar o
   * painel" das ações genéricas — não deixar aberto depois de usar,
   * como qualquer outra escolha do painel). Sem rolagem (o app não
   * modela posição/teleporte, só o texto). */
  function usarPercorrerArvore() {
    escolherNoPainel('bonus', '🌳 Percorrer a Árvore', 'teleporte de até 18m pra um espaço desocupado à sua vista.');
  }

  /** Percorrer a Árvore — Longa Distância (45m + até 6 criaturas
   * voluntárias a até 3m de você): mesma Ação Bônus de cima, então
   * também fecha o painel via `escolherNoPainel`, mas com a restrição
   * adicional de 1x por FÚRIA (`onUsarPercorrerArvoreEstendida`,
   * reseta ao reativar a Fúria). */
  function usarPercorrerArvoreLongaDistancia() {
    if (!onUsarPercorrerArvoreEstendida()) return;
    escolherNoPainel(
      'bonus',
      '🌳 Percorrer a Árvore — Longa Distância',
      'teleporte de até 45m; pode levar até 6 criaturas voluntárias a até 3m de você.',
    );
  }

  function usarRevelacaoCelestial(formaEscolhida: string) {
    if (!onUsarRevelacaoCelestial(formaEscolhida)) return;
    onMarcarUsado('bonus');
  }

  function abrirAtaqueDeSopro() {
    if (!onUsarAtaqueDeSopro()) return;
    let totalRolado = 0;
    rolarDados({
      label: 'Ataque de Sopro — Dano',
      formula: `${numDadosAtaqueDeSopro}d10`,
      quantidade: numDadosAtaqueDeSopro,
      lados: 10,
      mod: 0,
      onResultado: (total) => {
        totalRolado = total;
      },
      confirmarFechamento: { aoTocar: () => setAtaqueDeSoproDano(totalRolado) },
    });
  }

  function usarSentidoDivino() {
    if (!onUsarUsoCanalizar()) return;
    onMarcarUsado('bonus');
    setPainelAberto(null);
    setFeedback(
      '🙏 Sentido Divino — por 10 minutos (ou até ficar Incapacitado) você sabe a localização de Celestiais, Ínferos e Mortos-Vivos a até 18 m e detecta lugares/objetos consagrados ou profanados.',
    );
  }

  function usarRepudiarInimigos() {
    if (!onUsarUsoCanalizar()) return;
    onMarcarUsado('acao');
    setPainelAberto(null);
    setRepudiarInimigosAberto(true);
  }

  /** Mãos Consagradas — 1 toque só, cura PV E remove condição(ões)
   * juntos (regra real, Toque Restaurador nível 14 só adiciona opções
   * de condição ao mesmo gasto, não troca exclusivamente). */
  function confirmarMaosConsagradas(pontosCurar: number, alvo: 'self' | 'outro' | null, condicoes: string[]): boolean {
    if (!onConfirmarMaosConsagradas(pontosCurar, alvo, condicoes)) return false;
    onMarcarUsado('bonus');
    setPainelAberto(null);
    setMaosConsagradasAberto(false);
    const partes: string[] = [];
    if (pontosCurar > 0 && alvo === 'self') partes.push(`curou ${pontosCurar} PV`);
    else if (pontosCurar > 0 && alvo === 'outro') partes.push(`gastou ${pontosCurar} PV pra curar outra criatura (aplique fora do app)`);
    if (condicoes.length > 0) partes.push(`removeu ${condicoes.join(', ')}`);
    setFeedback(`🖐️ Mãos Consagradas — ${partes.join(' e ')}.`);
    return true;
  }

  function usarRecuperarFolego() {
    if (!onUsarUsoFolego()) return;
    rolarDados({
      label: 'Recuperar Fôlego (cura)',
      formula: `1d10 + ${nivelRecuperarFolego}`,
      quantidade: 1,
      lados: 10,
      mod: nivelRecuperarFolego,
      onResultado: (total) => onAlterarPv(total),
    });
    onMarcarUsado('bonus');
    setPainelAberto(null);
    setFeedback('🩹 Recuperar Fôlego — cura aplicada ao seu PV automaticamente.');
  }

  function usarInspiracaoBardo() {
    if (!onUsarInspiracao()) return;
    onMarcarUsado('bonus');
    setPainelAberto(null);
    setFeedback(
      `🎵 Inspiração de Bardo — conceda 1 dado de Inspiração (d${tamanhoDadoInspiracao}) pra uma criatura que veja/ouça você a até 18m. Ela pode somar o dado a 1 D20 que falhar, dentro de 1h.`,
    );
  }

  function recuperarInspiracaoComEspaco() {
    if (!onRecuperarInspiracaoComEspaco()) return;
    setFeedback('🎵 Inspiração de Bardo — 1 uso recuperado gastando 1 Espaço de Magia (sem ação necessária).');
  }

  /** Chamada por TODA jogada de ataque feita no próprio turno (arma ou magia), nunca na Reação: diz se a Mira Firme
   * dá Vantagem nessa jogada e já a gasta. */
  function consumirMiraFirme(): boolean {
    const { daVantagem, depois } = usarMiraFirmeNoAtaque(miraFirmeRef.current);
    if (daVantagem) {
      miraFirmeRef.current = depois;
      ladino.onMudarMiraFirme(depois);
    }
    return daVantagem;
  }

  function usarMiraFirme() {
    miraFirmeRef.current = 'pronta';
    ladino.onMudarMiraFirme('pronta');
    onMarcarUsado('bonus');
    setPainelAberto(null);
    setFeedback(null);
  }

  /** Ação Ardilosa (Ladino nível 2): as 3 ações do Cap. 1 como Ação Bônus. */
  function usarAcaoArdilosa(acao: 'Correr' | 'Desengajar' | 'Esconder') {
    if (acao === 'Correr') {
      escolherNoPainel('bonus', '🏃‍♂️ Correr', `Neste turno você pode andar mais ${deslocamento}, além do normal.`);
      return;
    }
    if (acao === 'Desengajar') {
      escolherNoPainel('bonus', '💨 Desengajar', 'Seu movimento não provoca Ataques de Oportunidade pelo resto do turno.');
      return;
    }
    const furtividade = pericias.find((p) => p.nome === 'Furtividade');
    if (furtividade) {
      const armadura = desvantagemFurtividadeArmadura;
      rolarD20({
        label: 'Furtividade',
        formula: `1d20 ${furtividade.mod >= 0 ? '+' : '-'} ${Math.abs(furtividade.mod)}`,
        mod: furtividade.mod,
        explicacaoMod: armadura
          ? { ...furtividade.explicacao, linhas: [...furtividade.explicacao.linhas, { label: 'Desvantagem', valor: `Armadura (${armadura})` }] }
          : furtividade.explicacao,
        categoria: 'atributoOuSalvaguarda',
        permiteTalentoConfiavel: furtividade.proficiente,
        vantagem: resolverVantagem(false, desvantagemForcaDestreza || armadura !== null),
      });
    }
    escolherNoPainel(
      'bonus',
      '🫥 Esconder',
      'com 15 ou mais você fica escondido, até atacar, fazer barulho ou ser achado. Guarde o total: é o número que o inimigo precisa tirar pra te achar.',
    );
  }

  /** Fluxo Acerto/Erro sempre (retrofit 2026-09, ver
   * `DECISOES-COMBATE.md`) — igual ao ataque principal
   * (`AcaoPanelContent.tsx` `rolarAtaque`), agora também com a lista de
   * efeitos "ao acertar" (`aoAcertarAtaqueSimples`, Entrega C do foco). */
  function usarAtaqueMaoSecundaria() {
    if (!ataqueBonus) return;
    rolarD20({
      label: `Ataque — ${ataqueBonus.nome} (Mão Secundária)`,
      formula: `1d20 + ${ataqueBonus.info.modAcerto}`,
      mod: ataqueBonus.info.modAcerto,
      explicacaoMod: ataqueBonus.info.explicacaoAcerto,
      vantagem: resolverVantagem(consumirMiraFirme(), desvantagemForcaDestreza),
      confirmarAcerto: {
        onAcertou: ({ critico, vantagem }) =>
          aoAcertarAtaqueSimples({ rotulo: 'Mão Secundária', nome: ataqueBonus.nome, info: ataqueBonus.info, critico, vantagem, armaPrincipal: false }),
        onErrou: () => {},
      },
    });
    onMarcarUsado('bonus');
    setPainelAberto(null);
    setFeedback(`🗡 ${ataqueBonus.nome} (Mão Secundária) — ${ataqueBonus.descricao}`);
  }

  /** Ataque de Oportunidade (Reação, no turno de outra criatura). O título não começa com "Ataque —" de propósito:
   * esse começo libera o Cortar no crítico, que é Ação Bônus e só existe no próprio turno. */
  function usarAtaqueDeOportunidade() {
    if (!ataqueOportunidade) return;
    const { nome, info } = ataqueOportunidade;
    const bonusSagrada = armaSagrada.bonus;
    const modAcerto = info.modAcerto + bonusSagrada;
    rolarD20({
      label: `Ataque de Oportunidade — ${nome}`,
      formula: `1d20 + ${modAcerto}`,
      mod: modAcerto,
      explicacaoMod:
        bonusSagrada > 0
          ? {
              linhas: [...info.explicacaoAcerto.linhas, { label: 'Arma Sagrada', valor: fmtMod(bonusSagrada) }],
              total: { label: info.explicacaoAcerto.total.label, valor: fmtMod(modAcerto) },
            }
          : info.explicacaoAcerto,
      vantagem: desvantagemForcaDestreza ? 'desvantagem' : undefined,
      confirmarAcerto: {
        onAcertou: ({ critico, vantagem }) =>
          aoAcertarAtaqueSimples({ rotulo: 'Oportunidade', nome, info, critico, vantagem, armaPrincipal: true, foraDoTurno: true }),
        onErrou: () => {},
      },
    });
    onMarcarUsado('reacao');
    setPainelAberto(null);
    setFeedback(`⚔ Ataque de Oportunidade — ${nome}: rolagem de acerto feita.`);
  }

  /** As 3 técnicas do Monge (Ação Bônus, ver sdd/sdd-monge.md seção 4)
   * — cada uma tem uma versão "de graça" e uma "gastando 1 Ponto de
   * Foco" (`comFoco`). Defesa Paciente/Passo do Vento só geram texto
   * informativo (mesmo tratamento de Desengajar/Correr/Esquivar
   * genéricos — sem motor de "efeito ativo" pra essas 2 ainda). */
  function usarDefesaPaciente(comFoco: boolean) {
    if (comFoco && !onUsarPontoDeFoco()) return;
    onMarcarUsado('bonus');
    if (comFoco && temFocoAprimorado(nivelMonge)) {
      rolarDados({
        label: 'Defesa Paciente — PV Temporários',
        formula: `2d${ladosArtesMarciaisMonge}`,
        quantidade: 2,
        lados: ladosArtesMarciaisMonge,
        mod: 0,
        onResultado: (total) => onGanharPvTemporario(total),
      });
    }
    setFeedback(
      comFoco
        ? `🥋 Defesa Paciente — Desengajar + Esquivar (Ação Bônus). Gastou 1 Ponto de Foco.${temFocoAprimorado(nivelMonge) ? ' PV Temporários já aplicados.' : ''}`
        : '🥋 Defesa Paciente — Desengajar (Ação Bônus), de graça.',
    );
  }

  function usarPassoDoVento(comFoco: boolean) {
    if (comFoco && !onUsarPontoDeFoco()) return;
    onMarcarUsado('bonus');
    const passoDestrutivo = passoDestrutivoSeAplica({
      nivelMonge,
      subclasseMonge: apiceElemental.disponivel ? SUBCLASSE_ELEMENTOS : null,
      sintoniaAtiva: sintoniaElemental.ativa,
    });
    if (passoDestrutivo) apiceElemental.onLigarPassoDestrutivo();
    setFeedback(
      comFoco
        ? `💨 Passo do Vento — Desengajar + Correr (Ação Bônus) + salto dobrado de distância até o fim do turno. Gastou 1 Ponto de Foco.${temFocoAprimorado(nivelMonge) ? ' Pode levar 1 criatura voluntária (Grande ou menor, a até 1,5m) com você até o fim do turno, sem provocar Ataques de Oportunidade.' : ''}`
        : '💨 Passo do Vento — Correr (Ação Bônus), de graça.',
    );
    if (passoDestrutivo) {
      setFeedback(
        (f) =>
          `${f ?? ''} 💥 Passo Destrutivo: Deslocamento +${BONUS_DESLOCAMENTO_PASSO_DESTRUTIVO_M} m até o fim do turno — use o botão no cartão da Sintonia pra rolar o dano de cada criatura que você passar a menos de 1,5 m.`,
      );
    }
  }

  /** Ativa a técnica (escolhe quantos ataques) e já dispara o Ataque 1
   * na hora — pedido do Osmar (2026-10): o jogador que escolheu
   * Torrente vai bater, não tem outra decisão no meio. Os ataques
   * seguintes (se gastou Foco) disparam sozinhos também — é um ataque
   * contínuo (vários socos em sequência), nunca um 2º input pra
   * decidir se ataca de novo — ver `rolarAtaqueTorrente`. */
  function ativarTorrenteDeGolpes(comFoco: boolean) {
    if (comFoco && !onUsarPontoDeFoco()) return;
    const total = comFoco ? ataquesTorrenteComFoco(nivelMonge) : 1;
    setNumAtaquesTorrente(total);
    setAtaquesTorrenteFeitos(0);
    onMarcarUsado('bonus');
    rolarAtaqueTorrente(1, total);
  }

  /** Popup de escolha das 3 técnicas (`TecnicaMongeModal.tsx`) — abrir
   * fecha o painel de Ação Bônus (mesmo padrão de `onAbrirMaosConsagradas`). */
  function abrirTecnicaMonge(tipo: TipoTecnicaMonge) {
    setPainelAberto(null);
    setTecnicaMongeAberta(tipo);
  }

  function escolherTecnicaMonge(comFoco: boolean) {
    if (tecnicaMongeAberta === 'defesa-paciente') usarDefesaPaciente(comFoco);
    else if (tecnicaMongeAberta === 'passo-do-vento') usarPassoDoVento(comFoco);
    else if (tecnicaMongeAberta === 'torrente') setModoTorrentePendente({ comFoco });
  }

  /** Ataque contínuo (vários socos em sequência) — cada ataque dispara
   * o próximo sozinho assim que o anterior termina de resolver (errou,
   * ou acertou-e-fechou o popup de dano), sem nenhum 2º input do
   * jogador no meio decidindo se ataca de novo (pedido do Osmar,
   * 2026-10). `numero`/`total` vêm por parâmetro (não do state
   * `numAtaquesTorrente`) porque o 1º ataque dispara na mesma chamada
   * que ativa a técnica, antes do state atualizar. */
  /** Escolha de CADA ataque da Torrente no modo "Atacar, empurrar ou imobilizar": Dano segue o ataque
   * normal; Empurrar/Imobilizar gastam esse ataque (sem jogada), mostram a CD e só depois vem o próximo. */
  function escolherOpcaoAtaqueTorrente(opcao: 'dano' | 'empurrar' | 'imobilizar') {
    const alvo = opcaoAtaqueTorrente;
    setOpcaoAtaqueTorrente(null);
    if (!alvo || !ataqueTorrente) return;
    const { numero, total } = alvo;
    if (opcao === 'dano') {
      rolarAtaqueTorrente(numero, total, true);
      return;
    }
    const cd = cdEmpurrarImobilizar(ataqueTorrente.info.modAcerto);
    setAtaquesTorrenteFeitos(numero);
    setFeedback(`👊 Torrente de Golpes (${numero}/${total}) — ${opcao === 'empurrar' ? 'Empurrar' : 'Imobilizar'}: o alvo faz uma salvaguarda.`);
    setEmpurrarImobilizar({
      tipo: opcao,
      cd,
      explicacao: explicarCdEmpurrarImobilizar(ataqueTorrente.info.explicacaoAcerto.linhas, cd),
      aoFechar: () => {
        if (numero < total) rolarAtaqueTorrente(numero + 1, total);
      },
    });
  }

  function rolarAtaqueTorrente(numero: number, total: number, opcaoJaEscolhida = false) {
    if (!ataqueTorrente) return;
    setPainelAberto(null);
    if (modoTorrenteRef.current === 'escolher' && !opcaoJaEscolhida) {
      setOpcaoAtaqueTorrente({ numero, total });
      return;
    }
    setFeedback(`🗡 ${ataqueTorrente.nome} (Torrente de Golpes) — ${ataqueTorrente.descricao}`);
    rolarD20({
      label: `Ataque — ${ataqueTorrente.nome} (Torrente de Golpes) (${numero}/${total})`,
      formula: `1d20 + ${ataqueTorrente.info.modAcerto}`,
      mod: ataqueTorrente.info.modAcerto,
      explicacaoMod: ataqueTorrente.info.explicacaoAcerto,
      vantagem: resolverVantagem(consumirMiraFirme(), desvantagemForcaDestreza),
      confirmarAcerto: {
        onAcertou: ({ critico, vantagem }) => {
          const continuar = () => {
            setAtaquesTorrenteFeitos(numero);
            if (numero < total) rolarAtaqueTorrente(numero + 1, total);
          };
          const rolarDanoTorrente = (extras: DadoExtraDano<LadosDado>[], aoFecharDano: () => void) => {
            const dano = danoComCritico(
              {
                quantidade: ataqueTorrente.info.danoQuantidade,
                lados: ataqueTorrente.info.danoLados,
                mod: ataqueTorrente.info.danoMod,
                gruposExtras: extras.length ? extras : undefined,
              },
              critico,
            );
            rolarDados({
              label: `Dano — ${ataqueTorrente.nome} (Torrente de Golpes)${critico ? ' (Crítico)' : ''}${rotuloDosExtras(extras)} (${numero}/${total})`,
              formula: dano.formula,
              quantidade: dano.quantidade,
              gruposExtras: dano.gruposExtras as { quantidade: number; lados: LadosDado }[] | undefined,
              lados: ataqueTorrente.info.danoLados,
              mod: ataqueTorrente.info.danoMod,
              rerollSe1: danoDesarmadoRerollDisponivel ? { rotulo: 'Dano Garantido' } : undefined,
              rerollEscolhido: perfuradorDisponivel && ataqueTorrente.info.danoTipo === 'Perfurante' ? { rotulo: 'Perfurador' } : undefined,
              confirmarFechamento: { aoTocar: aoFecharDano },
            });
          };
          const efeitos = efeitosAoAcertar(ataqueTorrente.info, true, vantagem);
          if (efeitos.length === 0) {
            rolarDanoTorrente([], continuar);
            return;
          }
          pedirEfeitosAoAcertar({
            efeitos,
            critico,
            rolarDano: rolarDanoTorrente,
            aoFinalizar: continuar,
          });
        },
        onErrou: () => {
          setAtaquesTorrenteFeitos(numero);
          if (numero < total) rolarAtaqueTorrente(numero + 1, total);
        },
      },
    });
  }

  function usarCortarAtaque() {
    if (!cortarAtaque) return;
    rolarD20({
      label: `Ataque — ${cortarAtaque.nome} (Cortar)`,
      formula: `1d20 + ${cortarAtaque.info.modAcerto}`,
      mod: cortarAtaque.info.modAcerto,
      explicacaoMod: cortarAtaque.info.explicacaoAcerto,
      vantagem: resolverVantagem(consumirMiraFirme(), desvantagemForcaDestreza),
      confirmarAcerto: {
        onAcertou: ({ critico, vantagem }) =>
          aoAcertarAtaqueSimples({ rotulo: 'Cortar', nome: cortarAtaque.nome, info: cortarAtaque.info, critico, vantagem, armaPrincipal: true }),
        onErrou: () => {},
      },
    });
    onUsarCortar();
    onMarcarUsado('bonus');
    setPainelAberto(null);
    setFeedback(`🗡 ${cortarAtaque.nome} (Cortar) — ${cortarAtaque.descricao}`);
  }

  function usarMenteTatica() {
    if (!onUsarUsoFolego()) return;
    rolarDados({ label: 'Mente Tática', formula: '1d10', quantidade: 1, lados: 10, mod: 0 });
    setFeedback('🧠 Mente Tática — some o resultado ao teste de atributo que falhou.');
  }

  function usarPontoDeSorte() {
    if (!onUsarPontoDeSorte()) return;
    setFeedback('🍀 Ponto de Sorte gasto — Desvantagem no ataque contra você.');
  }

  function usarIndomavel() {
    if (!onUsarIndomavel()) return;
    rolarD20({ label: 'Indomável (nova salvaguarda)', formula: `1d20 + ${nivelIndomavel}`, mod: nivelIndomavel, categoria: 'atributoOuSalvaguarda' });
    setFeedback('🛡️ Indomável — use esse resultado como sua nova salvaguarda.');
  }

  function abrirLancarNoInferno() {
    if (!onUsarLancarNoInferno()) return;
    let totalRolado = 0;
    rolarDados({
      label: 'Lançar no Inferno — Dano',
      formula: '8d10',
      quantidade: 8,
      lados: 10,
      mod: 0,
      onResultado: (total) => {
        totalRolado = total;
      },
      confirmarFechamento: { aoTocar: () => setLancarNoInfernoDano(totalRolado) },
    });
  }

  /** Golpe de Escudo (Mestre em Escudos) — mesmo padrão de
   * `abrirAtaqueDeSopro`/`abrirLancarNoInferno`: marca o uso (1x/turno)
   * e abre o popup padrão de "salvaguarda do alvo" junto, na mesma
   * ação de tocar a linha no painel de Ação. */
  /** Golpe Atordoante (Monge nível 5) — vale só em ataque com arma de
   * Monge/Desarmado (`AtaqueInfo.armaDeMonge`), com Foco, 1x por turno. */
  function golpeAtordoanteParaAtaque(ataque: AtaqueInfo): boolean {
    return golpeAtordoanteDisponivel({
      nivelMonge,
      pontosDeFocoRestantes,
      usadoTurno: !acertoForaDoTurnoRef.current && (golpeAtordoante.usadoTurno || golpeAtordoanteUsadoRef.current),
      armaDeMongeOuDesarmado: ataque.armaDeMonge === true,
    });
  }

  /** Explosão Elemental (Monge/Elementos nível 6): ação Usar Magia, 2 Foco. Tocar na linha do
   * painel de Ação abre a escolha do elemento; escolher gasta o Foco e a Ação, rola 3 dados de
   * Artes Marciais e, ao fechar o dado, abre a salvaguarda de Destreza do alvo (metade no sucesso). */
  /** Passo Destrutivo (Ápice Elemental, nível 17): 1 dado de Artes Marciais de dano elemental a
   * 1 criatura por vez (cada criatura só sofre 1x por turno — controle do jogador). */
  function rolarDanoPassoDestrutivo(elemento: string) {
    setPassoDestrutivoEscolhendo(false);
    rolarDados({
      label: `Passo Destrutivo — ${elemento}`,
      formula: `1d${ladosArtesMarciaisMonge}`,
      quantidade: 1,
      lados: ladosArtesMarciaisMonge as LadosDado,
      mod: 0,
      confirmarFechamento: {},
    });
    setFeedback(`💥 Passo Destrutivo — dano ${elemento} à criatura (cada criatura sofre isso só 1x por turno).`);
  }

  /** Ataque Desarmado, opção Empurrar/Imobilizar: sem jogada de ataque, gasta um dos ataques da
   * ação Atacar (mesma contagem do Ataque Extra) e mostra a CD + o que acontece na falha. A CD vem do
   * bônus de acerto do próprio Ataque Desarmado (Força, ou Destreza do Monge — Artes Marciais). */
  function abrirEmpurrarImobilizar(tipo: 'empurrar' | 'imobilizar', info: AtaqueInfo) {
    const cd = cdEmpurrarImobilizar(info.modAcerto);
    registrarAtaqueSemDanoPendente(`🗡 Ataque Desarmado (${tipo === 'empurrar' ? 'Empurrar' : 'Imobilizar'})`, 'o alvo faz uma salvaguarda.');
    setEmpurrarImobilizar({ tipo, cd, explicacao: explicarCdEmpurrarImobilizar(info.explicacaoAcerto.linhas, cd) });
  }

  function abrirExplosaoElemental() {
    if (!podeUsarExplosaoElemental(nivelMonge, SUBCLASSE_ELEMENTOS, pontosDeFocoRestantes)) return;
    setPainelAberto(null);
    setExplosaoEscolhendo(true);
  }

  function usarExplosaoElemental(elemento: string) {
    setExplosaoEscolhendo(false);
    for (let i = 0; i < CUSTO_FOCO_EXPLOSAO_ELEMENTAL; i++) {
      if (!onUsarPontoDeFoco()) return;
    }
    onMarcarUsado('acao');
    let totalRolado = 0;
    rolarDados({
      label: `Explosão Elemental — ${elemento}`,
      formula: formulaDanoExplosaoElemental(ladosArtesMarciaisMonge),
      quantidade: 3,
      lados: ladosArtesMarciaisMonge,
      mod: 0,
      onResultado: (total) => {
        totalRolado = total;
      },
      confirmarFechamento: { aoTocar: () => setExplosaoResultado({ elemento, dano: totalRolado }) },
    });
  }

  // Marca que não fica velha (mesmo motivo de `golpeAtordoanteUsadoRef`: o 2º/3º ataque da Torrente
  // nasce de dentro do callback do 1º, com a closure antiga).
  const apiceGolpesUsadoRef = useRef(apiceElemental.golpesUsadoTurno);
  useEffect(() => {
    apiceGolpesUsadoRef.current = apiceElemental.golpesUsadoTurno;
  }, [apiceElemental.golpesUsadoTurno]);

  /** Golpes Potencializados do Ápice Elemental (nível 17): 1x por turno, com a Sintonia ativa, num
   * acerto de Ataque Desarmado o jogador PODE somar 1 dado de Artes Marciais (mesmo tipo do ataque;
   * dobra no crítico) — botão "➕ Ápice" no popup de dano. Escolhe em qual acerto usar. */
  function apiceGolpesDisponivelAgora(): boolean {
    return (
      ladosArtesMarciaisMonge > 0 &&
      golpesPotencializadosApiceDisponivel({
        nivelMonge,
        subclasseMonge: apiceElemental.disponivel ? SUBCLASSE_ELEMENTOS : null,
        sintoniaAtiva: sintoniaElemental.ativa,
        usadoTurno: !acertoForaDoTurnoRef.current && (apiceElemental.golpesUsadoTurno || apiceGolpesUsadoRef.current),
      })
    );
  }

  // ===== Efeitos "ao acertar" em lista + fila (core/efeitosAoAcertar.ts, EmDev.md) =====
  // Ataque Furtivo (Ladino): 1x por turno somando Ação, Mão Secundária e ataques encadeados. Ref pelo mesmo motivo
  // do Ápice acima.
  const ataqueFurtivoUsadoRef = useRef(ladino.ataqueFurtivoUsadoTurno);
  useEffect(() => {
    ataqueFurtivoUsadoRef.current = ladino.ataqueFurtivoUsadoTurno;
  }, [ladino.ataqueFurtivoUsadoTurno]);
  // Mira Firme (Ladino): ref pelo mesmo motivo do Ataque Furtivo (ataques encadeados nascem de closure antiga).
  const miraFirmeRef = useRef(ladino.miraFirme);
  useEffect(() => {
    miraFirmeRef.current = ladino.miraFirme;
  }, [ladino.miraFirme]);
  // `true` enquanto o acerto em andamento é do Ataque de Oportunidade (turno de OUTRA criatura): "1x por turno" é por
  // turno de qualquer um, então ele não olha nem gasta o uso do turno do próprio jogador. Todo acerto redefine.
  const acertoForaDoTurnoRef = useRef(false);
  // Foco restante sempre atual (o 2º/3º ataque da Torrente nasce de dentro do callback do 1º, com closure velha).
  const focoRestanteRef = useRef(pontosDeFocoRestantes);
  focoRestanteRef.current = pontosDeFocoRestantes;
  // Esmagador/Talhador (1x por turno) e usos da Ancestralidade Gigante: o 3º golpe da Torrente lê as props de uma
  // renderização velha, então a lista consulta o valor MAIS RECENTE por ref (atualizado a cada render) e a marca de
  // "usado" também fica num ref — que só zera quando o talento volta a ficar disponível (turno novo), nunca ao usar.
  const esmagadorDisponivelRef = useRef(esmagadorDisponivel);
  esmagadorDisponivelRef.current = esmagadorDisponivel;
  const talhadorDisponivelRef = useRef(talhadorDisponivel);
  talhadorDisponivelRef.current = talhadorDisponivel;
  const usosAncestralidadeRef = useRef(usosAncestralidadeGiganteRestantes);
  usosAncestralidadeRef.current = usosAncestralidadeGiganteRestantes;
  const esmagadorUsadoRef = useRef(false);
  const talhadorUsadoRef = useRef(false);
  useEffect(() => {
    if (esmagadorDisponivel) esmagadorUsadoRef.current = false;
  }, [esmagadorDisponivel]);
  useEffect(() => {
    if (talhadorDisponivel) talhadorUsadoRef.current = false;
  }, [talhadorDisponivel]);
  // Quando o AtivarEfeitoModal (Esmagador/Talhador) vem da fila, ao fechar chama a continuação da fila.
  const golpeCondicionalFechaRef = useRef<(() => void) | null>(null);
  const raizesFechaRef = useRef<(() => void) | null>(null);
  const golpeBrutalFechaRef = useRef<(() => void) | null>(null);
  // Opções da janela "Tipo de dano" montadas junto da lista (Monge: Energético/Elemental; Paladino: Radiante).
  const opcoesTipoDanoRef = useRef<{ nome: string; texto: string }[]>([]);
  const [listaAoAcertar, setListaAoAcertar] = useState<{
    efeitos: EfeitoAoAcertar[];
    aoConfirmar: (ids: string[]) => void;
  } | null>(null);
  const [escolhaFilaAoAcertar, setEscolhaFilaAoAcertar] = useState<{
    opcoes: EfeitoAoAcertar[];
    aoEscolher: (id: string) => void;
  } | null>(null);
  const [tipoDanoJanela, setTipoDanoJanela] = useState<{
    opcoes: { nome: string; texto: string }[];
    aoEscolher: (nome: string) => void;
  } | null>(null);

  const ANCESTRALIDADES_AO_ACERTAR = [
    'Arrepio do Gelo (Gigante do Gelo)',
    'Queimadura de Fogo (Gigante de Fogo)',
    'Tombo da Colina (Gigante da Colina)',
  ];

  /** Efeitos "ao acertar" elegíveis pra esse ataque (vazio = nenhum → segue o fluxo antigo/normal).
   * `desarmado` libera os efeitos do Ataque Desarmado (tipo de dano e Ápice). */
  function efeitosAoAcertar(
    ataque: AtaqueInfo,
    desarmado: boolean,
    vantagem: 'vantagem' | 'desvantagem' | null,
    armaPrincipal = true,
    foraDoTurno = false,
  ): EfeitoAoAcertar[] {
    acertoForaDoTurnoRef.current = foraDoTurno;
    const lista: EfeitoAoAcertar[] = [];
    const furtivo = efeitoAtaqueFurtivoLadino({
      nivelLadino: ladino.nivel,
      acuidadeOuDistancia: ataque.acuidadeOuDistancia ?? false,
      vantagem,
      jaUsadoNoTurno: !foraDoTurno && ataqueFurtivoUsadoRef.current,
    });
    if (furtivo) {
      lista.push(
        furtivo,
        ...efeitosGolpeAstutoLadino({
          nivelLadino: ladino.nivel,
          temKitDeVeneno: ladino.temKitDeVeneno,
          deslocamentoM: ladino.deslocamentoM,
        }),
      );
    }
    if (desarmado && apiceGolpesDisponivelAgora()) {
      lista.push({
        id: 'apice',
        nome: '➕ Ápice (+1 dado)',
        origem: 'Monge',
        descricao: `Soma 1 dado de Artes Marciais (d${ladosArtesMarciaisMonge}; 2 no crítico) ao dano, do mesmo tipo. 1x por turno.`,
        fase: 'dano',
      });
    }
    const opcoesTipo: { nome: string; texto: string }[] = [
      { nome: ataque.danoTipo ?? 'Normal', texto: 'O tipo de dano normal do ataque.' },
    ];
    const origensTipo: string[] = [];
    if (desarmado && golpesPotencializadosAtivo(nivelMonge)) {
      opcoesTipo.push({ nome: TIPOS_DANO_GOLPES_POTENCIALIZADOS[1], texto: 'Golpes Potencializados: Energético no lugar do tipo normal.' });
      origensTipo.push('Monge');
    }
    if (desarmado && podeAtaqueElemental(sintoniaElemental.ativa, true)) {
      opcoesTipo.push({ nome: 'Elemental', texto: 'Ataques Elementais: escolhe o elemento; o alvo pode ser empurrado.' });
      if (!origensTipo.includes('Monge')) origensTipo.push('Monge');
    }
    if (armaPrincipal && armaSagrada.bonus > 0) {
      opcoesTipo.push({ nome: 'Radiante', texto: 'Arma Sagrada: dano Radiante no lugar do tipo normal da arma.' });
      origensTipo.push('Paladino');
    }
    // Grupo A dos Talentos Selvagens (Atmocinese/Criocinese/Pirocinese) — "1x/turno, ao acertar
    // ataque com dano Contundente/Cortante/Perfurante/Psíquico, pode mudar o tipo pra X". Mesmo
    // mecanismo de Golpes Potencializados/Arma Sagrada acima (reuso direto, CLAUDE.md §6.5) —
    // nunca abre popup próprio, só mais 1 opção na mesma lista de "Tipo de dano diferente do
    // normal". `onUsarTrocaTipoDeDanoTalentoSelvagem` marca o uso só quando essa opção é a
    // escolhida de fato (ver `executarEfeitoAoAcertar`), não quando só aparece na lista.
    if (elegivelTrocaTipoDeDanoTalentoSelvagem(ataque.danoTipo, tipoDanoTrocaTalentoSelvagemAtual, trocaTipoDeDanoTalentoSelvagemUsadaTurno)) {
      opcoesTipo.push({
        nome: tipoDanoTrocaTalentoSelvagemAtual!,
        texto: 'Talento Selvagem: troca o tipo de dano (1x/turno) — efeito só narrativo.',
      });
      origensTipo.push('Talento');
    }
    if (opcoesTipo.length > 1) {
      opcoesTipoDanoRef.current = opcoesTipo;
      lista.push({
        id: 'tipo-dano',
        nome: '🎯 Tipo de dano diferente do normal',
        origem: origensTipo.join(' · '),
        descricao: `Abre uma janela pra dizer qual tipo de dano foi dado (${opcoesTipo.slice(1).map((o) => o.nome).join(', ')}).`,
        fase: 'depois',
      });
    }
    // Raízes: o texto diz "durante o seu turno".
    if (armaPrincipal && !foraDoTurno && raizesDevastadorasDisponivel) {
      lista.push({
        id: 'raizes',
        nome: '🌳 Raízes Devastadoras',
        origem: 'Bárbaro · Árvore do Mundo',
        descricao: 'Ativa a maestria Derrubar ou Empurrar, além da maestria da arma.',
        fase: 'depois',
      });
    }
    if (ataque.danoTipo === 'Contundente' && esmagadorDisponivelRef.current && !esmagadorUsadoRef.current) {
      lista.push({
        id: 'esmagador',
        nome: TEXTOS_GOLPE_CONDICIONAL.esmagador.titulo,
        origem: 'Talento',
        descricao: TEXTOS_GOLPE_CONDICIONAL.esmagador.textoEfeito,
        fase: 'depois',
      });
    }
    if (ataque.danoTipo === 'Cortante' && talhadorDisponivelRef.current && !talhadorUsadoRef.current) {
      lista.push({
        id: 'talhador',
        nome: TEXTOS_GOLPE_CONDICIONAL.talhador.titulo,
        origem: 'Talento',
        descricao: TEXTOS_GOLPE_CONDICIONAL.talhador.textoEfeito,
        fase: 'depois',
      });
    }
    if (
      ancestralidadeGiganteEscolhida &&
      ANCESTRALIDADES_AO_ACERTAR.includes(ancestralidadeGiganteEscolhida) &&
      usosAncestralidadeRef.current > 0
    ) {
      lista.push({
        id: 'ancestralidade',
        nome: ancestralidadeGiganteEscolhida.split(' (')[0],
        origem: 'Espécie',
        descricao: 'Ancestralidade Gigante: efeito ao acertar.',
        fase: 'depois',
      });
    }
    if (golpeAtordoanteParaAtaque(ataque)) {
      lista.push({
        id: 'atordoante',
        nome: '💫 Golpe Atordoante',
        origem: 'Monge',
        descricao: 'Gasta 1 Ponto de Foco: o alvo faz uma salvaguarda de Constituição. 1x por turno.',
        fase: 'depois',
        custoFoco: 1,
      });
    }
    return lista;
  }

  /** Fluxo "ao acertar" dos ataques simples (Mão Secundária, Cortar): lista de efeitos → dano (com os extras da
   * fase 'dano') → fila. Sem nenhum efeito elegível rola o dano direto. `armaPrincipal` = false na Mão Secundária
   * (Raízes e Arma Sagrada valem só pra arma principal). */
  function aoAcertarAtaqueSimples(p: { rotulo: string; nome: string; info: AtaqueInfo; critico: boolean; vantagem: 'vantagem' | 'desvantagem' | null; armaPrincipal: boolean; foraDoTurno?: boolean }) {
    const desarmado = p.nome.endsWith('Ataque Desarmado');
    // Golpes Radiantes (Paladino 11): por enquanto só no Ataque de Oportunidade (Mão Secundária/Cortar: ver Backlog).
    const radiantes: DadoExtraDano<LadosDado>[] =
      p.foraDoTurno && temGolpesRadiantes && p.info.corpoACorpo ? [{ quantidade: 1, lados: 8, rotulo: 'Golpes Radiantes' }] : [];
    const rolarDano = (escolhidos: DadoExtraDano<LadosDado>[], aoFecharDano: () => void) => {
      const extras = [...radiantes, ...escolhidos];
      const dano = danoComCritico(
        {
          quantidade: p.info.danoQuantidade,
          lados: p.info.danoLados,
          mod: p.info.danoMod,
          gruposExtras: extras.length ? extras : undefined,
          gruposFixos: dadoExtraPerfurador(p.critico, p.info.danoTipo, perfuradorDisponivel, p.info.danoLados as LadosDado),
        },
        p.critico,
      );
      rolarDados({
        label: `Dano — ${p.nome} (${p.rotulo})${p.critico ? ' (Crítico)' : ''}${rotuloDosExtras(extras)}`,
        formula: dano.formula,
        quantidade: dano.quantidade,
        gruposExtras: dano.gruposExtras as { quantidade: number; lados: LadosDado }[] | undefined,
        lados: p.info.danoLados,
        mod: p.info.danoMod,
        rerollSe1: desarmado && danoDesarmadoRerollDisponivel ? { rotulo: 'Dano Garantido' } : undefined,
        rerollEscolhido: perfuradorDisponivel && p.info.danoTipo === 'Perfurante' ? { rotulo: 'Perfurador' } : undefined,
        confirmarFechamento: { aoTocar: aoFecharDano },
      });
    };
    const efeitos = efeitosAoAcertar(p.info, desarmado, p.vantagem, p.armaPrincipal, p.foraDoTurno);
    if (efeitos.length === 0) {
      rolarDano([], () => {});
      return;
    }
    pedirEfeitosAoAcertar({ efeitos, critico: p.critico, rolarDano });
  }

  /** Abre a lista; ao confirmar, rola o dano (com os extras da fase 'dano') e roda a fila da fase 'depois'. */
  function pedirEfeitosAoAcertar(pedido: PedidoEfeitosAoAcertar) {
    setListaAoAcertar({
      efeitos: pedido.efeitos,
      aoConfirmar: (ids) => {
        setListaAoAcertar(null);
        const marcados = new Set(ids);
        const extras: DadoExtraDano<LadosDado>[] = [];
        if (marcados.has('apice') && apiceGolpesDisponivelAgora()) {
          if (!acertoForaDoTurnoRef.current) {
            apiceGolpesUsadoRef.current = true;
            apiceElemental.onUsarGolpes();
          }
          extras.push({ quantidade: 1, lados: ladosArtesMarciaisMonge as LadosDado, rotulo: 'Ápice' });
          setFeedback('➕ Ápice Elemental — o dado extra já entrou na rolagem de dano.');
        }
        if (marcados.has(ID_ATAQUE_FURTIVO)) {
          if (!acertoForaDoTurnoRef.current) {
            ataqueFurtivoUsadoRef.current = true;
            ladino.onUsarAtaqueFurtivo();
          }
          // Golpe Astuto tira os dados antes de rolar (pode até zerar: Nocaute + 1 efeito no nível 14).
          const furtivo = pedido.efeitos.find((e) => e.id === ID_ATAQUE_FURTIVO)!;
          const quantidade = dadosRestantes(furtivo, pedido.efeitos, marcados);
          if (quantidade > 0) extras.push({ quantidade, lados: 6, rotulo: 'Ataque Furtivo' });
        }
        const fila = marcadosDaFase(pedido.efeitos, marcados, 'depois');
        pedido.rolarDano(extras, () => rodarFilaAoAcertar(fila, pedido.aoFinalizar));
      },
    });
  }

  function rodarFilaAoAcertar(fila: EfeitoAoAcertar[], aoFinalizar?: () => void) {
    const passo = proximoPassoDaFila(fila);
    if (passo.tipo === 'fim') {
      aoFinalizar?.();
      return;
    }
    const executar = (efeito: EfeitoAoAcertar) =>
      executarEfeitoAoAcertar(efeito.id, () => rodarFilaAoAcertar(removerDaFila(fila, efeito.id), aoFinalizar));
    if (passo.tipo === 'automatico') {
      executar(passo.efeito);
      return;
    }
    setEscolhaFilaAoAcertar({
      opcoes: passo.opcoes,
      aoEscolher: (id) => {
        setEscolhaFilaAoAcertar(null);
        const escolhido = fila.find((e) => e.id === id);
        if (escolhido) executar(escolhido);
      },
    });
  }

  /** Resolve UM efeito da fila; `aoFechar` continua a fila quando o popup/ação dele termina. */
  function executarEfeitoAoAcertar(id: string, aoFechar: () => void) {
    const golpeAstuto = efeitoGolpeAstutoPorId(id);
    if (golpeAstuto) {
      setGolpeAstutoAberto({ efeito: golpeAstuto, aoFechar });
    } else if (id === 'atordoante') {
      abrirGolpeAtordoante(aoFechar);
    } else if (id === 'tipo-dano') {
      setTipoDanoJanela({
        opcoes: opcoesTipoDanoRef.current,
        aoEscolher: (nome) => {
          setTipoDanoJanela(null);
          if (nome === 'Elemental') {
            abrirElemental(aoFechar);
            return;
          }
          if (nome === tipoDanoTrocaTalentoSelvagemAtual) {
            if (!acertoForaDoTurnoRef.current) onUsarTrocaTipoDeDanoTalentoSelvagem();
          }
          setFeedback(`🎯 Tipo de dano: ${nome}.`);
          aoFechar();
        },
      });
    } else if (id === 'esmagador' || id === 'talhador') {
      golpeCondicionalFechaRef.current = aoFechar;
      setGolpeCondicionalPendente(id);
    } else if (id === 'ancestralidade') {
      usarAncestralidadeGiganteAoAcertar();
      aoFechar();
    } else if (id === 'raizes') {
      raizesFechaRef.current = aoFechar;
      setRaizesDevastadorasEscolhaAberta(true);
    } else if (id === 'golpe-brutal') {
      golpeBrutalFechaRef.current = aoFechar;
      setGolpeBrutalEfeitoPendente(true);
    } else {
      aoFechar();
    }
  }

  function fecharGolpeAstuto() {
    const depois = golpeAstutoAberto?.aoFechar;
    setGolpeAstutoAberto(null);
    depois?.();
  }

  function abrirElemental(aoFechar?: () => void) {
    setElementoPendente({ aoFechar });
  }

  function abrirGolpeAtordoante(aoFechar?: () => void) {
    if (!onUsarPontoDeFoco()) {
      aoFechar?.();
      return;
    }
    if (!acertoForaDoTurnoRef.current) {
      golpeAtordoanteUsadoRef.current = true;
      golpeAtordoante.onUsar();
    }
    setGolpeAtordoanteAberto({ aoFechar });
  }

  function abrirGolpeDeEscudo() {
    onUsarGolpeDeEscudo();
    setGolpeDeEscudoAberto(true);
  }

  /** Ramos da Árvore — Reação de verdade (gatilho: criatura à vista
   * começa o turno perto de você), então gasta o slot genérico de
   * Reação do turno (`onMarcarUsado('reacao')`, mesmo economato de
   * Contra-Encantamento/Palavras de Interrupção) em vez de um
   * `usadoTurno` próprio como Golpe de Escudo (aquele é sempre depois
   * do SEU ataque, não compete pela Reação do turno). */
  function abrirRamosDaArvore() {
    onMarcarUsado('reacao');
    setPainelAberto(null);
    setRamosDaArvoreAberto(true);
  }

  function usarPericiaInigualavel() {
    if (!onUsarInspiracao()) return;
    rolarDados({
      label: 'Perícia Inigualável',
      formula: `1d${tamanhoDadoInspiracao}`,
      quantidade: 1,
      lados: tamanhoDadoInspiracao,
      mod: 0,
    });
    setFeedback('🎓 Perícia Inigualável — some o resultado ao seu d20 que falhou.');
    setPericiaInigualavelPendente(true);
  }

  function confirmarPericiaInigualavel(aindaFalhou: boolean) {
    if (aindaFalhou) {
      onDevolverUsoInspiracao();
      setFeedback('🎓 Perícia Inigualável — ainda falhou, o uso de Inspiração foi devolvido.');
    } else {
      setFeedback('🎓 Perícia Inigualável — virou sucesso, uso de Inspiração gasto normalmente.');
    }
    setPericiaInigualavelPendente(false);
  }

  /** Metabolismo Incomum (Monge nível 2) — "Sim" zera os Pontos de
   * Foco gastos (estado em `FichaShell.tsx`, via `onConfirmarMetabolismoIncomum`)
   * e rola a cura (dado de Artes Marciais + nível de Monge), aplicando
   * direto no PV — mesmo padrão de `usarRecuperarFolego` acima. "Não"
   * só fecha a pergunta, sem marcar como usada (pode perguntar de novo
   * na próxima Iniciativa, já que o app não segue tempo real entre
   * combates). */
  function confirmarMetabolismoIncomum(usar: boolean) {
    setMetabolismoIncomumPendente(false);
    if (!usar) return;
    onConfirmarMetabolismoIncomum();
    rolarDados({
      label: 'Metabolismo Incomum (cura)',
      formula: `1d${ladosArtesMarciaisMonge} + ${nivelMonge}`,
      quantidade: 1,
      lados: ladosArtesMarciaisMonge,
      mod: nivelMonge,
      onResultado: (total) => onAlterarPv(total),
    });
    setFeedback('🔄 Metabolismo Incomum — Pontos de Foco restaurados; cura aplicada ao seu PV automaticamente.');
  }

  /** Bookkeeping do turno pro ataque principal — Fluxo Acerto/Erro
   * sempre (retrofit 2026-09, ver `DECISOES-COMBATE.md`), o popup de
   * dano já resolve tudo sozinho, sem os botões antigos de dano (ver
   * `AcaoPanelContent.tsx`). O painel fecha a cada ataque (pedido do
   * Osmar, 2026-10 — mesmo padrão de "escolheu, painel fecha" que
   * `escolherNoPainel` já usa pras outras opções), mesmo quando ainda
   * sobra ataque do Ataque Extra — reabre o painel de Ação pra fazer o
   * próximo. `onMarcarUsado('acao')` também já marca no 1º ataque
   * (regra real: é 1 Ação só, mesmo com vários ataques dentro dela). */
  function registrarAtaqueSemDanoPendente(nome: string, desc: string) {
    const proximo = ataquesFeitos + 1;
    setAtaquesFeitos(proximo);
    setFeedback(`${nome} — ${desc}`);
    onMarcarUsado('acao');
    setPainelAberto(null);
  }

  function usarSurtoDeAcao() {
    if (!onUsarSurto()) return;
    setFeedback('💥 Surto de Ação — você ganhou uma ação extra nesse turno (a Ação normal continua disponível).');
  }

  const efeitosGolpeBrutalDisponiveis = EFEITOS_GOLPE_BRUTAL.filter(
    (e) => e.nivelMinimo === 9 || golpeBrutalEfeitosNivel13,
  );

  /** Chamado pelo `EscolherEfeitoModal` (ver `DECISOES-COMBATE.md`
   * "Fluxo Acerto/Erro") — só texto de lembrete, o app não rastreia
   * alvo/status de inimigo (decisão antiga, ver Backlog.md). */
  function finalizarEfeitosGolpeBrutal(nomes: string[]) {
    const textos = nomes.map((nome) => efeitosGolpeBrutalDisponiveis.find((e) => e.nome === nome)?.texto ?? '');
    setFeedback(`🔨 ${nomes.join(' + ')} — ${textos.join(' ')}`);
    setGolpeBrutalEfeitoPendente(false);
    continuarFilaDoGolpeBrutal();
  }

  function continuarFilaDoGolpeBrutal() {
    const depois = golpeBrutalFechaRef.current;
    golpeBrutalFechaRef.current = null;
    depois?.();
  }

  const TEXTOS_GOLPE_CONDICIONAL: Record<'esmagador' | 'talhador', { titulo: string; textoEfeito: string }> = {
    esmagador: {
      titulo: '🔨 Esmagador',
      textoEfeito: 'Empurra o alvo 1,5m pra um espaço livre (se ele não for maior que você).',
    },
    talhador: {
      titulo: '🗡️ Talhador',
      textoEfeito: 'Reduz o Deslocamento do alvo em 3m até o início do seu próximo turno.',
    },
  };

  function ativarGolpeCondicional() {
    if (!golpeCondicionalPendente) return;
    const { titulo, textoEfeito } = TEXTOS_GOLPE_CONDICIONAL[golpeCondicionalPendente];
    if (acertoForaDoTurnoRef.current) {
      // Turno de outra criatura: não gasta o uso do próprio turno.
    } else if (golpeCondicionalPendente === 'esmagador') {
      esmagadorUsadoRef.current = true;
      onAtivarEsmagador();
    } else {
      talhadorUsadoRef.current = true;
      onAtivarTalhador();
    }
    setFeedback(`${titulo} — ${textoEfeito}`);
    setGolpeCondicionalPendente(null);
    continuarFilaDoGolpeCondicional();
  }

  function continuarFilaDoGolpeCondicional() {
    const depois = golpeCondicionalFechaRef.current;
    golpeCondicionalFechaRef.current = null;
    depois?.();
  }

  function continuarFilaDasRaizes() {
    const depois = raizesFechaRef.current;
    raizesFechaRef.current = null;
    depois?.();
  }

  function escolherRaizesDevastadoras(nomes: string[]) {
    setRaizesDevastadorasEscolhaAberta(false);
    if (nomes[0] === 'Empurrar') {
      const texto = 'Empurrar: empurra o alvo (Grande ou menor) até 3m pra longe de você.';
      setFeedback(`🌳 Raízes Devastadoras — ${texto}`);
      continuarFilaDasRaizes();
      return;
    }
    setRaizesDevastadorasSalvaguardaAberta(true);
  }

  const temEspacoDisponivel = espacos.some((e) => (espacosGastosPorCirculo[e.circulo] ?? 0) < e.maximo);
  // `espacos` já vem ordenado por círculo crescente (espacosDeMagiaAtivos,
  // core/magiasPersonagem.ts) — o primeiro com sobra é exatamente o que
  // `gastarQualquerSlot` (FichaShell.tsx) vai gastar de verdade.
  const proximoCirculoParaGastar = espacos.find((e) => (espacosGastosPorCirculo[e.circulo] ?? 0) < e.maximo)?.circulo ?? null;

  const danoCondicionalSalvaguarda = telaSalvaguarda
    ? calcularDanoCondicionalMagia(telaSalvaguarda.magia, telaSalvaguarda.circuloUsado, nivel)
    : null;
  const avisoUpcastSalvaguarda =
    telaSalvaguarda?.upcastNaoAutomatico && telaSalvaguarda?.magia.upcastTexto
      ? `Círculo usado é maior que o base — dano acima NÃO inclui o upcast. Efeito real: ${telaSalvaguarda.magia.upcastTexto}`
      : null;
  // Junta o aviso de upcast (se tiver) com o resultado da Disciplina
  // Psiônica (E4c, Insinuação do Id/Pensamentos Destrutivos) — os 2 são
  // independentes e raramente coincidem, mas nada impede.
  const avisoSalvaguardaCompleto = [avisoUpcastSalvaguarda, telaSalvaguarda?.avisoDisciplina].filter(Boolean).join('\n\n') || null;
  // CD pela classe/talento DONO da magia (multiclasse) — mesma
  // correção já feita pro acerto de ataque, agora também na CD de
  // salvaguarda (bug real, ver `sdd/sdd-atributo-talento.md`).
  const cdSalvaguardaPorClasse = cdConjuracaoPorClasse(
    resumosPorClasse,
    telaSalvaguarda?.classeDonaDaMagia ?? null,
    modAcertoConjuracao !== null ? cdConjuracao(modAcertoConjuracao) : null,
    explicacaoCdConjuracao,
  );
  // `${total} — ${texto original}` (nunca reescreve/assume a estrutura
  // do texto da planilha — ver PENDENCIAS.md "Salvaguarda do Alvo":
  // reconhecer TIPO de sucesso (metade/nenhum/cheio) precisa de coluna
  // nova, mas mostrar o valor JÁ rolado ao lado do texto de Falha não
  // depende disso, porque Falha é sempre "dano completo").
  const textoFalhaSalvaguarda = telaSalvaguarda
    ? telaSalvaguarda.danoRolado !== null
      ? `${telaSalvaguarda.danoRolado} — ${telaSalvaguarda.magia.salvaguardaFalha}`
      : telaSalvaguarda.magia.salvaguardaFalha
    : null;
  // Truque Potente (Mago/Evocador, nível 3, regra oficial): truque com
  // dano + salvaguarda bem-sucedida vira metade do dano, sem efeitos
  // adicionais — sobrescreve o texto fixo da planilha só nesse caso
  // (mesmo padrão de "Ataque de Sopro", que também calcula o texto de
  // Sucesso a partir do dano já rolado em vez de usar texto fixo).
  const textoSucessoSalvaguarda =
    telaSalvaguarda && truquePotenteAtivo && truqueElegivelTruquePotente(telaSalvaguarda.magia) && telaSalvaguarda.danoRolado !== null
      ? `${Math.floor(telaSalvaguarda.danoRolado / 2)} de dano (metade) — sem efeitos adicionais`
      : (telaSalvaguarda?.magia.salvaguardaSucesso ?? null);

  return (
    <div className={styles.abaCombate}>
      <DescansoFab icone="↻" itens={[{ label: 'Fim do Turno', onClick: fimDoTurno }]} />
      {piscando && (
        <div
          className={styles.piscadaOverlay}
          style={{ ['--duracao-piscada' as string]: `${DURACAO_PISCADA_MS}ms` }}
        >
          <div className={styles.piscadaTopo} />
          <div className={styles.piscadaBase} />
        </div>
      )}
      {furiaAtiva && (
        <div className={styles.furiaVinheta} aria-hidden="true">
          {PARTICULAS_FURIA.map((p, i) => (
            <span
              key={i}
              className={styles.furiaParticula}
              style={{
                top: p.top,
                left: p.left,
                animationDelay: p.delay,
                animationDuration: p.duration,
                ['--fp-dx' as string]: p.dx,
                ['--fp-dy' as string]: p.dy,
              }}
            />
          ))}
        </div>
      )}
      <div className={styles.splitBtns}>
        <div
          className={`${styles.splitBtn} ${styles.splitBtnIniciativa}`}
          style={iniciativaMod === null ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
          onClick={alternarIniciativa}
        >
          {iniciativaValor === null ? (
            <>
              <div className={styles.sbIcon}>🎲</div>
              <div className={styles.sbLabel}>Iniciativa</div>
            </>
          ) : (
            <>
              <div className={styles.sbIcon} style={{ fontSize: 21 }}>
                {iniciativaValor}
              </div>
              <div className={styles.sbLabel}>Iniciativa</div>
              <div className={styles.sbHint}>(Aperte novamente para terminar o combate)</div>
            </>
          )}
        </div>
        <div className={`${styles.splitBtn} ${styles.splitBtnFimTurno}`} onClick={fimDoTurno}>
          <div className={styles.sbIcon}>↻</div>
          <div className={styles.sbLabel}>Fim do Turno</div>
        </div>
      </div>

      {metabolismoIncomumPendente && (
        <div className="box" style={{ padding: 12, marginBottom: 12 }}>
          <div style={{ fontSize: 13 }}>🔄 Metabolismo Incomum — recuperar todos os Pontos de Foco gastos e curar PV?</div>
          <div className="label" style={{ marginTop: 2 }}>
            Rola 1d{ladosArtesMarciaisMonge} + seu nível de Monge ({nivelMonge}) de cura. Só pode usar de novo no
            próximo Descanso Longo.
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <div className="btn" style={{ flex: 1, padding: '8px 0', textAlign: 'center' }} onClick={() => confirmarMetabolismoIncomum(false)}>
              Não
            </div>
            <div
              className="btn btn-primary"
              style={{ flex: 1, padding: '8px 0', textAlign: 'center' }}
              onClick={() => confirmarMetabolismoIncomum(true)}
            >
              Sim
            </div>
          </div>
        </div>
      )}

      <div className={styles.sepGrupo} />
      <div className={`box-solid ${styles.hpLive}`}>
        <div className={styles.hpHeader}>
          <div className="label">
            Pontos de Vida
            {pvTemporario > 0 && (
              <span className="tag" style={{ marginLeft: 6 }}>
                +{pvTemporario} temp
              </span>
            )}
          </div>
          <div className={styles.hpNum}>
            {pvAtual} / {pvMax}
          </div>
        </div>
        <BarraDeVida valor={pvAtual} maximo={pvMax} temporario={pvTemporario} />
      </div>
      <div className={styles.hpBtnRow}>
        <div className={styles.hpBtnSmall} onClick={() => onAlterarPv(-5)}>
          −5
        </div>
        <div className={styles.hpBtnSmall} onClick={() => onAlterarPv(-1)}>
          −1
        </div>
        <div className={styles.hpBtnSmall} onClick={() => setPvManualAberto(true)}>
          Manual
        </div>
        <div className={styles.hpBtnSmall} onClick={() => onAlterarPv(1)}>
          +1
        </div>
        <div className={styles.hpBtnSmall} onClick={() => onAlterarPv(5)}>
          +5
        </div>
      </div>

      <div className={styles.sepGrupo} />
      <RecursosDeClasse recursos={recursosDeClasse} />

      {furiaDisponivel && (furiaAtiva || furiaPersistenteDisponivel) && (
        <div className="opt-card" style={{ marginBottom: 12, borderColor: furiaAtiva ? '#b23b3b' : undefined }}>
          <div className="opt-card-name">😡 Fúria {furiaAtiva ? 'ATIVA' : ''}</div>
          {furiaAtiva ? (
            <>
              <div className="opt-card-desc">
                Resistência a dano Contundente, Cortante e Perfurante
                <br />+{furiaBonusDano} no dano de ataques baseados em Força
                <br />
                Vantagem em testes/salvaguardas de Força · não pode conjurar magia nem manter Concentração.
              </div>
              <div className="label" style={{ marginTop: 4 }}>
                Encerra sozinha ao vestir Armadura Pesada — ou toque abaixo pra encerrar manualmente.
              </div>
              {vitalidadeDaArvoreDisponivel && (
                <div
                  className="btn"
                  style={{ marginTop: 8, ...(forcaRevigoranteUsadaTurno ? { opacity: 0.5, pointerEvents: 'none' } : {}) }}
                  onClick={usarForcaRevigorante}
                >
                  🌳 Força Revigorante — {furiaBonusDano}d6 PV Temp. (início do turno, pra outra criatura)
                </div>
              )}
              {vitalidadeDaArvoreDisponivel && forcaRevigoranteUsadaTurno && (
                <div className="label" style={{ marginTop: 4 }}>
                  já usada neste turno — libera sozinha no "Fim do Turno".
                </div>
              )}
              <div
                className="btn"
                style={{ marginTop: 8, background: 'rgba(178, 59, 59, 0.16)', borderColor: '#b23b3b' }}
                onClick={usarFuria}
              >
                Encerrar Fúria
              </div>
            </>
          ) : null}
          {furiaPersistenteDisponivel && (
            <div className="btn" style={{ marginTop: 8 }} onClick={onRecuperarFuriaPersistente}>
              🔥 Recuperar Fúria (Fúria Persistente)
            </div>
          )}
        </div>
      )}

      {sintoniaElemental.disponivel && (
        <div className="opt-card" style={{ marginBottom: 12, borderColor: sintoniaElemental.ativa ? '#d9742c' : undefined }}>
          <div className="opt-card-name">🌪 Sintonia Elemental {sintoniaElemental.ativa ? 'ATIVA' : ''}</div>
          <div className="opt-card-desc">
            {sintoniaElemental.ativa ? (
              <>
                Dura 10 minutos ou até você ficar Incapacitado — toque abaixo pra encerrar.
                <br />• Ataques Elementais: seu Ataque Desarmado pode causar dano Ácido, Elétrico, Gélido, Ígneo ou Trovejante.
                <br />• Extensão: seu alcance no Ataque Desarmado aumenta em 3 metros.
                {apiceElemental.disponivel && (
                  <>
                    <br />• Ápice — Golpes Potencializados: 1x por turno, num acerto desarmado, soma 1 dado de Artes Marciais (mesmo tipo; botão "➕ Ápice" no popup de dano){apiceElemental.golpesUsadoTurno ? ' — já usado neste turno' : ''}.
                  </>
                )}
                {apiceElemental.disponivel && apiceElemental.resistencia && (
                  <>
                    <br />• Ápice — Resistência a Dano: Resistência a dano {apiceElemental.resistencia}.
                  </>
                )}
                {apiceElemental.disponivel && apiceElemental.passoDestrutivoAtivoTurno && (
                  <>
                    <br />• Passo Destrutivo ATIVO neste turno: Deslocamento +{BONUS_DESLOCAMENTO_PASSO_DESTRUTIVO_M} m; cada criatura que você passar a menos de 1,5 m sofre 1 dado de Artes Marciais (1x por criatura por turno).
                  </>
                )}
                {nivelMonge >= 11 && (
                  <>
                    <br />• Passo dos Elementos: Deslocamento de Natação e de Voo igual ao seu Deslocamento.
                  </>
                )}
              </>
            ) : (
              `No início do seu turno, gaste ${CUSTO_FOCO_SINTONIA_ELEMENTAL} Ponto de Foco pra imbuir-se de energia elemental (10 minutos ou até ficar Incapacitado).`
            )}
          </div>
          {sintoniaElemental.ativa && apiceElemental.disponivel && (
            <div style={{ marginTop: 8 }}>
              <div className="label" style={{ marginBottom: 4 }}>
                🛡 Resistência a Dano (Ápice) — {apiceElemental.resistencia ? `Resistência a ${apiceElemental.resistencia}` : 'escolha um tipo'}. Pode trocar no início de cada turno.
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {TIPOS_RESISTENCIA_APICE.map((tipo) => (
                  <div
                    key={tipo}
                    className={`btn ${apiceElemental.resistencia === tipo ? 'btn-primary' : ''}`}
                    style={{ flex: '1 1 auto', textAlign: 'center', padding: '6px 8px', borderStyle: 'solid' }}
                    onClick={() => apiceElemental.onEscolherResistencia(tipo)}
                  >
                    {tipo}
                  </div>
                ))}
              </div>
            </div>
          )}
          {sintoniaElemental.ativa && apiceElemental.disponivel && apiceElemental.passoDestrutivoAtivoTurno && (
            <div className="btn" style={{ marginTop: 8 }} onClick={() => setPassoDestrutivoEscolhendo(true)}>
              💥 Passo Destrutivo — rolar dano (1 criatura)
            </div>
          )}
          <div
            className="btn"
            style={{
              marginTop: 8,
              ...(sintoniaElemental.ativa
                ? { background: 'rgba(178, 59, 59, 0.16)', borderColor: '#b23b3b' }
                : podeAtivarSintoniaElemental(nivelMonge, SUBCLASSE_ELEMENTOS, pontosDeFocoRestantes)
                  ? {}
                  : { opacity: 0.5, pointerEvents: 'none' as const }),
            }}
            onClick={() => sintoniaElemental.onAlternar()}
          >
            {sintoniaElemental.ativa ? 'Encerrar Sintonia Elemental' : `Ativar (gasta ${CUSTO_FOCO_SINTONIA_ELEMENTAL} Ponto de Foco)`}
          </div>
        </div>
      )}

      {defesaSuperior.disponivel && (
        <div className="opt-card" style={{ marginBottom: 12, borderColor: defesaSuperior.ativa ? '#4a5fd9' : undefined }}>
          <div className="opt-card-name">🛡 Defesa Superior {defesaSuperior.ativa ? 'ATIVA' : ''}</div>
          <div className="opt-card-desc">
            {defesaSuperior.ativa
              ? 'Resistência a todos os tipos de dano, exceto Energético. Dura 1 minuto ou até você ficar Incapacitado — toque abaixo pra encerrar.'
              : `No início do seu turno, gaste ${CUSTO_FOCO_DEFESA_SUPERIOR} Pontos de Foco: Resistência a todos os tipos de dano, exceto Energético, por 1 minuto ou até ficar Incapacitado.`}
          </div>
          <div
            className="btn"
            style={{
              marginTop: 8,
              ...(defesaSuperior.ativa
                ? { background: 'rgba(178, 59, 59, 0.16)', borderColor: '#b23b3b' }
                : podeAtivarDefesaSuperior(nivelMonge, pontosDeFocoRestantes)
                  ? {}
                  : { opacity: 0.5, pointerEvents: 'none' as const }),
            }}
            onClick={() => defesaSuperior.onAlternar()}
          >
            {defesaSuperior.ativa ? 'Encerrar Defesa Superior' : `Ativar (gasta ${CUSTO_FOCO_DEFESA_SUPERIOR} Pontos de Foco)`}
          </div>
        </div>
      )}

      {defesaPsionica.disponivel && (
        <div
          className="opt-card"
          style={{ marginBottom: 12, borderColor: defesaPsionica.ativa ? corDoRecursoDaClasse('Psiônico')?.hex : undefined }}
        >
          <div className="opt-card-name">🧠 Defesa Psiônica {defesaPsionica.ativa ? 'ATIVA' : ''}</div>
          <div className="opt-card-desc">
            {defesaPsionica.ativa
              ? 'Imunidade a Amedrontado e Enfeitiçado, e Vantagem na Salvaguarda de Inteligência (já aplicada abaixo, na aba Atributos). Encerra sozinha no "Fim do Turno" ou em qualquer Descanso.'
              : 'No início do seu turno, gaste 1 Dado de Energia Psiônica: Imunidade a Amedrontado e Enfeitiçado, e Vantagem na Salvaguarda de Inteligência até o início do próximo turno.'}
          </div>
          {!defesaPsionica.ativa && (
            <div
              className="btn"
              style={defesaPsionica.dadosRestantes > 0 ? { marginTop: 8 } : { marginTop: 8, opacity: 0.5, pointerEvents: 'none' }}
              onClick={() => defesaPsionica.onAtivar()}
            >
              Ativar (gasta 1 Dado de Energia Psiônica)
            </div>
          )}
        </div>
      )}

      {menteAgucada.disponivel && (
        <div
          className="opt-card"
          style={{ marginBottom: 12, borderColor: menteAgucada.ativa ? corDoRecursoDaClasse('Psiônico')?.hex : undefined }}
        >
          <div className="opt-card-name">🧠 Mente Aguçada {menteAgucada.ativa ? 'ATIVA' : ''}</div>
          <div className="opt-card-desc">
            {menteAgucada.ativa
              ? `Ignorando Psiônicos (seus ataques e magias Psiônicas ignoram Resistência a dano Psíquico de inimigos). Modo de Ataque: 1x por turno, dano Psíquico pode trocar o menor dado pelo número anotado (${menteAgucada.anotado}) — já aparece sozinho no popup de dano, quando compensa. Dura 1 minuto ou até ficar Incapacitado — toque abaixo pra encerrar.`
              : 'No início do seu turno, gaste 1 Dado de Energia Psiônica: role e anote um número. Por 1 minuto, ignora Resistência a dano Psíquico e pode, 1x por turno, trocar o menor dado de um dano Psíquico pelo número anotado.'}
          </div>
          {!menteAgucada.ativa ? (
            <div
              className="btn"
              style={menteAgucada.dadosRestantes > 0 ? { marginTop: 8 } : { marginTop: 8, opacity: 0.5, pointerEvents: 'none' }}
              onClick={menteAgucada.onAtivar}
            >
              Ativar (gasta 1 Dado de Energia Psiônica)
            </div>
          ) : (
            <>
              <div
                className="btn"
                style={{ marginTop: 8, background: 'rgba(178, 59, 59, 0.16)', borderColor: '#b23b3b' }}
                onClick={menteAgucada.onEncerrar}
              >
                Encerrar Mente Aguçada
              </div>
              {menteAgucada.usadaNoTurno && (
                <div className="label" style={{ marginTop: 4 }}>
                  Modo de Ataque já usado neste turno — libera de novo no próximo.
                </div>
              )}
            </>
          )}
        </div>
      )}

      {transeDestrutivo.disponivel && (
        <div
          className="opt-card"
          style={{ marginBottom: 12, borderColor: transeDestrutivo.ativa ? corDoRecursoDaClasse('Psiônico')?.hex : undefined }}
        >
          <div className="opt-card-name">🌀 Transe Destrutivo {transeDestrutivo.ativa ? 'ATIVO' : ''}</div>
          <div className="opt-card-desc">
            {transeDestrutivo.ativa
              ? 'Deslocamento de Voo de 6m e pode pairar. Sempre que conjurar uma magia usando um Espaço de Magia, pode rolar 1 Dado de Energia Psiônica GRÁTIS (não gasta) e somar ao dano — a opção aparece sozinha no popup de dano quando disponível. Dura 10 minutos — toque abaixo pra encerrar.'
              : 'No início do seu turno, gaste 1 Dado de Energia Psiônica pra entrar num estado destrutivo: por 10 minutos, ganha Deslocamento de Voo de 6m + pode pairar, e pode rolar 1 Dado de Energia Psiônica GRÁTIS (sem gastar) em toda magia conjurada com Espaço de Magia, somando ao dano.'}
          </div>
          {!transeDestrutivo.ativa ? (
            <div
              className="btn"
              style={transeDestrutivo.dadosRestantes > 0 ? { marginTop: 8 } : { marginTop: 8, opacity: 0.5, pointerEvents: 'none' }}
              onClick={transeDestrutivo.onAtivar}
            >
              Ativar (gasta 1 Dado de Energia Psiônica — {transeDestrutivo.dadosRestantes} restante
              {transeDestrutivo.dadosRestantes === 1 ? '' : 's'})
            </div>
          ) : (
            <div
              className="btn"
              style={{ marginTop: 8, background: 'rgba(178, 59, 59, 0.16)', borderColor: '#b23b3b' }}
              onClick={transeDestrutivo.onEncerrar}
            >
              Encerrar Transe Destrutivo
            </div>
          )}
        </div>
      )}

      {restauracaoPsionica.disponivel && (
        <div className="opt-card" style={{ marginBottom: 12 }}>
          <div className="opt-card-name">🧘 Restauração Psiônica</div>
          <div className="opt-card-desc">
            Meditação de 1 minuto: recupera todos os Dados de Energia Psiônica gastos. 1x por Descanso Longo.
          </div>
          <div
            className="btn"
            style={
              restauracaoPsionica.usada || restauracaoPsionica.dadosGastos <= 0
                ? { marginTop: 8, opacity: 0.5, pointerEvents: 'none' }
                : { marginTop: 8 }
            }
            onClick={() => restauracaoPsionica.onUsar()}
          >
            {restauracaoPsionica.usada
              ? 'Já usada — disponível de novo após Descanso Longo'
              : restauracaoPsionica.dadosGastos > 0
                ? `Meditar — recupera ${restauracaoPsionica.dadosGastos} Dado${restauracaoPsionica.dadosGastos > 1 ? 's' : ''} de Energia Psiônica`
                : 'Nenhum Dado de Energia Psiônica gasto pra recuperar agora'}
          </div>
        </div>
      )}

      {armaSagrada.disponivel && armaSagrada.ativa && (
        <div className="opt-card" style={{ marginBottom: 12, borderColor: '#d9a441' }}>
          <div className="opt-card-name">⚔️ Arma Sagrada ATIVA — {armaSagrada.nomeArma}</div>
          <div className="opt-card-desc">
            +{Math.max(1, modCarisma)} no acerto com {armaSagrada.nomeArma}; ao acertar, marque "Tipo de dano diferente do normal" pra dano Normal ou
            Radiante no popup de dano. Emite luz (não simulado pelo app).
            {!armaSagrada.elegivel && ' A arma equipada agora não é elegível — o bônus some até você voltar a usar uma arma Corpo a Corpo.'}
          </div>
          <div className="btn" style={{ marginTop: 8, background: 'rgba(178, 59, 59, 0.16)', borderColor: '#b23b3b' }} onClick={usarArmaSagrada}>
            Encerrar Arma Sagrada
          </div>
        </div>
      )}

      {resplendorSagrado.disponivel && (
        <div className="opt-card" style={{ marginBottom: 12, borderColor: resplendorSagrado.ativa ? '#d9a441' : undefined }}>
          <div className="opt-card-name">✨ Resplendor Sagrado {resplendorSagrado.ativa ? 'ATIVA' : ''}</div>
          {resplendorSagrado.ativa ? (
            <>
              <div className="opt-card-desc">
                Inimigo que inicia o turno na sua Aura de Proteção sofre {resplendorSagrado.dano} de dano Radiante
                (aplique manualmente). Aura emite luz solar (não simulado pelo app). Vantagem em salvaguardas
                forçadas por Ínfero ou Morto-Vivo.
              </div>
              <div
                className="btn"
                style={{ marginTop: 8, background: 'rgba(178, 59, 59, 0.16)', borderColor: '#b23b3b' }}
                onClick={usarResplendorSagrado}
              >
                Encerrar Resplendor Sagrado
              </div>
            </>
          ) : (
            <div className="opt-card-desc">
              {resplendorSagrado.gasto ? '0 usos — recarrega no Descanso Longo.' : '1 uso disponível — ative no painel de Ação Bônus.'}
            </div>
          )}
          {resplendorSagrado.gasto && !resplendorSagrado.ativa && (
            <div className="btn" style={{ marginTop: 8 }} onClick={resplendorSagrado.onRecuperarComEspaco}>
              🔮 Recuperar gastando Espaço de 5º Círculo
            </div>
          )}
        </div>
      )}

      {bencaoDoTenebrosoDisponivel && (
        <div className="opt-card" style={{ marginBottom: 12, cursor: 'pointer' }} onClick={onAplicarBencaoDoTenebroso}>
          <div className="opt-card-name">🩸 Bênção do Tenebroso</div>
          <div className="opt-card-desc">toque quando reduzir um inimigo a 0 PV (ou aliado a 3m) — ganha PV Temporário</div>
        </div>
      )}

      {lancarNoInfernoDisponivel && (
        <div
          className="opt-card"
          style={{ marginBottom: 12, cursor: lancarNoInfernoGasto ? 'default' : 'pointer', opacity: lancarNoInfernoGasto ? 0.5 : 1 }}
          onClick={lancarNoInfernoGasto ? undefined : abrirLancarNoInferno}
        >
          <div className="opt-card-name">🔥 Lançar no Inferno</div>
          <div className="opt-card-desc">
            {lancarNoInfernoGasto
              ? 'usado — disponível de novo no Descanso Longo'
              : 'toque ao acertar um ataque (1x por turno)'}
          </div>
          {lancarNoInfernoGasto && (
            <div
              className="btn"
              style={{
                marginTop: 8,
                padding: 8,
                fontSize: 12,
                opacity: temEspacoDePactoDisponivel ? 1 : 0.5,
                pointerEvents: temEspacoDePactoDisponivel ? 'auto' : 'none',
              }}
              onClick={(e) => {
                e.stopPropagation();
                onRecuperarLancarNoInfernoComEspacoDePacto();
              }}
            >
              🔄 gastar 1 Espaço de Pacto pra recuperar
            </div>
          )}
        </div>
      )}

      {ataqueDeSoproDisponivel && (
        <div
          className="opt-card"
          style={{
            marginBottom: 12,
            cursor: usosAtaqueDeSoproRestantes > 0 ? 'pointer' : 'default',
            opacity: usosAtaqueDeSoproRestantes > 0 ? 1 : 0.5,
          }}
          onClick={usosAtaqueDeSoproRestantes > 0 ? abrirAtaqueDeSopro : undefined}
        >
          <div className="opt-card-name" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            🐉 Ataque de Sopro
            <ContadorUsos total={usosAtaqueDeSoproMaximo} usados={usosAtaqueDeSoproMaximo - usosAtaqueDeSoproRestantes} />
          </div>
          <div className="opt-card-desc">
            substitui um ataque — Cone de 4,5m ou Linha de 9m×1,5m (recarrega no Descanso Longo)
          </div>
        </div>
      )}

      {(estiloDeLuta || mestreTatico || ataquesEstudados || ajusteTatico) && (
        <>
          <div className={styles.sepGrupo} />
          <div className="section-title">Características</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
            {estiloDeLuta && <InfoChip nome={estiloDeLuta.nome} descricao={estiloDeLuta.beneficios} />}
            {ajusteTatico && <InfoChip nome={ajusteTatico.nome} descricao={ajusteTatico.descricao} />}
            {mestreTatico && <InfoChip nome={mestreTatico.nome} descricao={mestreTatico.descricao} />}
            {ataquesEstudados && <InfoChip nome={ataquesEstudados.nome} descricao={ataquesEstudados.descricao} />}
          </div>
        </>
      )}

      {indomavelMaximo > 0 && (
        <>
          <div className={styles.sepItem} />
          <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span>Indomável</span>
            <ContadorUsos total={indomavelMaximo} usados={indomavelMaximo - indomavelRestantes} />
          </div>
          <div
            className="box"
            style={{
              padding: 12,
              marginBottom: 12,
              cursor: indomavelRestantes > 0 ? 'pointer' : 'default',
              opacity: indomavelRestantes > 0 ? 1 : 0.5,
            }}
            onClick={indomavelRestantes > 0 ? usarIndomavel : undefined}
          >
            <div style={{ fontSize: 13 }}>🛡️ Ao falhar uma salvaguarda, toque aqui</div>
            <div className="label" style={{ marginTop: 2 }}>
              Rola de novo somando seu nível de Guerreiro (só recupera no Descanso Longo).
            </div>
          </div>
        </>
      )}

      {pontosDeSorteMaximo > 0 && (
        <>
          <div className={styles.sepItem} />
          <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span>Pontos de Sorte</span>
            <ContadorUsos total={pontosDeSorteMaximo} usados={pontosDeSorteMaximo - pontosDeSorteRestantes} />
          </div>
          <div
            className="box"
            style={{
              padding: 12,
              marginBottom: 12,
              cursor: pontosDeSorteRestantes > 0 ? 'pointer' : 'default',
              opacity: pontosDeSorteRestantes > 0 ? 1 : 0.5,
            }}
            onClick={pontosDeSorteRestantes > 0 ? usarPontoDeSorte : undefined}
          >
            <div style={{ fontSize: 13 }}>🍀 Ataque contra você? Toque aqui pra impor Desvantagem</div>
            <div className="label" style={{ marginTop: 2 }}>
              Gasta 1 ponto. Pra dar Vantagem numa jogada sua de d20 não precisa tocar aqui: depois de
              rolar, aparece o botão 🍀 Sortudo na própria rolagem (só recupera no Descanso Longo).
            </div>
          </div>
        </>
      )}

      {usosFolegoMaximo > 0 && (
        <>
          <div className={styles.sepItem} />
          <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span>Mente Tática</span>
            <ContadorUsos total={usosFolegoMaximo} usados={usosFolegoMaximo - usosFolegoRestantes} />
          </div>
          <div
            className="box"
            style={{
              padding: 12,
              cursor: usosFolegoRestantes > 0 ? 'pointer' : 'default',
              opacity: usosFolegoRestantes > 0 ? 1 : 0.5,
            }}
            onClick={usosFolegoRestantes > 0 ? usarMenteTatica : undefined}
          >
            <div style={{ fontSize: 13 }}>🧠 Ao falhar um teste de atributo, toque aqui</div>
            <div className="label" style={{ marginTop: 2 }}>
              Gasta 1 uso de Recuperar Fôlego, joga 1d10 e soma ao teste (banco compartilhado com Recuperar Fôlego).
            </div>
          </div>
        </>
      )}

      {periciaInigualavelDisponivel && (
        <>
          <div className={styles.sepItem} />
          <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span>Perícia Inigualável</span>
            <ContadorUsos total={usosInspiracaoMaximo} usados={usosInspiracaoMaximo - usosInspiracaoRestantes} cor={corDoRecursoDaClasse('Bardo')} />
          </div>
          {periciaInigualavelPendente ? (
            <div className="box" style={{ padding: 12, marginBottom: 12 }}>
              <div style={{ fontSize: 13 }}>Somou o dado ao d20 e ainda assim falhou?</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <div className="btn" style={{ flex: 1, padding: '8px 0', textAlign: 'center' }} onClick={() => confirmarPericiaInigualavel(true)}>
                  Sim, ainda falhou
                </div>
                <div
                  className="btn btn-primary"
                  style={{ flex: 1, padding: '8px 0', textAlign: 'center' }}
                  onClick={() => confirmarPericiaInigualavel(false)}
                >
                  Não, deu certo
                </div>
              </div>
            </div>
          ) : (
            <div
              className="box"
              style={{
                padding: 12,
                marginBottom: 12,
                cursor: usosInspiracaoRestantes > 0 ? 'pointer' : 'default',
                opacity: usosInspiracaoRestantes > 0 ? 1 : 0.5,
              }}
              onClick={usosInspiracaoRestantes > 0 ? usarPericiaInigualavel : undefined}
            >
              <div style={{ fontSize: 13 }}>🎓 Ao falhar um teste de atributo ou ataque, toque aqui</div>
              <div className="label" style={{ marginTop: 2 }}>
                Gasta 1 uso de Inspiração de Bardo (d{tamanhoDadoInspiracao}), soma ao d20 — se ainda assim falhar, o
                uso não é gasto.
              </div>
            </div>
          )}
        </>
      )}

      <div className={styles.sepGrupo} />
      {ladino.miraFirme && (
        <div className="box" style={{ padding: 12, marginBottom: 12, borderLeft: `4px solid ${corDoRecursoDaClasse('Ladino')?.hex}` }}>
          <div style={{ fontSize: 14 }}>🎯 Mira Firme {ladino.miraFirme === 'pronta' ? 'ativa' : 'já usada'}</div>
          <div className="label" style={{ marginTop: 2 }}>
            {ladino.miraFirme === 'pronta' && 'Seu próximo ataque deste turno já rola com Vantagem. '}
            Você não pode mais se mover até o Fim do Turno.
          </div>
        </div>
      )}
      <div className={styles.splitBtns}>
        {(['acao', 'bonus'] as RecursoTurno[]).map((categoria) => {
          const temAtaqueExtraPendente = categoria === 'acao' && ataquesFeitos > 0 && ataquesFeitos < numAtaques;
          // "usada" de verdade pro visual/CSS: categoria marcada E sem
          // ataque pendente de Ataque Extra (ver `abrirPainel` — mesma
          // condição, nunca deixar os 2 lugares divergirem: card com
          // `pointer-events: none` bloquearia o clique mesmo com o JS
          // já liberando).
          const usadaDeVerdade = turnState[categoria] === 'usada' && !temAtaqueExtraPendente;
          return (
            <div
              key={categoria}
              className={`${styles.splitBtn} ${styles[`splitBtn${categoria === 'acao' ? 'Acao' : 'Bonus'}`]} ${
                usadaDeVerdade ? styles.splitBtnUsada : ''
              }`}
              onClick={() => abrirPainel(categoria)}
            >
              <div className={styles.sbIcon}>{LABELS[categoria].icone}</div>
              <div className={styles.sbLabel}>{LABELS[categoria].nome}</div>
              {usadaDeVerdade && <div className={styles.sbState}>usada</div>}
            </div>
          );
        })}
      </div>
      <div
        className={`${styles.splitBtnSmall} ${styles.splitBtnReacao} ${turnState.reacao === 'usada' ? styles.splitBtnUsada : ''}`}
        onClick={() => abrirPainel('reacao')}
      >
        <div className={styles.sbIcon}>{LABELS.reacao.icone}</div>
        <div className={styles.sbLabel}>{LABELS.reacao.nome}</div>
        {turnState.reacao === 'usada' && <div className={styles.sbState}>usada</div>}
      </div>
      {temElusivoLadino(ladino.nivel) && <div style={{ fontSize: 12, margin: 'var(--space-2) 0' }}>🌫️ {TEXTO_ELUSIVO}</div>}
      <div className={styles.linhaDeslocamento}>
        <span className="label">
          Deslocamento <InfoValor titulo="Deslocamento" explicacao={explicacaoDeslocamento} />
        </span>
        <span className={styles.linhaDeslocamentoValor}>{deslocamento}</span>
      </div>

      {feedback && <div className={styles.feedback}>{feedback}</div>}
      {escolhaSobrecarga && (
        <SobrecargaEscolha
          nomeMagia={escolhaSobrecarga.nomeMagia}
          danoMaximo={escolhaSobrecarga.danoMaximo}
          onRolarNormal={escolhaSobrecarga.aoRolarNormal}
          onUsarSobrecarga={escolhaSobrecarga.aoUsarSobrecarga}
        />
      )}

      {escolhaEsmagamentoAprimorado && (
        <EsmagamentoAprimoradoEscolha
          dadosRestantes={esmagamentoAprimorado.dadosRestantes}
          dadosLados={esmagamentoAprimorado.dadosLados}
          onRolarNormal={escolhaEsmagamentoAprimorado.aoRolarNormal}
          onUsarAprimorado={escolhaEsmagamentoAprimorado.aoUsarAprimorado}
        />
      )}

      {escolhaTelecineseIntensificada && (
        <TelecineseIntensificadaEscolha
          dadosRestantes={telecineseIntensificada.dadosRestantes}
          dadosLados={telecineseIntensificada.dadosLados}
          onConjurarNormal={escolhaTelecineseIntensificada.aoConjurarNormal}
          onConjurarSemConcentracao={escolhaTelecineseIntensificada.aoConjurarSemConcentracao}
        />
      )}

      {escolhaMontaria && (
        <EscolherMontariaModal
          circuloUsado={escolhaMontaria.circuloUsado}
          onConfirmar={(nome, criaturaId, ajustes) => onAdicionarPet(nome, criaturaId, 'paladino-montaria-fiel', ajustes)}
          onFechar={() => setEscolhaMontaria(null)}
        />
      )}

      {escolhaEfeitoGenerica && (
        <EscolherEfeitoModal
          titulo={escolhaEfeitoGenerica.titulo}
          opcoes={escolhaEfeitoGenerica.opcoes}
          maxEscolhas={escolhaEfeitoGenerica.maxEscolhas}
          onEscolher={(nomes) => {
            const pedido = escolhaEfeitoGenerica;
            setEscolhaEfeitoGenerica(null);
            pedido.onEscolher(nomes);
          }}
          onFechar={() => {
            const pedido = escolhaEfeitoGenerica;
            setEscolhaEfeitoGenerica(null);
            pedido.onFechar?.();
          }}
        />
      )}

      {golpeBrutalEfeitoPendente && (
        <EscolherEfeitoModal
          titulo={golpeBrutalEscolhas > 1 ? `🔨 Golpe Brutal — escolha ${golpeBrutalEscolhas} efeitos` : '🔨 Golpe Brutal — escolha 1 efeito'}
          opcoes={efeitosGolpeBrutalDisponiveis}
          maxEscolhas={golpeBrutalEscolhas}
          onEscolher={finalizarEfeitosGolpeBrutal}
          onFechar={() => {
            setGolpeBrutalEfeitoPendente(false);
            continuarFilaDoGolpeBrutal();
          }}
        />
      )}


      {esquivaSobrenaturalAberta && (
        <EsquivaSobrenaturalModal
          cor={corDoRecursoDaClasse('Ladino')?.hex ?? 'var(--accent)'}
          onConfirmar={(danoOriginal, danoSofrido) => {
            setEsquivaSobrenaturalAberta(false);
            escolherNoPainel('reacao', '🌀 Esquiva Sobrenatural', `o dano caiu de ${danoOriginal} para ${danoSofrido}, já descontado.`);
            if (danoSofrido > 0) onAlterarPv(-danoSofrido);
          }}
          onFechar={() => setEsquivaSobrenaturalAberta(false)}
        />
      )}
      {pvManualAberto && <PvManualModal onAplicar={onAlterarPv} onFechar={() => setPvManualAberto(false)} />}
      {maosConsagradasAberto && (
        <MaosConsagradasModal
          maximo={maosConsagradasMaximo}
          restantes={maosConsagradasRestantes}
          cor={corDoRecursoDaClasse('Paladino')?.hex ?? 'var(--accent)'}
          pvAtual={pvAtual}
          pvMax={pvMax}
          condicoesDisponiveis={condicoesMaosConsagradas}
          onConfirmar={confirmarMaosConsagradas}
          onFechar={() => setMaosConsagradasAberto(false)}
        />
      )}
      {tecnicaMongeAberta && (
        <TecnicaMongeModal
          tipo={tecnicaMongeAberta}
          pontosDeFocoMaximo={pontosDeFocoMaximo}
          pontosDeFocoRestantes={pontosDeFocoRestantes}
          focoAprimorado={temFocoAprimorado(nivelMonge)}
          onEscolher={escolherTecnicaMonge}
          onFechar={() => setTecnicaMongeAberta(null)}
        />
      )}
      {avisoReacao && <AvisoModal titulo={avisoReacao.titulo} texto={avisoReacao.texto} onFechar={() => setAvisoReacao(null)} />}

      <SidePanel
        open={painelAberto === 'acao'}
        side="left"
        title={`${LABELS.acao.icone} ${LABELS.acao.nome}`}
        onClose={fecharPainel}
        detalhesAtivo={detalhesAtivo}
        onToggleDetalhes={() => setDetalhesAtivo((v) => !v)}
      >
        <AcaoPanelContent
          aberto={painelAberto === 'acao'}
          desvantagemForcaDestreza={desvantagemForcaDestreza}
          pericias={pericias}
          desvantagemFurtividadeArmadura={desvantagemFurtividadeArmadura}
          onEscolher={(nome, desc) => escolherNoPainel('acao', nome, desc)}
          onAbrirSalvaguarda={abrirSalvaguarda}
          gastarSlotCirculo={onGastarSlotCirculo}
          onAlterarPv={onAlterarPv}
          onAbrirEscolhaSobrecarga={setEscolhaSobrecarga}
          onAbrirEscolhaDeEfeito={setEscolhaEfeitoGenerica}
          telecineseIntensificadaDisponivel={telecineseIntensificada.disponivel}
          dadosEnergiaRestantes={telecineseIntensificada.dadosRestantes}
          onGastarTelecineseIntensificada={telecineseIntensificada.onGastarDados}
          onAbrirEscolhaTelecineseIntensificada={setEscolhaTelecineseIntensificada}
          onAbrirEscolhaDeMontaria={(circuloUsado) => {
            onMarcarUsado('acao');
            setPainelAberto(null);
            setEscolhaMontaria({ circuloUsado });
          }}
          onCuraDeMagiaAplicada={onCuraDeMagiaAplicada}
          nivel={nivel}
          espacos={espacos}
          espacosGastosPorCirculo={espacosGastosPorCirculo}
          classeAtivaNome={classeAtivaNome}
          ponte={ponte}
          conjura={conjura}
          truques={truquesAcao}
          magiasPreparadas={magiasPreparadasAcao}
          maestriaDeMagiasAtuais={maestriaDeMagiasAtuais}
          assinaturaMagicaAtuais={assinaturaMagicaAtuais}
          assinaturaMagicaGastas={assinaturaMagicaGastas}
          magiasFixasClasseAtuais={magiasFixasClasseAtuais}
          magiasFixasClasseGastas={magiasFixasClasseGastas}
          onUsarMagiaGratisDeClasse={onUsarMagiaGratisDeClasse}
          modAcertoConjuracao={modAcertoConjuracao}
          resumosPorClasse={resumosPorClasse}
          explicacaoAcertoConjuracao={explicacaoAcertoConjuracao}
          truqueVinculadoAgonizante={truqueVinculadoAgonizante}
          modCarisma={modCarisma}
          truquePotenteAtivo={truquePotenteAtivo}
          evocacaoPotencializadaAtiva={evocacaoPotencializadaAtiva}
          sobrecargaAtiva={sobrecargaAtiva}
          sobrecargaUsosDesdeDescanso={sobrecargaUsosDesdeDescanso}
          onUsarSobrecarga={onUsarSobrecarga}
          modIntAtual={modIntAtual}
          numAtaques={numAtaques}
          ataquesFeitos={ataquesFeitos}
          surtoMax={surtoMaximo}
          surtoRestantes={surtoRestantes}
          surtoUsadoTurno={surtoUsadoTurno}
          onUsarSurto={usarSurtoDeAcao}
          ataqueAtual={ataqueAtual}
          danoDesarmadoRerollDisponivel={danoDesarmadoRerollDisponivel}
          perfuradorDisponivel={perfuradorDisponivel}
          temAtaqueImprudente={ataqueImprudenteDisponivel}
          ataqueImprudenteAtivo={ataqueImprudenteAtivo}
          consumirMiraFirme={consumirMiraFirme}
          onAtivarAtaqueImprudente={onAtivarAtaqueImprudente}
          temGolpeBrutal={golpeBrutalDisponivel}
          golpeBrutalDados={golpeBrutalDados}
          golpeBrutalUsadoTurno={golpeBrutalUsadoTurno}
          onUsarGolpeBrutal={onUsarGolpeBrutal}
          onAtacouSemDanoPendente={registrarAtaqueSemDanoPendente}
          podeOferecerCortar={cortarDisponivel}
          onConfirmarCortarReduzirAZero={onConfirmarCortarReduzirAZero}
          temGolpeDeEscudo={golpeDeEscudoDisponivel}
          golpeDeEscudoUsadoTurno={golpeDeEscudoUsadoTurno}
          onUsarGolpeDeEscudo={abrirGolpeDeEscudo}
          tipoDanoTrocaTalentoSelvagem={tipoDanoTrocaTalentoSelvagemAtual}
          trocaTipoDeDanoTalentoSelvagemUsadaTurno={trocaTipoDeDanoTalentoSelvagemUsadaTurno}
          onUsarTrocaTipoDeDanoTalentoSelvagem={onUsarTrocaTipoDeDanoTalentoSelvagem}
          acaoVantagemTalentoSelvagem={acaoVantagemTalentoSelvagemAtual}
          usosVantagemTalentoSelvagemMaximo={usosVantagemTalentoSelvagemMaximo}
          usosVantagemTalentoSelvagemRestantes={usosVantagemTalentoSelvagemRestantes}
          onUsarVantagemTalentoSelvagem={onUsarVantagemTalentoSelvagem}
          testeBonificadoTalentoSelvagem={testeBonificadoTalentoSelvagemAtual}
          usosTesteBonificadoTalentoSelvagemMaximo={usosTesteBonificadoTalentoSelvagemMaximo}
          usosTesteBonificadoTalentoSelvagemRestantes={usosTesteBonificadoTalentoSelvagemRestantes}
          onUsarTesteBonificadoTalentoSelvagem={onUsarTesteBonificadoTalentoSelvagem}
          efeitosAoAcertar={efeitosAoAcertar}
          onPedirEfeitosAoAcertar={pedirEfeitosAoAcertar}
          onEmpurrarImobilizar={abrirEmpurrarImobilizar}
          explosaoElementalDisponivel={temExplosaoElemental(nivelMonge, SUBCLASSE_ELEMENTOS)}
          onExplosaoElemental={abrirExplosaoElemental}
          pontosDeFocoMaximo={pontosDeFocoMaximo}
          pontosDeFocoRestantes={pontosDeFocoRestantes}
          temGolpesRadiantes={temGolpesRadiantes}
          armaSagradaDisponivel={armaSagrada.disponivel}
          armaSagradaElegivel={armaSagrada.elegivel}
          armaSagradaAtiva={armaSagrada.ativa}
          armaSagradaBonus={armaSagrada.bonus}
          onUsarArmaSagrada={usarArmaSagrada}
          detalhesAtivo={detalhesAtivo}
          maosCurativasDisponivel={maosCurativasDisponivel}
          maosCurativasGasto={maosCurativasGasto}
          sussurradorMentalDisponivel={temSussurradorMentalAtivo}
          sussurradorMentalGasto={sussurradorMentalGasto}
          onUsarSussurradorMental={onUsarSussurradorMental}
          dadosMaosCurativas={dadosMaosCurativas}
          onUsarMaosCurativas={onUsarMaosCurativas}
          falarComAnimaisGnomoDisponivel={falarComAnimaisGnomoDisponivel}
          usosFalarComAnimaisGnomoMaximo={usosFalarComAnimaisGnomoMaximo}
          usosFalarComAnimaisGnomoRestantes={usosFalarComAnimaisGnomoRestantes}
          onUsarFalarComAnimaisGnomo={onUsarFalarComAnimaisGnomo}
          colheitaMacabraDisponivel={colheitaMacabraDisponivel}
          onColheitaMacabraDisponivel={onColheitaMacabraDisponivel}
          disciplinasPsionicasConhecidas={disciplinasPsionicasConhecidas}
          disciplinaPsionicaBloqueadaNoTurno={disciplinaPsionicaBloqueadaNoTurno}
          onDisciplinaPosConjuracaoDisponivel={onDisciplinaPosConjuracaoDisponivel}
          menteAgucadaAtiva={menteAgucada.ativa}
          transeDestrutivoAtiva={transeDestrutivo.ativa}
          temBiocineseAtiva={temBiocineseAtiva}
          menteAgucadaAnotado={menteAgucada.anotado}
          menteAgucadaUsadaNoTurno={menteAgucada.usadaNoTurno}
          onMenteAgucadaTrocada={menteAgucada.onTrocado}
          preferenciasPillsMagia={preferenciasPillsMagia}
          temRepudiarInimigos={temRepudiarInimigos}
          usosCanalizarMaximo={usosCanalizarMaximo}
          usosCanalizarRestantes={usosCanalizarRestantes}
          cdRepudiarInimigos={cdConjuracaoClasseAtual}
          onUsarRepudiarInimigos={usarRepudiarInimigos}
        />
      </SidePanel>
      <SidePanel
        open={painelAberto === 'bonus'}
        side="right"
        title={`${LABELS.bonus.icone} ${LABELS.bonus.nome}`}
        onClose={fecharPainel}
        detalhesAtivo={detalhesAtivo}
        onToggleDetalhes={() => setDetalhesAtivo((v) => !v)}
      >
        <BonusPanelContent
          aberto={painelAberto === 'bonus'}
          usosFolegoMaximo={usosFolegoMaximo}
          usosFolegoRestantes={usosFolegoRestantes}
          onUsarRecuperarFolego={usarRecuperarFolego}
          usosCanalizarMaximo={usosCanalizarMaximo}
          usosCanalizarRestantes={usosCanalizarRestantes}
          onUsarSentidoDivino={usarSentidoDivino}
          resplendorSagradoDisponivel={resplendorSagrado.disponivel && !resplendorSagrado.ativa && !resplendorSagrado.gasto}
          onUsarResplendorSagrado={usarResplendorSagrado}
          maosConsagradasMaximo={maosConsagradasMaximo}
          maosConsagradasRestantes={maosConsagradasRestantes}
          onAbrirMaosConsagradas={() => {
            setPainelAberto(null);
            setMaosConsagradasAberto(true);
          }}
          usosConhecimentoDePedrasMaximo={usosConhecimentoDePedrasMaximo}
          usosConhecimentoDePedrasRestantes={usosConhecimentoDePedrasRestantes}
          onUsarConhecimentoDePedras={usarConhecimentoDePedras}
          conexaoTelepatica={{ ...conexaoTelepatica, bonusJaUsadaNoTurno: turnState.bonus === 'usada' }}
          onUsarConexaoTelepatica={usarConexaoTelepatica}
          onUsarImpulsoTelecinetico={abrirImpulsoTelecinetico}
          usosPicoDeAdrenalinaMaximo={usosPicoDeAdrenalinaMaximo}
          usosPicoDeAdrenalinaRestantes={usosPicoDeAdrenalinaRestantes}
          onUsarPicoDeAdrenalina={usarPicoDeAdrenalina}
          vooDraconicoDisponivel={vooDraconicoDisponivel}
          vooDraconicoGasto={vooDraconicoGasto}
          onUsarVooDraconico={usarVooDraconico}
          saltoDaNuvemDisponivel={ancestralidadeGiganteEscolhida === 'Salto da Nuvem (Gigante das Nuvens)'}
          usosSaltoDaNuvemMaximo={usosAncestralidadeGiganteMaximo}
          usosSaltoDaNuvemRestantes={usosAncestralidadeGiganteRestantes}
          onUsarSaltoDaNuvem={usarSaltoDaNuvem}
          formaGrandeDisponivel={formaGrandeDisponivel}
          formaGrandeGasto={formaGrandeGasto}
          formaGrandeAtiva={formaGrandeAtiva}
          onUsarFormaGrande={usarFormaGrande}
          furiaDisponivel={furiaDisponivel}
          furiaMaximo={furiaMaximo}
          furiaRestantes={furiaRestantes}
          furiaAtiva={furiaAtiva}
          onUsarFuria={usarFuria}
          pontosDeFocoMaximo={pontosDeFocoMaximo}
          pontosDeFocoRestantes={pontosDeFocoRestantes}
          onAbrirTecnicaMonge={abrirTecnicaMonge}
          numAtaquesTorrente={numAtaquesTorrente}
          ataquesTorrenteFeitos={ataquesTorrenteFeitos}
          percorrerArvoreDisponivel={percorrerArvoreDisponivel}
          percorrerArvoreEstendidaDisponivel={percorrerArvoreEstendidaDisponivel}
          onUsarPercorrerArvore={usarPercorrerArvore}
          onUsarPercorrerArvoreLongaDistancia={usarPercorrerArvoreLongaDistancia}
          revelacaoCelestialDisponivel={revelacaoCelestialDisponivel}
          revelacaoCelestialGasto={revelacaoCelestialGasto}
          revelacaoCelestialFormaAtiva={revelacaoCelestialFormaAtiva}
          opcoesRevelacaoCelestial={opcoesRevelacaoCelestial}
          danoBonusRevelacaoCelestial={danoBonusRevelacaoCelestial}
          cdMantoNecrotico={cdMantoNecrotico}
          onUsarRevelacaoCelestial={usarRevelacaoCelestial}
          acoesGenericasBonus={acoesGenericasBonus}
          acaoArdilosaDisponivel={temAcaoArdilosaLadino(ladino.nivel)}
          miraFirmeDisponivel={temMiraFirmeLadino(ladino.nivel)}
          deslocamento={deslocamento}
          onAcaoArdilosa={usarAcaoArdilosa}
          onMiraFirme={usarMiraFirme}
          consumirMiraFirme={consumirMiraFirme}
          mestreDaMorteDisponivel={mestreDaMorteDisponivel}
          petsMortoVivo={petsMortoVivo}
          pvTempMestreDaMorte={pvTempMestreDaMorte}
          onUsarMestreDaMorte={onUsarMestreDaMorte}
          onEscolher={(nome, desc) => escolherNoPainel('bonus', nome, desc)}
          desvantagemForcaDestreza={desvantagemForcaDestreza}
          conjura={conjura}
          truques={truquesBonus}
          magiasPreparadas={magiasPreparadasBonus}
          maestriaDeMagiasAtuais={maestriaDeMagiasAtuais}
          assinaturaMagicaAtuais={assinaturaMagicaAtuais}
          assinaturaMagicaGastas={assinaturaMagicaGastas}
          magiasFixasClasseAtuais={magiasFixasClasseAtuais}
          magiasFixasClasseGastas={magiasFixasClasseGastas}
          onUsarMagiaGratisDeClasse={onUsarMagiaGratisDeClasse}
          espacos={espacos}
          espacosGastosPorCirculo={espacosGastosPorCirculo}
          onGastarSlotCirculo={onGastarSlotCirculo}
          onCuraDeMagiaAplicada={onCuraDeMagiaAplicada}
          classeAtivaNome={classeAtivaNome}
          ponte={ponte}
          nivel={nivel}
          modAcertoConjuracao={modAcertoConjuracao}
          resumosPorClasse={resumosPorClasse}
          explicacaoAcertoConjuracao={explicacaoAcertoConjuracao}
          truqueVinculadoAgonizante={truqueVinculadoAgonizante}
          modCarisma={modCarisma}
          truquePotenteAtivo={truquePotenteAtivo}
          evocacaoPotencializadaAtiva={evocacaoPotencializadaAtiva}
          sobrecargaAtiva={sobrecargaAtiva}
          sobrecargaUsosDesdeDescanso={sobrecargaUsosDesdeDescanso}
          onUsarSobrecarga={onUsarSobrecarga}
          onAlterarPv={onAlterarPv}
          tipoDanoTrocaTalentoSelvagem={tipoDanoTrocaTalentoSelvagemAtual}
          trocaTipoDeDanoTalentoSelvagemUsadaTurno={trocaTipoDeDanoTalentoSelvagemUsadaTurno}
          onUsarTrocaTipoDeDanoTalentoSelvagem={onUsarTrocaTipoDeDanoTalentoSelvagem}
          onAbrirEscolhaSobrecarga={setEscolhaSobrecarga}
          onAbrirEscolhaDeEfeito={setEscolhaEfeitoGenerica}
          telecineseIntensificadaDisponivel={telecineseIntensificada.disponivel}
          dadosEnergiaRestantes={telecineseIntensificada.dadosRestantes}
          onGastarTelecineseIntensificada={telecineseIntensificada.onGastarDados}
          onAbrirEscolhaTelecineseIntensificada={setEscolhaTelecineseIntensificada}
          onAbrirEscolhaDeMontaria={(circuloUsado) => {
            onMarcarUsado('bonus');
            setPainelAberto(null);
            setEscolhaMontaria({ circuloUsado });
          }}
          modIntAtual={modIntAtual}
          onAbrirSalvaguarda={abrirSalvaguarda}
          colheitaMacabraDisponivel={colheitaMacabraDisponivel}
          onColheitaMacabraDisponivel={onColheitaMacabraDisponivel}
          disciplinasPsionicasConhecidas={disciplinasPsionicasConhecidas}
          disciplinaPsionicaBloqueadaNoTurno={disciplinaPsionicaBloqueadaNoTurno}
          onDisciplinaPosConjuracaoDisponivel={onDisciplinaPosConjuracaoDisponivel}
          menteAgucadaAtiva={menteAgucada.ativa}
          transeDestrutivoAtiva={transeDestrutivo.ativa}
          temBiocineseAtiva={temBiocineseAtiva}
          menteAgucadaAnotado={menteAgucada.anotado}
          menteAgucadaUsadaNoTurno={menteAgucada.usadaNoTurno}
          onMenteAgucadaTrocada={menteAgucada.onTrocado}
          ataqueBonus={ataqueBonus}
          onUsarAtaqueBonus={usarAtaqueMaoSecundaria}
          cortarAtaque={cortarAtaque}
          onUsarCortar={usarCortarAtaque}
          usosInspiracaoMaximo={usosInspiracaoMaximo}
          usosInspiracaoRestantes={usosInspiracaoRestantes}
          tamanhoDadoInspiracao={tamanhoDadoInspiracao}
          fonteDeInspiracao={fonteDeInspiracao}
          temEspacoDisponivel={temEspacoDisponivel}
          proximoCirculoParaGastar={proximoCirculoParaGastar}
          onUsarInspiracao={usarInspiracaoBardo}
          onRecuperarInspiracaoComEspaco={recuperarInspiracaoComEspaco}
          detalhesAtivo={detalhesAtivo}
          preferenciasPillsMagia={preferenciasPillsMagia}
        />
      </SidePanel>
      <SidePanel
        open={painelAberto === 'reacao'}
        side="bottom"
        title={`${LABELS.reacao.icone} ${LABELS.reacao.nome}`}
        onClose={fecharPainel}
        detalhesAtivo={detalhesAtivo}
        onToggleDetalhes={() => setDetalhesAtivo((v) => !v)}
      >
        <ReacaoPanelContent
          desvantagemForcaDestreza={desvantagemForcaDestreza}
          onEscolher={(nome, desc) => escolherNoPainel('reacao', nome, desc)}
          ataqueOportunidade={ataqueOportunidade}
          armaPrincipalADistancia={ataqueAtual !== null && !ataqueAtual.info.corpoACorpo}
          onAtaqueDeOportunidade={usarAtaqueDeOportunidade}
          onAbrirSalvaguarda={abrirSalvaguarda}
          gastarSlotCirculo={onGastarSlotCirculo}
          espacos={espacos}
          espacosGastosPorCirculo={espacosGastosPorCirculo}
          onCuraDeMagiaAplicada={onCuraDeMagiaAplicada}
          nivel={nivel}
          conjura={conjura}
          magiasReacao={magiasPreparadasReacao}
          modAcertoConjuracao={modAcertoConjuracao}
          resumosPorClasse={resumosPorClasse}
          explicacaoAcertoConjuracao={explicacaoAcertoConjuracao}
          truqueVinculadoAgonizante={truqueVinculadoAgonizante}
          modCarisma={modCarisma}
          truquePotenteAtivo={truquePotenteAtivo}
          evocacaoPotencializadaAtiva={evocacaoPotencializadaAtiva}
          sobrecargaAtiva={sobrecargaAtiva}
          sobrecargaUsosDesdeDescanso={sobrecargaUsosDesdeDescanso}
          onUsarSobrecarga={onUsarSobrecarga}
          onAlterarPv={onAlterarPv}
          onAbrirEscolhaSobrecarga={setEscolhaSobrecarga}
          onAbrirEscolhaDeEfeito={setEscolhaEfeitoGenerica}
          colheitaMacabraDisponivel={colheitaMacabraDisponivel}
          onColheitaMacabraDisponivel={onColheitaMacabraDisponivel}
          disciplinasPsionicasConhecidas={disciplinasPsionicasConhecidas}
          disciplinaPsionicaBloqueadaNoTurno={disciplinaPsionicaBloqueadaNoTurno}
          onDisciplinaPosConjuracaoDisponivel={onDisciplinaPosConjuracaoDisponivel}
          menteAgucadaAtiva={menteAgucada.ativa}
          transeDestrutivoAtiva={transeDestrutivo.ativa}
          temBiocineseAtiva={temBiocineseAtiva}
          menteAgucadaAnotado={menteAgucada.anotado}
          menteAgucadaUsadaNoTurno={menteAgucada.usadaNoTurno}
          onMenteAgucadaTrocada={menteAgucada.onTrocado}
          tipoDanoTrocaTalentoSelvagem={tipoDanoTrocaTalentoSelvagemAtual}
          trocaTipoDeDanoTalentoSelvagemUsadaTurno={trocaTipoDeDanoTalentoSelvagemUsadaTurno}
          onUsarTrocaTipoDeDanoTalentoSelvagem={onUsarTrocaTipoDeDanoTalentoSelvagem}
          detalhesAtivo={detalhesAtivo}
          contraEncantamentoDisponivel={contraEncantamentoDisponivel}
          palavrasDeInterrupcaoDisponivel={palavrasDeInterrupcaoDisponivel}
          usosInspiracaoMaximo={usosInspiracaoMaximo}
          usosInspiracaoRestantes={usosInspiracaoRestantes}
          tamanhoDadoInspiracao={tamanhoDadoInspiracao}
          onUsarInspiracao={onUsarInspiracao}
          resistenciaDaPedraDisponivel={ancestralidadeGiganteEscolhida === 'Resistência da Pedra (Gigante da Pedra)'}
          trovaoDaTempestadeDisponivel={ancestralidadeGiganteEscolhida === 'Trovão da Tempestade (Gigante da Tempestade)'}
          usosAncestralidadeGiganteMaximo={usosAncestralidadeGiganteMaximo}
          usosAncestralidadeGiganteRestantes={usosAncestralidadeGiganteRestantes}
          onUsarAncestralidadeGigante={onUsarAncestralidadeGigante}
          modConstituicaoAtual={modConstituicaoAtual}
          colheitaDosMortosDisponivel={colheitaDosMortosDisponivel}
          personagemEnsanguentado={personagemEnsanguentado}
          opcoesColheitaDosMortos={opcoesColheitaDosMortos}
          onColheitaDosMortos={onColheitaDosMortos}
          mestreDaMorteExplosaoDisponivel={mestreDaMorteDisponivel}
          mestreDaMorteExplosaoLiberada={mestreDaMorteExplosaoLiberada}
          modIntAtual={modIntAtual}
          ramosDaArvoreDisponivel={ramosDaArvoreDisponivel}
          onAbrirRamosDaArvore={abrirRamosDaArvore}
          preferenciasPillsMagia={preferenciasPillsMagia}
          nivelMonge={nivelMonge}
          onAbrirAvisoReacao={abrirAvisoReacao}
          onDefletirAtaques={usarDefletirAtaques}
          esquivaSobrenaturalDisponivel={temEsquivaSobrenaturalLadino(ladino.nivel)}
          onEsquivaSobrenatural={() => {
            setPainelAberto(null);
            setEsquivaSobrenaturalAberta(true);
          }}
          retaliacaoPsiquica={{ disponivel: retaliacaoPsiquica.disponivel, dadosRestantes: retaliacaoPsiquica.dadosRestantes }}
          onRetaliacaoPsiquica={usarRetaliacaoPsiquica}
          campoDeRebatimento={{ disponivel: campoDeRebatimento.disponivel, dadosRestantes: campoDeRebatimento.dadosRestantes }}
          onCampoDeRebatimento={usarCampoDeRebatimento}
          dadosEnergiaPsionica={{
            maximo: conexaoTelepatica.dadosMaximo,
            restantes: conexaoTelepatica.dadosRestantes,
            lados: conexaoTelepatica.lados,
          }}
        />
      </SidePanel>
      {lancarNoInfernoDano !== null && (
        <SalvaguardaDoAlvoModal
          titulo="Lançar no Inferno"
          atributo="Carisma"
          cd={cdConjuracaoClasseAtual}
          explicacaoCd={explicacaoCdConjuracao}
          textoSucesso="evita a magia"
          textoFalha={`${lancarNoInfernoDano} de dano Psíquico (Ínferos não sofrem) + Incapacitado até o final do seu próximo turno`}
          onFechar={() => setLancarNoInfernoDano(null)}
        />
      )}
      {ataqueDeSoproDano !== null && (
        <SalvaguardaDoAlvoModal
          titulo="Ataque de Sopro"
          atributo="Destreza"
          cd={cdAtaqueDeSopro}
          explicacaoCd={explicacaoCdAtaqueDeSopro}
          textoSucesso={`${Math.floor(ataqueDeSoproDano / 2)} de dano ${tipoDanoAtaqueDeSopro ?? '—'} (metade)`}
          textoFalha={`${ataqueDeSoproDano} de dano ${tipoDanoAtaqueDeSopro ?? '—'} (Cone de 4,5m ou Linha de 9m×1,5m, à sua escolha)`}
          onFechar={() => setAtaqueDeSoproDano(null)}
        />
      )}
      {telaSalvaguarda && (
        <SalvaguardaDoAlvoModal
          titulo={telaSalvaguarda.magia.nome}
          atributo={atributoSalvaguarda(telaSalvaguarda.magia)}
          cd={cdSalvaguardaPorClasse.cd}
          explicacaoCd={cdSalvaguardaPorClasse.explicacao}
          textoSucesso={textoSucessoSalvaguarda}
          textoFalha={textoFalhaSalvaguarda}
          aviso={avisoSalvaguardaCompleto}
          acaoSecundaria={
            danoCondicionalSalvaguarda
              ? {
                  label: rotuloBotaoDanoMagia(danoCondicionalSalvaguarda, `🎲 Rolar Dano — ${telaSalvaguarda.magia.danoCondicionalTexto}`),
                  onClick: rolarDanoCondicionalSalvaguarda,
                }
              : null
          }
          semAcaoTexto={telaSalvaguarda.danoRolado === null ? 'Veja a descrição da magia (ⓘ) pro efeito.' : null}
          onFechar={() => setTelaSalvaguarda(null)}
        />
      )}
      {redirecionamentoDefletir && (
        <SalvaguardaDoAlvoModal
          titulo="🛡 Defletir Ataques — redirecionar"
          atributo="Destreza"
          cd={Number(golpeAtordoante.explicacaoCd.total.valor)}
          explicacaoCd={golpeAtordoante.explicacaoCd}
          textoSucesso="nada acontece"
          textoFalha={`${redirecionamentoDefletir.dano} de dano, do mesmo tipo causado pelo ataque (alvo: criatura a até 1,5m se o ataque foi corpo a corpo, ou a até 18m se à distância e sem Cobertura Total)`}
          onFechar={() => setRedirecionamentoDefletir(null)}
        />
      )}
      {retaliacaoPsiquicaPendente && (
        <SalvaguardaDoAlvoModal
          titulo="💫 Retaliação Psíquica"
          atributo="Sabedoria"
          cd={retaliacaoPsiquica.cd}
          explicacaoCd={null}
          textoSucesso={`Reduza ${reducaoRetaliacaoPsiquica(retaliacaoPsiquicaPendente.dadoRolado, retaliacaoPsiquicaPendente.modInt)} do dano recebido.`}
          textoFalha={`Reduza ${reducaoRetaliacaoPsiquica(retaliacaoPsiquicaPendente.dadoRolado, retaliacaoPsiquicaPendente.modInt)} do dano recebido — e o atacante sofre ${reducaoRetaliacaoPsiquica(retaliacaoPsiquicaPendente.dadoRolado, retaliacaoPsiquicaPendente.modInt)} de dano Psíquico.`}
          explicacaoResultado={explicarReducaoRetaliacaoPsiquica(retaliacaoPsiquicaPendente.dadoRolado, retaliacaoPsiquicaPendente.modInt)}
          onFechar={() => setRetaliacaoPsiquicaPendente(null)}
        />
      )}
      {campoDeRebatimentoPendente && (
        <SalvaguardaDoAlvoModal
          titulo="🛡 Campo de Rebatimento"
          atributo="Destreza"
          cd={campoDeRebatimento.cd}
          explicacaoCd={null}
          textoSucesso={`O atacante sofre ${danoCampoDeRebatimentoSucesso(campoDeRebatimentoPendente.dadoRolado, campoDeRebatimentoPendente.modInt)} de dano de Força (metade) — você ganha ${danoCampoDeRebatimentoSucesso(campoDeRebatimentoPendente.dadoRolado, campoDeRebatimentoPendente.modInt)} de PV Temporário.`}
          textoFalha={`O atacante sofre ${danoCampoDeRebatimento(campoDeRebatimentoPendente.dadoRolado, campoDeRebatimentoPendente.modInt)} de dano de Força — você ganha ${danoCampoDeRebatimento(campoDeRebatimentoPendente.dadoRolado, campoDeRebatimentoPendente.modInt)} de PV Temporário.`}
          explicacaoResultado={explicarDanoCampoDeRebatimento(campoDeRebatimentoPendente.dadoRolado, campoDeRebatimentoPendente.modInt)}
          acoesResultado={[
            {
              label: 'Atacante passou',
              onClick: () => {
                onGanharPvTempCampoDeRebatimento(
                  danoCampoDeRebatimentoSucesso(campoDeRebatimentoPendente.dadoRolado, campoDeRebatimentoPendente.modInt),
                );
                setCampoDeRebatimentoPendente(null);
              },
            },
            {
              label: 'Atacante falhou',
              onClick: () => {
                onGanharPvTempCampoDeRebatimento(
                  danoCampoDeRebatimento(campoDeRebatimentoPendente.dadoRolado, campoDeRebatimentoPendente.modInt),
                );
                setCampoDeRebatimentoPendente(null);
              },
            },
          ]}
          onFechar={() => setCampoDeRebatimentoPendente(null)}
        />
      )}
      {modoTorrentePendente && (
        <ModoTorrenteModal
          onEscolher={(modo) => {
            const { comFoco } = modoTorrentePendente;
            setModoTorrentePendente(null);
            modoTorrenteRef.current = modo;
            ativarTorrenteDeGolpes(comFoco);
          }}
          onFechar={() => setModoTorrentePendente(null)}
        />
      )}
      {opcaoAtaqueTorrente && (
        <OpcaoAtaqueTorrenteModal numero={opcaoAtaqueTorrente.numero} total={opcaoAtaqueTorrente.total} onEscolher={escolherOpcaoAtaqueTorrente} />
      )}
      {empurrarImobilizar && (
        <SalvaguardaDoAlvoModal
          titulo={empurrarImobilizar.tipo === 'empurrar' ? TEXTO_EMPURRAR.titulo : textosImobilizar(empurrarImobilizar.cd).titulo}
          atributo={empurrarImobilizar.tipo === 'empurrar' ? TEXTO_EMPURRAR.atributo : textosImobilizar(empurrarImobilizar.cd).atributo}
          cd={empurrarImobilizar.cd}
          explicacaoCd={empurrarImobilizar.explicacao}
          textoSucesso={empurrarImobilizar.tipo === 'empurrar' ? TEXTO_EMPURRAR.sucesso : textosImobilizar(empurrarImobilizar.cd).sucesso}
          textoFalha={empurrarImobilizar.tipo === 'empurrar' ? TEXTO_EMPURRAR.falha : textosImobilizar(empurrarImobilizar.cd).falha}
          aviso={empurrarImobilizar.tipo === 'empurrar' ? TEXTO_EMPURRAR.aviso : textosImobilizar(empurrarImobilizar.cd).aviso}
          onFechar={() => {
            const depois = empurrarImobilizar.aoFechar;
            setEmpurrarImobilizar(null);
            depois?.();
          }}
        />
      )}
      {passoDestrutivoEscolhendo && (
        <ElementoSintoniaModal
          titulo="💥 Passo Destrutivo — escolha o tipo de dano"
          descricao="1 dado de Artes Marciais pra 1 criatura a até 1,5m de onde você entrou. Cada criatura só sofre isso 1x por turno."
          onEscolher={rolarDanoPassoDestrutivo}
          onFechar={() => setPassoDestrutivoEscolhendo(false)}
        />
      )}
      {explosaoEscolhendo && (
        <ElementoSintoniaModal
          titulo="💥 Explosão Elemental — escolha o tipo de dano"
          descricao={`Gasta ${CUSTO_FOCO_EXPLOSAO_ELEMENTAL} Pontos de Foco e a sua Ação. Esfera de 6m de raio a até 36m de você.`}
          onEscolher={usarExplosaoElemental}
          onFechar={() => setExplosaoEscolhendo(false)}
        />
      )}
      {explosaoResultado && (
        <SalvaguardaDoAlvoModal
          titulo={`💥 Explosão Elemental — ${explosaoResultado.elemento}`}
          atributo="Destreza"
          cd={Number(golpeAtordoante.explicacaoCd.total.valor)}
          explicacaoCd={golpeAtordoante.explicacaoCd}
          textoSucesso={`${metadeDoDanoDaExplosao(explosaoResultado.dano)} de dano ${explosaoResultado.elemento} (metade)`}
          textoFalha={`${explosaoResultado.dano} de dano ${explosaoResultado.elemento}`}
          aviso="Cada criatura na Esfera de 6m de raio faz a salvaguarda."
          onFechar={() => setExplosaoResultado(null)}
        />
      )}
      {elementoPendente && (
        <ElementoSintoniaModal
          onEscolher={(elemento) => {
            const depois = elementoPendente.aoFechar;
            setElementoPendente(null);
            setEmpurraoElemental({ elemento, aoFechar: depois });
          }}
          onFechar={() => {
            const depois = elementoPendente.aoFechar;
            setElementoPendente(null);
            depois?.();
          }}
        />
      )}
      {empurraoElemental && (
        <SalvaguardaDoAlvoModal
          titulo={`🌪 Ataques Elementais — ${empurraoElemental.elemento}`}
          atributo="Força"
          cd={Number(golpeAtordoante.explicacaoCd.total.valor)}
          explicacaoCd={golpeAtordoante.explicacaoCd}
          textoSucesso="nada acontece (o dano já é do elemento escolhido)"
          textoFalha={TEXTO_EMPURRAO_ELEMENTAL}
          semAcaoTexto="O empurrão é opcional — feche se não quiser empurrar."
          onFechar={() => {
            const depois = empurraoElemental.aoFechar;
            setEmpurraoElemental(null);
            depois?.();
          }}
        />
      )}
      {golpeAstutoAberto?.efeito.salvaguarda && (
        <SalvaguardaDoAlvoModal
          titulo={golpeAstutoAberto.efeito.nome}
          atributo={golpeAstutoAberto.efeito.salvaguarda.atributo}
          cd={Number(ladino.explicacaoCdGolpeAstuto.total.valor)}
          explicacaoCd={ladino.explicacaoCdGolpeAstuto}
          textoSucesso="nada acontece"
          textoFalha={golpeAstutoAberto.efeito.salvaguarda.falha}
          aviso={golpeAstutoAberto.efeito.salvaguarda.aviso}
          onFechar={fecharGolpeAstuto}
        />
      )}
      {golpeAstutoAberto && !golpeAstutoAberto.efeito.salvaguarda && (
        <AvisoModal titulo={golpeAstutoAberto.efeito.nome} texto={textoRetirada(ladino.deslocamentoM)} onFechar={fecharGolpeAstuto} />
      )}
      {golpeAtordoanteAberto && (
        <SalvaguardaDoAlvoModal
          titulo="💫 Golpe Atordoante"
          atributo="Constituição"
          cd={Number(golpeAtordoante.explicacaoCd.total.valor)}
          explicacaoCd={golpeAtordoante.explicacaoCd}
          textoSucesso="Deslocamento do alvo pela metade até o início do seu próximo turno, e a próxima jogada de ataque contra ele tem Vantagem"
          textoFalha="alvo fica Atordoado até o início do seu próximo turno"
          onFechar={() => {
            const depois = golpeAtordoanteAberto.aoFechar;
            setGolpeAtordoanteAberto(null);
            depois?.();
          }}
        />
      )}
      {impulsoEscolhaAberta && (
        <ImpulsoTelecineticoModal
          dadosRestantes={conexaoTelepatica.dadosRestantes}
          ladosDado={conexaoTelepatica.lados}
          tecnicasTelecineticasDisponivel={tecnicasTelecineticasDisponivel}
          onEscolher={escolherImpulsoTelecinetico}
          onFechar={() => setImpulsoEscolhaAberta(false)}
        />
      )}
      {impulsoAberto && !impulsoEfeitoExtraAberto && (
        <SalvaguardaDoAlvoModal
          titulo="💥 Impulso Telecinético"
          atributo="Força"
          cd={conexaoTelepatica.cdImpulso}
          explicacaoCd={null}
          textoFalha={`empurrado (ou puxado, à sua escolha) ${String(impulsoAberto.distancia).replace('.', ',')} m em linha reta${impulsoAberto.origem === 'energia' ? ' — gasta 1 Dado de Energia Psiônica' : ''}`}
          textoSucesso={impulsoAberto.origem === 'energia' ? 'nada acontece — o Dado de Energia NÃO é gasto' : 'nada acontece'}
          aviso="Alvo: criatura Grande ou menor que você veja a até 9 m. Como o alvo se saiu?"
          acoesResultado={[
            {
              label: 'Inimigo passou',
              onClick: () => setImpulsoAberto(null),
            },
            {
              label: 'Inimigo falhou',
              onClick: () => {
                if (tecnicasTelecineticasDisponivel) {
                  setImpulsoEfeitoExtraAberto(true);
                  return;
                }
                if (impulsoAberto.origem === 'energia') conexaoTelepatica.onGastarDado();
                setImpulsoAberto(null);
              },
            },
          ]}
          onFechar={() => setImpulsoAberto(null)}
        />
      )}
      {impulsoAberto && impulsoEfeitoExtraAberto && (
        <EscolherEfeitoModal
          titulo="💥 Efeito extra (opcional)"
          opcoes={[
            { nome: 'Nenhum', texto: 'Não escolhe efeito extra — só o empurrão/puxão de antes.' },
            { nome: 'Impulso', texto: 'Aumenta a velocidade do alvo em 3 metros até o início do seu próximo turno.' },
            {
              nome: 'Desorientar',
              texto: 'O alvo não consegue fazer Ataques de Oportunidade até o início do seu próximo turno.',
            },
            ...(impulsoAberto.valorDado !== null
              ? [
                  {
                    nome: 'Projétil Telecinético',
                    texto: `Causa ${danoProjetilTelecinetico(impulsoAberto.valorDado)} de dano de Força agora.`,
                  },
                ]
              : []),
          ]}
          onEscolher={finalizarEfeitoTecnicasTelecineticas}
          onFechar={() => finalizarEfeitoTecnicasTelecineticas(['Nenhum'])}
        />
      )}
      {golpeDeEscudoAberto && (
        <SalvaguardaDoAlvoModal
          titulo="Golpe de Escudo"
          atributo="Força"
          cd={cdGolpeDeEscudo}
          explicacaoCd={explicacaoCdGolpeDeEscudo}
          textoSucesso="nada acontece"
          textoFalha="empurra 1,5m ou é derrubado (Caído), à sua escolha"
          onFechar={() => setGolpeDeEscudoAberto(false)}
        />
      )}
      {repudiarInimigosAberto && (
        <SalvaguardaDoAlvoModal
          titulo="Repudiar Inimigos"
          atributo="Sabedoria"
          cd={cdConjuracaoClasseAtual}
          explicacaoCd={explicacaoCdConjuracao}
          textoSucesso="nada acontece"
          textoFalha="fica Amedrontado por 1 minuto (ou até sofrer dano) — só pode mover-se, executar uma ação OU uma Ação Bônus no turno"
          aviso={`Escolha até ${Math.max(1, modCarisma)} criatura(s) à vista, a até 18m.`}
          onFechar={() => setRepudiarInimigosAberto(false)}
        />
      )}
      {ramosDaArvoreAberto && (
        <SalvaguardaDoAlvoModal
          titulo="Ramos da Árvore"
          atributo="Força"
          cd={cdRamosDaArvore}
          explicacaoCd={explicacaoCdRamosDaArvore}
          textoSucesso="nada acontece"
          textoFalha="teleporta pra um espaço desocupado à sua vista a até 1,5m de você (ou o mais próximo à sua vista); você pode reduzir o Deslocamento dele a 0 até o final do turno atual"
          onFechar={() => setRamosDaArvoreAberto(false)}
        />
      )}
      {/* Precisa vir ANTES de AtivarEfeitoModal/EscolherEfeitoModal/
       * SalvaguardaDoAlvoModal no JSX (mesmo z-index base 55 nesses 3
       * — o mais recente no DOM pinta por cima): quando um cartão daqui
       * é tocado, o modal de verdade daquele efeito abre por cima
       * deste popup, que continua montado por baixo. */}
      {listaAoAcertar && (
        <EfeitosAoAcertarModal
          efeitos={listaAoAcertar.efeitos}
          focoRestante={pontosDeFocoRestantes}
          onConfirmar={listaAoAcertar.aoConfirmar}
        />
      )}
      {escolhaFilaAoAcertar && (
        <EscolherProximoEfeitoModal opcoes={escolhaFilaAoAcertar.opcoes} onEscolher={escolhaFilaAoAcertar.aoEscolher} />
      )}
      {tipoDanoJanela && (
        <EscolherEfeitoModal
          titulo="🎯 Qual tipo de dano foi dado?"
          opcoes={tipoDanoJanela.opcoes}
          onEscolher={(nomes) => tipoDanoJanela.aoEscolher(nomes[0])}
          onFechar={() => tipoDanoJanela.aoEscolher(tipoDanoJanela.opcoes[0].nome)}
        />
      )}
      {golpeCondicionalPendente && (
        <AtivarEfeitoModal
          titulo={TEXTOS_GOLPE_CONDICIONAL[golpeCondicionalPendente].titulo}
          textoEfeito={TEXTOS_GOLPE_CONDICIONAL[golpeCondicionalPendente].textoEfeito}
          restricaoTexto="Este efeito só pode ser usado uma vez por turno."
          onAtivar={ativarGolpeCondicional}
          onNaoUsar={() => {
            setGolpeCondicionalPendente(null);
            continuarFilaDoGolpeCondicional();
          }}
        />
      )}
      {raizesDevastadorasEscolhaAberta && (
        <EscolherEfeitoModal
          titulo="🌳 Raízes Devastadoras"
          opcoes={[
            { nome: 'Derrubar', texto: 'Salvaguarda de Constituição — falha: fica com a condição Caído.' },
            { nome: 'Empurrar', texto: 'Automático — empurra o alvo (Grande ou menor) até 3m pra longe de você.' },
          ]}
          onEscolher={escolherRaizesDevastadoras}
          onFechar={() => {
            setRaizesDevastadorasEscolhaAberta(false);
            continuarFilaDasRaizes();
          }}
        />
      )}
      {raizesDevastadorasSalvaguardaAberta && (
        <SalvaguardaDoAlvoModal
          titulo="Raízes Devastadoras — Derrubar"
          atributo="Constituição"
          cd={cdRaizesDevastadoras}
          explicacaoCd={explicacaoCdRaizesDevastadoras}
          textoSucesso="nada acontece"
          textoFalha="fica com a condição Caído"
          onFechar={() => {
            setRaizesDevastadorasSalvaguardaAberta(false);
            setFeedback(`🌳 Raízes Devastadoras — Derrubar: CD ${cdRaizesDevastadoras} informada ao Mestre (Constituição).`);
            continuarFilaDasRaizes();
          }}
        />
      )}
    </div>
  );
}
