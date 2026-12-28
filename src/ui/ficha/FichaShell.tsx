import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import iconeMochilaTab from '../../assets/icones-tabbar/icone-mochila.webp';
import iconeMagiasTab from '../../assets/icones-tabbar/icone-magias.webp';
import iconeCombateTab from '../../assets/icones-tabbar/icone-combate.webp';
import iconeAtributosTab from '../../assets/icones-tabbar/icone-atributos.webp';
import iconePerfilTab from '../../assets/icones-tabbar/icone-perfil.webp';
import iconePetsTab from '../../assets/icones-tabbar/icone-pets.webp';
import { armazenamentoPersonagens, type PersonagemSalvo } from '../../core/armazenamentoPersonagens';
import { garantirPersonagemDemo, ID_PERSONAGEM_DEMO } from '../../core/personagemDemo';
import { useColapsavel } from '../hooks/useColapsavel';
import { useHouseRules } from './hooks/useHouseRules';
import { useTemaApp } from './hooks/useTemaApp';
import { usePreferenciasPillsMagia } from './hooks/usePreferenciasPillsMagia';
import { useAutosavePersonagem } from './hooks/useAutosavePersonagem';
import { recursoContado, recursoFlagUnica } from './hooks/recursoGasto';
import {
  caracteristicasDeSubclasse,
  contextosDasClasses,
  detalheDaCaracteristica,
  donaDaCaracteristica,
  donaDaCaracteristicaDeSubclasse,
  maiorNumeroDeAtaques,
  repeticoesDaCaracteristica,
  temCaracteristica,
} from '../../core/caracteristicasDoPersonagem';
import { useMagiasEConjuracao } from './hooks/useMagiasEConjuracao';
import {
  bonusProficiencia,
  calcularAtributosFinais,
  calcularCAEquipado,
  calcularIniciativa,
  calcularPercepcaoPassiva,
  calcularPericias,
  calcularSalvaguardas,
  calcularProficienciasFerramenta,
  calcularPvMaximoNivel1,
  bonusPvPorNivelDaEspecie,
  bonusPvPorNivelDoTalento,
  rotulosBonusPvPorNivel,
  classeDaSelecao,
  efeitoMecanicoDoTalento,
  explicarCAEquipado,
  explicarIniciativa,
  explicarPercepcaoPassiva,
  explicarPvMaximo,
  periciasProficientes,
} from '../../core/calculoPersonagem';
import { aumentarAtributos, modificador, valorFinalAtributo, type WizardSelection } from '../../core/personagem';
import { atributosResilienteEscolhidos } from '../../core/talentoAtributo';
import { atributosOrdem, type Atributo } from '../../data/wizardFixtures';
import {
  classesDoPersonagem,
  nivelTotalPersonagem,
  opcoesLevelUp,
  deveEscolherClasseNoLevelUp,
  type PersonagemClasse,
} from '../../core/multiclasse';
import { classes as catalogoClasses } from '../../data/rulesets/dnd2024/classes';
import EscolherClasseLevelUp, { type ResultadoEscolhaClasseLevelUp } from './levelup/EscolherClasseLevelUp';
import {
  bonusCapacidadeMochilas,
  calcularCapacidadeMaxima,
  calcularItensIniciais,
  criarItemManual,
  explicarCapacidadeMaxima,
  type ItemMochila,
} from '../../core/mochila';
import {
  criarPet,
  alterarPvPet as alterarPvPetPuro,
  pvMaxEfetivoPet,
  comBonusExtra,
  ganharPvTemporarioPet,
  type Pet,
  type AjustesPet,
} from '../../core/pets';
import { criaturas } from '../../data/rulesets/dnd2024/criaturas';
import {
  bonusLegiaoDosMortos,
  petsMortoVivo,
} from '../../core/necromante';
import {
  alternarDuasMaosVersatil,
  desequiparItem as desequiparItemPuro,
  equiparNoSlot,
  resumoEquipado,
  type SlotEquipamento,
} from '../../core/equipamento';
import { ataqueDeOportunidade, ataqueAtual, ataqueBonusMaoSecundaria, ataqueDesarmado } from '../../core/ataque';
import { armas } from '../../data/rulesets/dnd2024/armas';
import { explicarCdGolpeDeEscudo } from '../../core/golpeDeEscudo';
import { temElusivoLadino, temMenteEscorregadiaLadino, temTalentoConfiavelLadino } from '../../core/ladino';
import { temEvasao } from '../../core/evasao';
import { explicarCdGolpeAstuto, NOME_KIT_DE_VENENO } from '../../core/golpeAstuto';
import type { EstadoMiraFirme } from '../../core/ladino';
import { calcularDeslocamento, deslocamentoDaEspecie, estaEquipado, forcaMinimaDaArmadura, formatarMetros } from '../../core/deslocamento';
import { resistenciaApiceValida, temApiceElemental } from '../../core/apiceElemental';
import { CUSTO_FOCO_SINTONIA_ELEMENTAL, podeAtivarSintoniaElemental, temSintoniaElemental } from '../../core/sintoniaElemental';
import { CUSTO_FOCO_DEFESA_SUPERIOR, podeAtivarDefesaSuperior, temDefesaSuperior } from '../../core/defesaSuperior';
import { podeAtivarDefesaPsionica, temDefesaPsionica } from '../../core/defesaPsionica';
import { podeAtivarTranseDestrutivo } from '../../core/transeDestrutivo';
import { podeAtivarMenteAgucada, temMenteAgucada } from '../../core/menteAgucada';
import { podeAtivarRetaliacaoPsiquica, temRetaliacaoPsiquica } from '../../core/retaliacaoPsiquica';
import { podeAtivarCampoDeRebatimento } from '../../core/campoDeRebatimento';
import { podeUsarRestauracaoPsionica, temRestauracaoPsionica } from '../../core/restauracaoPsionica';
import { temSurtoPsionico } from '../../core/surtoPsionico';
import { maximoDadosDeVidaForcaVital, temForcaVitalIncandescente } from '../../core/forcaVitalIncandescente';
import type { DisciplinaPosConjuracaoPendente } from '../../core/conjurarMagia';
import { rolarDadoDeEnergiaPsionica } from '../roll/rolarDadoDeEnergiaPsionica';
import { ofertaMenteAgucada } from '../roll/ofertaMenteAgucada';
import { podeRerolarSalvaguardaComFoco, temSobreviventeDisciplinado } from '../../core/sobreviventeDisciplinado';
import { explicarCdGolpeAtordoante } from '../../core/golpeAtordoante';
import { explicarCdRamosDaArvore } from '../../core/ramosDaArvore';
import { explicarCdRaizesDevastadoras } from '../../core/raizesDevastadoras';
import { alternarSintonizacao } from '../../core/sintonizacao';
import { armaDePactoAtual, vincularArmaDePacto, desvincularArmaDePacto, ataqueExtraDoPactoDaLamina } from '../../core/pactoDaLamina';
import { armasParaMaestria as listarArmasParaMaestria, armasElegiveisParaMaestriaExtra, trocasDeMaestriaPorDescanso } from '../../core/maestriaArma';
import { usoDaConexaoTelepatica } from '../../core/conexaoTelepatica';
import {
  disciplinaParaRolagem,
  podeUsarDisciplina,
  registrarUsoDeDisciplina,
  rolagemTemLimiteDeTurno,
  algumaDisciplinaComumUsadaNoTurno,
} from '../../core/disciplinasPsionicas';
import {
  bonusAperfeicoamentoDePrecognicao,
  reducaoInsinuacaoDoId,
  pvTemporarioBioRetorno,
  danoPensamentosDestrutivos,
} from '../../core/disciplinasConjuracao';
import DisciplinaPosConjuracaoModal from '../components/DisciplinaPosConjuracaoModal';
import InfoTexto from '../components/InfoTexto';
import { ladosDadoEnergiaPsionica, quantidadeDadosEnergiaPsionica, quantidadeRecuperarFolego, quantidadeFuria, bonusDanoFuria, quantidadeCanalizarDivindade, quantidadeMaosConsagradas, quantidadePontosDeFoco, bonusMovimentoSemArmadura, ladosDadoArtesMarciais, temAuraDeProtecao } from '../../core/recursosClasse';
import { condicoesDisponiveisMaosConsagradas, custoTotalMaosConsagradas } from '../../core/maosConsagradas';
import { bonusArmaSagrada, armaElegivelParaArmaSagrada } from '../../core/armaSagrada';
import { danoResplendorSagrado } from '../../core/resplendorSagrado';
import { type MagiaGratisDeInvocacao } from '../../core/invocacoesMagiaGratis';
import { aplicarAlteracaoPv, ganharPvTemporario } from '../../core/pvTemporario';
import { deveAplicarVigorImplacavel } from '../../core/vigorImplacavel';
import { deveOferecerFuriaImplacavel, cdFuriaImplacavel, pvFuriaImplacavel } from '../../core/furiaImplacavel';
import { aplicarCampeaoPrimitivo } from '../../core/campeaoPrimitivo';
import { ajustarPvMaximoPorMudancaDeCon } from '../../core/pvRetroativo';
import { tipoDanoSubescolha, opcoesEscolhaReutilizavel } from '../../core/especieSubescolha';
import { dadosAtaqueDeSopro, explicarCdAtaqueDeSopro } from '../../core/ataqueDeSopro';
import { valorBencaoDoTenebroso } from '../../core/bencaoDoTenebroso';
import {
  CHAVE_RITUAL_RAPIDO,
  type MagiaGratisDeTalentoGeral,
} from '../../core/magiaTalentoGeral';
import { talentos, type Talento } from '../../data/rulesets/dnd2024/talentos';
import { resumoConjuracaoDeTalento } from '../../core/conjuracaoDeTalento';
import {
  tipoDanoTrocaTalentoSelvagem,
  acaoVantagemTalentoSelvagem,
  testeBonificadoTalentoSelvagem,
  temBiocinese,
  temSussurradorMental,
} from '../../core/talentosSelvagens';
import { temPerfurador } from '../../core/rerollDanoTalento';
import { usosSorteDoTenebroso } from '../../core/sorteDoTenebroso';
import { armaduraSemTreinamentoEquipada } from '../../core/proficienciaArmadura';
import { useRoll } from '../roll/RollContext';
import { sortearLevelUpRapido } from '../../core/levelUpAleatorio';
import { podeLevelUpPorXp, proximoMarcoXp } from '../../core/experiencia';
import {
  espacosDeMagiaAtivos,
  modAcertoConjuracao as calcularModAcertoConjuracao,
  resumoConjuracao as calcularResumoConjuracao,
  explicarModAcertoConjuracao,
  explicarCdConjuracao,
  magiasDisponiveisParaPreparar,
  poolDescobertasMagicas,
  nomesDeMagiasConhecidas,
  marcarClasseDasEscolhas,
  trocaUmaMagiaPorDescanso,
  normalizarMagiasConhecidas,
  deficitTruques,
  deficitMagiasPreparadas,
  type MagiaConhecida,
} from '../../core/magiasPersonagem';
import { usosInspiracaoMaximo, dadoInspiracao, fonteDeInspiracaoDesbloqueada } from '../../core/inspiracaoBardo';
import { caracteristicaDesbloqueada } from '../../core/levelUp';
import { orcamentoRecuperacaoArcana, podeUsarRecuperacaoArcana } from '../../core/recuperacaoArcana';
import { ID_CARACTERISTICA_CLASSE } from '../../data/rulesets/dnd2024/idsCaracteristicasClasse';
import { estilosDeLuta } from '../../data/rulesets/dnd2024/estilosDeLuta';
import { armaduras } from '../../data/rulesets/dnd2024/armaduras';
import { origens } from '../../data/rulesets/dnd2024/origens';
import { especies } from '../../data/rulesets/dnd2024/especies';
import { magiasDaClasse } from '../../data/rulesets/dnd2024/magias';
import AvatarMenu from './AvatarMenu';
import BotaoTema from '../components/BotaoTema';
import styles from './FichaShell.module.css';
import AtributosTab from './tabs/AtributosTab';
import PerfilTab from './tabs/PerfilTab';
import MochilaTab from './tabs/MochilaTab';
import MagiasTab from './tabs/MagiasTab';
import CombatTab, { type EstadoRecurso, type RecursoTurno } from './tabs/CombatTab';
import PetsTab from './tabs/PetsTab';
import AjustarPetShell from './pets/AjustarPetShell';
import ColheitaMacabraModal from '../components/ColheitaMacabraModal';
import AvisoModal from './combat/AvisoModal';
import FuriaImplacavelModal from '../components/FuriaImplacavelModal';
import Dice3dFab from './dice3d/Dice3dFab';
import DescansoFab from './DescansoFab';
import { montarRecursosVisiveis } from '../../core/recursosVisiveis';
import { normalizarMoedas, type Moedas } from '../../core/moedas';
import DadosDeVidaModal from './DadosDeVidaModal';
import { reservaDeDadosDeVida, totalDeDadosRestantes } from '../../core/dadosDeVida';
import LevelUpShell, { type PersonagemNivel } from './levelup/LevelUpShell';
import CompletarMagiasShell from './levelup/CompletarMagiasShell';
import LivroDasSombrasShell from './levelup/LivroDasSombrasShell';
import MemorizarMagiaShell from './levelup/MemorizarMagiaShell';
import RecuperacaoArcanaShell from './levelup/RecuperacaoArcanaShell';
import MaestriaDeMagiasTrocaShell from './levelup/MaestriaDeMagiasTrocaShell';
import DescansoOverlay, { type FaseDescanso, type TipoDescanso } from './DescansoOverlay';
import XpShell from './XpShell';

type TabName = 'atributos' | 'perfil' | 'mochila' | 'magias' | 'combat' | 'pets';

/** 1 pergunta Sim/Não possível no Descanso Longo — cada classe nova
 * que ganhar uma entra aqui com seu próprio `tipo` (ver
 * `aoFadeInCompleto`, onde a fila é montada e ordenada por `classe`). */
type TipoPerguntaDescansoLongo = 'mago-redefinir' | 'mago-maestria' | 'trocarUma';
interface PerguntaDescansoLongo {
  tipo: TipoPerguntaDescansoLongo;
  /** Nome da classe dona desta pergunta — é só por isto que a fila é
   * ordenada (`localeCompare`, alfabético), pedido do Osmar (2026-10).
   * Pra `'trocarUma'`, a classe real (Paladino hoje, mas poderia ser
   * outra com Padrão B de troca amanhã). */
  classe: string;
}

/** Qual fase do `DescansoOverlay`/`FichaShell` mostra esta pergunta —
 * `'mago-redefinir'` e `'trocarUma'` usam a MESMA pergunta na tela
 * ("Quer alterar suas magias preparadas?"), só a tela de escolha que
 * abre no "Sim" é diferente (ver `descansoEmAndamento.filaPerguntas`
 * no render de `'escolhendoMagias'`). */
function faseDaPerguntaDescansoLongo(tipo: TipoPerguntaDescansoLongo): FaseDescanso {
  return tipo === 'mago-maestria' ? 'perguntaMaestriaTroca' : 'perguntaRedefinir';
}

/** `img` = arte própria (webp) em vez de emoji — nesse caso a aba não mostra
 * o texto do `label` embaixo, só o ícone (pedido do Osmar, 2026-09: as artes
 * já são reconhecíveis sozinhas, o texto ficava redundante). `label` continua
 * existindo pra acessibilidade (título/alt), só não é exibido na tela. */
const TABS: { id: TabName; label: string; icon: string; img?: string }[] = [
  { id: 'atributos', label: 'Atributos', icon: '🧬', img: iconeAtributosTab },
  { id: 'perfil', label: 'Perfil', icon: '👤', img: iconePerfilTab },
  { id: 'mochila', label: 'Mochila', icon: '🎒', img: iconeMochilaTab },
  { id: 'magias', label: 'Magias', icon: '📖', img: iconeMagiasTab },
  { id: 'combat', label: 'Combate', icon: '⚔', img: iconeCombateTab },
  { id: 'pets', label: 'Pets', icon: '🐾', img: iconePetsTab },
];

const turnoInicial: Record<RecursoTurno, EstadoRecurso> = {
  acao: 'disponivel',
  bonus: 'disponivel',
  reacao: 'disponivel',
};

/** Duração do efeito de Cura (ver `dispararEfeitoCura`) — mesma
 * constante escrita no CSS via `style` inline (`--duracao-cura`),
 * nunca duplicada separadamente (padrão de duração sincronizada, ver
 * DECISOES-COMBATE.md). */
const DURACAO_CURA_MS = 2000;

/** Partículas "+" do efeito de Cura — mesma técnica de
 * `PARTICULAS_FURIA` (`CombatTab.tsx`), mas só nascendo da BASE da
 * tela e subindo (`dy` sempre negativo), não vindo das 4 bordas.
 * Lista fixa (decoração, não precisa variar entre renders); soma de
 * `delay` + `duration` de cada uma fica dentro de `DURACAO_CURA_MS`,
 * pra nenhuma ficar cortada no meio quando o efeito some. */
const PARTICULAS_CURA: { left: string; dy: string; delay: string; duration: string }[] = [
  { left: '10%', dy: '-160px', delay: '0s', duration: '1.6s' },
  { left: '25%', dy: '-190px', delay: '0.15s', duration: '1.4s' },
  { left: '40%', dy: '-150px', delay: '0.3s', duration: '1.7s' },
  { left: '55%', dy: '-200px', delay: '0.05s', duration: '1.5s' },
  { left: '70%', dy: '-170px', delay: '0.25s', duration: '1.6s' },
  { left: '85%', dy: '-185px', delay: '0.1s', duration: '1.5s' },
];

export default function FichaShell() {
  const navigate = useNavigate();
  const { id } = useParams();
  const personagemSalvo = id === ID_PERSONAGEM_DEMO ? garantirPersonagemDemo() : id ? armazenamentoPersonagens.buscar(id) : null;

  if (!personagemSalvo) {
    return (
      <div className={styles.screen}>
        <div className={styles.header}>
          <span className="back" onClick={() => navigate('/lista')}>
            ←
          </span>
          <div className={styles.name}>Personagem não encontrado</div>
        </div>
        <div className="label" style={{ padding: 16 }}>
          Esse personagem não existe (ou foi salvo num navegador diferente — o armazenamento hoje é só local,
          nuvem entra mais pra frente). Volte pra lista e escolha outro.
        </div>
      </div>
    );
  }

  return <FichaConteudo personagemSalvo={personagemSalvo} />;
}

function FichaConteudo({ personagemSalvo }: { personagemSalvo: PersonagemSalvo }) {
  const navigate = useNavigate();
  const {
    registrarBonusExtra,
    registrarSorte,
    registrarInspiracaoHeroica,
    registrarSortudo,
    registrarDadoPsionico,
    registrarSurtoPsionico,
    registrarForcaVitalIncandescente,
    registrarTranseDestrutivo,
    registrarBiocinese,
    registrarSobreviventeDisciplinado,
    registrarForcaIndomavel,
    registrarTalentoConfiavel,
    estado: rollEmAndamento,
    rolarD20,
    rolarDados,
  } = useRoll();
  const [selecao, setSelecao] = useState<WizardSelection>(personagemSalvo.selecao);

  // Multiclasse — `classesAtual` é a fonte de verdade de nível por
  // classe. `classeAtivaNome` (Entrega 5f, ver EmDev.md) NÃO é mais um
  // seletor visível/controlado pelo jogador (o pill sumiu) — é só uma
  // âncora interna pra "alguma classe conjuradora primária" (rotula o
  // pool PRINCIPAL de Espaços de Magia; o pool da(s) OUTRA(s)
  // classe(s) já aparece do lado, via `ponte` — Entrega 5b). Toda
  // tela que mostra info de UMA classe específica (Perfil, resumo de
  // CD/Ataque, características de Mago/Bruxo, deficit de Truques/
  // Magias, Level Up) já itera `classesAtual` inteiro, sem depender
  // mais disso. Bug real corrigido de passagem: sempre pegar
  // `classesAtual[0]` quebrava a aba Magias inteira quando a 1ª
  // classe não conjura (ex.: Bárbaro/Bardo/Bruxo) — agora prefere a
  // 1ª classe do personagem que TEM recurso de conjuração própria
  // (Espaços de Magia ou Magias Preparadas), só cai pra
  // `classesAtual[0]` se nenhuma conjurar.
  const [classesAtual, setClassesAtual] = useState<PersonagemClasse[]>(() => classesDoPersonagem(personagemSalvo));
  const classeAtivaNome =
    classesAtual.find((c) => {
      const obj = catalogoClasses.find((cc) => cc.nome === c.classe);
      return obj?.recursos.some((r) => r.nome.includes('Espaços de Magia') || r.nome.includes('Magias Preparadas')) ?? false;
    })?.classe ??
    classesAtual[0]?.classe ??
    '';
  const classeAtivaEntry = classesAtual.find((c) => c.classe === classeAtivaNome);
  const nivelTotalAtual = nivelTotalPersonagem(classesAtual);

  const classe = catalogoClasses.find((c) => c.nome === classeAtivaNome) ?? classeDaSelecao(selecao);
  // TODAS as classes do personagem já resolvidas (classe + nível NELA + subclasse): característica de classe/subclasse
  // é achada por ID em qualquer uma delas (`core/caracteristicasDoPersonagem.ts`), nunca só na classe em foco.
  const classesCtx = contextosDasClasses(classesAtual, catalogoClasses);
  // Proficiência de arma/armadura NÃO segue a classe ativa (pill de
  // exibição) — segue "classe original" (a primeira, com o pacote de
  // nível 1 completo, sempre `classesAtual[0]`) + qualquer OUTRA classe
  // multiclassada depois dela (pacote reduzido, SDD Multiclasse seção
  // 6) — mesmo que o jogador esteja com a classe original "em foco" ou
  // não. Sem essa distinção, trocar a pill pra classe nova faria o
  // personagem "perder" proficiência de arma/armadura que ele já tinha
  // de verdade desde o nível 1.
  const classeOriginalNome = classesAtual[0]?.classe;
  const classeOriginal = catalogoClasses.find((c) => c.nome === classeOriginalNome) ?? classe;
  const classesMulticlassadasNomes = classesAtual.filter((c) => c.classe !== classeOriginalNome).map((c) => c.classe);
  const conValor = selecao.atributos.CON;
  /** Campeão Primitivo (Bárbaro nível 20) — checa TODAS as classes do
   * personagem (não só a ativa/original), já que a característica
   * afeta Força/Constituição do personagem inteiro, não só da classe
   * em foco. Ver `core/campeaoPrimitivo.ts`. */
  const temCampeaoPrimitivo = classesAtual.some((c) => {
    const classeCatalogo = catalogoClasses.find((cc) => cc.nome === c.classe);
    return classeCatalogo ? caracteristicaDesbloqueada(classeCatalogo, ID_CARACTERISTICA_CLASSE.campeaoPrimitivo, c.nivel) !== null : false;
  });

  /** Corpo e Mente (Monge nível 20) — mesma lógica: checa todas as classes. */
  const temCorpoEMente = classesAtual.some((c) => {
    const classeCatalogo = catalogoClasses.find((cc) => cc.nome === c.classe);
    return classeCatalogo ? caracteristicaDesbloqueada(classeCatalogo, ID_CARACTERISTICA_CLASSE.corpoEMente, c.nivel) !== null : false;
  });
  const capstonesAtributo = { campeaoPrimitivo: temCampeaoPrimitivo, corpoEMente: temCorpoEMente };

  /** Recuperação Arcana (Mago nível 1) — mesma lógica de
   * `temCampeaoPrimitivo`: checa TODAS as classes (Mago pode não ser a
   * ativa numa Multiclasse) e guarda a classe/nível pra ler o pool de
   * espaços certo no Descanso Curto (`aoFadeInCompleto`). */
  const classeComRecuperacaoArcana = classesAtual.find((c) => {
    const classeCatalogo = catalogoClasses.find((cc) => cc.nome === c.classe);
    return classeCatalogo ? caracteristicaDesbloqueada(classeCatalogo, 'Recuperação Arcana', c.nivel) !== null : false;
  });

  /** Classe do personagem com Padrão B de troca (Paladino — 1 magia por
   * Descanso Longo, `DECISOES-CLASSES.md` "Casters") — `undefined` se
   * nenhuma. Com outras classes de pergunta própria (Mago) na mesma
   * ficha, as perguntas encadeiam em ordem alfabética de classe — ver
   * `aoFadeInCompleto`/`descansoEmAndamento.filaPerguntas`. */
  const classeComTrocaDeUmaMagia = classesAtual.find((c) =>
    trocaUmaMagiaPorDescanso(catalogoClasses.find((cc) => cc.nome === c.classe) ?? null),
  );
  const classeObjTrocaDeUmaMagia = classeComTrocaDeUmaMagia
    ? (catalogoClasses.find((cc) => cc.nome === classeComTrocaDeUmaMagia.classe) ?? null)
    : null;

  const [tab, setTab] = useState<TabName>('atributos');
  const [pvMax, setPvMax] = useState(personagemSalvo.pvMax ?? calcularPvMaximoNivel1(selecao) ?? personagemSalvo.pvAtual);
  const [estiloDeLutaAtivo, setEstiloDeLutaAtivo] = useState<string | null>(
    personagemSalvo.estiloDeLutaAtual ?? selecao.estiloDeLutaEscolhido,
  );
  const [periciasMulticlasseAtuais, setPericiasMulticlasseAtuais] = useState<string[]>(
    personagemSalvo.periciasMulticlasseAtual ?? [],
  );
  const [ferramentasMulticlasseAtuais, setFerramentasMulticlasseAtuais] = useState<string[]>(
    personagemSalvo.ferramentasMulticlasseAtual ?? [],
  );
  const [escolhendoClasseLevelUp, setEscolhendoClasseLevelUp] = useState(false);
  // Entrega 5e (Multiclasse, ver EmDev.md) — qual classe o Level Up
  // (interativo OU o raio de teste) afeta agora. Antes disso, era
  // sempre "a classe ativa no pill"; sem pill, `EscolherClasseLevelUp`
  // (quando há ambiguidade de verdade) ou a única opção possível
  // (quando não há) decide e guarda aqui — nunca mais um efeito
  // colateral de qual botão estava selecionado.
  const [classeParaLevelUp, setClasseParaLevelUp] = useState<string | null>(null);
  // Objeto derivado (não é state) — nível/subclasse vêm da classe ATIVA
  // (`classeAtivaEntry`); PV máximo/mod. CON/bônus fixo por nível são
  // do personagem inteiro, iguais pra qualquer classe em foco.
  const personagem: PersonagemNivel = {
    nivel: classeAtivaEntry?.nivel ?? 0,
    pvMax,
    dadoVida: classe?.dadoDeVida ?? 'd8',
    conMod: conValor !== null ? modificador(conValor) : 0,
    subclasse: classeAtivaEntry?.subclasse ?? null,
    estiloDeLuta: estiloDeLutaAtivo,
    bonusPvPorNivel: bonusPvPorNivelDaEspecie(selecao) + bonusPvPorNivelDoTalento(selecao),
    bonusPvPorNivelLabel: rotulosBonusPvPorNivel(selecao).join(' + '),
  };
  /** Mesma forma de `personagem`, mas pra QUALQUER classe (Entrega 5e)
   * — usado só pelo Level Up (interativo e o raio de teste), que
   * precisa do nível/subclasse da classe ESCOLHIDA pra subir, não da
   * classe "em foco" na ficha (conceito que nem existe mais, ver 5f). */
  function personagemNivelDaClasse(classeNome: string): PersonagemNivel {
    const entry = classesAtual.find((c) => c.classe === classeNome);
    const classeObj = catalogoClasses.find((c) => c.nome === classeNome);
    return {
      nivel: entry?.nivel ?? 0,
      pvMax,
      dadoVida: classeObj?.dadoDeVida ?? 'd8',
      conMod: conValor !== null ? modificador(conValor) : 0,
      subclasse: entry?.subclasse ?? null,
      estiloDeLuta: estiloDeLutaAtivo,
      bonusPvPorNivel: bonusPvPorNivelDaEspecie(selecao) + bonusPvPorNivelDoTalento(selecao),
      bonusPvPorNivelLabel: rotulosBonusPvPorNivel(selecao).join(' + '),
    };
  }
  const classeParaLevelUpObj = classeParaLevelUp ? catalogoClasses.find((c) => c.nome === classeParaLevelUp) ?? null : null;
  const personagemParaLevelUp = classeParaLevelUp ? personagemNivelDaClasse(classeParaLevelUp) : personagem;
  const [pvAtual, setPvAtual] = useState(personagemSalvo.pvAtual);
  const [pvTemporario, setPvTemporario] = useState(personagemSalvo.pvTemporarioAtual ?? 0);
  /** Efeito de Cura (ver `dispararEfeitoCura`/`onCuraDeMagiaAplicada`)
   * — `useState(false)` + `setTimeout`, mesmo padrão da "piscada" de
   * Fim de Turno (`CombatTab.tsx`), não um toggle contínuo. */
  const [curaEfeitoAtivo, setCuraEfeitoAtivo] = useState(false);
  const [maestriaArma, setMaestriaArma] = useState<string[]>(personagemSalvo.maestriaArmaAtual ?? selecao.maestriaArmaEscolhida);
  // MagiaConhecida[] (marcado com a classe que concedeu, ver
  // sdd/sdd-multiclasse-truques-magias.md) — `normalizarMagiasConhecidas`
  // migra sozinho o formato antigo (personagem salvo antes desta
  // entrega, `string[]` sem marca). Personagem novo/criação (ainda sem
  // `truquesAtual` salvo) sempre tem 1 classe só (`selecao.classe`),
  // então marcar tudo com ela é sempre certo, sem precisar de palpite.
  const classeDaCriacao = classesAtual[0]?.classe ?? '';
  const [truquesAtuais, setTruquesAtuais] = useState<MagiaConhecida[]>(() =>
    personagemSalvo.truquesAtual
      ? normalizarMagiasConhecidas(personagemSalvo.truquesAtual, classesAtual)
      : selecao.truquesEscolhidos.map((nome) => ({ nome, classe: classeDaCriacao })),
  );
  const [magiasPreparadasAtuais, setMagiasPreparadasAtuais] = useState<MagiaConhecida[]>(() =>
    personagemSalvo.magiasPreparadasAtual
      ? normalizarMagiasConhecidas(personagemSalvo.magiasPreparadasAtual, classesAtual)
      : selecao.magiasPreparadasEscolhidas.map((nome) => ({ nome, classe: classeDaCriacao })),
  );
  const [livroDeMagiasAtuais, setLivroDeMagiasAtuais] = useState<string[]>(
    personagemSalvo.livroDeMagiasAtual ?? selecao.livroDeMagiasEscolhido,
  );
  const [invocacoesMisticasAtuais, setInvocacoesMisticasAtuais] = useState<string[]>(
    personagemSalvo.invocacoesMisticasAtual ?? selecao.invocacoesMisticasEscolhidas,
  );
  // Disciplinas Psiônicas (Psiônico, UA) — ver core/disciplinasPsionicas.ts.
  const [disciplinasPsionicasAtuais, setDisciplinasPsionicasAtuais] = useState<string[]>(
    personagemSalvo.disciplinasPsionicasAtual ?? selecao.disciplinasPsionicasEscolhidas ?? [],
  );
  /** Truque vinculado a cada Invocação Mística que exige essa escolha
   * (Explosão Agonizante/Repulsiva) — chave = id da invocação, valor =
   * NOME do truque. Escolhido numa tela própria do Level Up, logo
   * depois de Invocações Místicas (ver `core/invocacoesMisticas.ts`,
   * `INVOCACOES_COM_VINCULO_TRUQUE`). */
  const [invocacoesTruqueVinculado, setInvocacoesTruqueVinculado] = useState<Record<string, string>>(
    personagemSalvo.invocacoesTruqueVinculado ?? {},
  );
  const [periciasEspecialistaAtuais, setPericiasEspecialistaAtuais] = useState<string[]>(
    personagemSalvo.periciasEspecialistaAtual ?? [],
  );
  const [periciasSubclasseBonusAtuais, setPericiasSubclasseBonusAtuais] = useState<string[]>(
    personagemSalvo.periciasSubclasseBonusAtual ?? [],
  );
  const [periciasTalentoGeralAtuais, setPericiasTalentoGeralAtuais] = useState<string[]>(
    personagemSalvo.periciasTalentoGeralAtual ?? [],
  );
  const [magiasDescobertasMagicasAtuais, setMagiasDescobertasMagicasAtuais] = useState<string[]>(
    personagemSalvo.magiasDescobertasMagicasAtual ?? [],
  );
  const [livroDasSombrasAtuais, setLivroDasSombrasAtuais] = useState<string[]>(
    personagemSalvo.livroDasSombrasAtual ?? [...selecao.livroDasSombrasTruques, ...selecao.livroDasSombrasMagias],
  );
  const [livroDasSombrasGasto, setLivroDasSombrasGasto] = useState<boolean>(personagemSalvo.livroDasSombrasGasto ?? false);
  /** "Memorizar Magia" (Mago, nível 5+) — 1x por Descanso Curto, reseta
   * em `descansoCurto`/`descansoLongo` (mesmo padrão de Livro das
   * Sombras — reseta nos dois, não só num). */
  const [memorizarMagiaGasta, setMemorizarMagiaGasta] = useState<boolean>(personagemSalvo.memorizarMagiaGasta ?? false);
  const [magiasGratisGastas, setMagiasGratisGastas] = useState<string[]>(
    personagemSalvo.magiasGratisInvocacoesGastas ?? [],
  );
  const [talentosGeraisAtuais, setTalentosGeraisAtuais] = useState<string[]>(personagemSalvo.talentosGeraisAtual ?? []);
  // Escolha de magia por escola restrita (Tocado pela Sombra/Fadas) —
  // ver `core/magiaTalentoGeral.ts`.
  const [escolhaMagiaTalentoGeral, setEscolhaMagiaTalentoGeral] = useState<Record<string, string[]>>(
    personagemSalvo.escolhaMagiaTalentoGeral ?? {},
  );
  // Escolha de atributo do Resiliente — ver `core/talentoAtributo.ts`.
  const [escolhaAtributoTalentoGeral, setEscolhaAtributoTalentoGeral] = useState<Record<string, string>>(
    personagemSalvo.escolhaAtributoTalentoGeral ?? {},
  );
  // Slot EXTRA de Maestria em Arma do Mestre das Armas — independente
  // dos slots nativos (`maestriaArma`) — ver `core/maestriaArma.ts`.
  const [maestriaArmaExtra, setMaestriaArmaExtra] = useState<string | null>(
    personagemSalvo.maestriaArmaTalentoGeralAtual ?? null,
  );
  const [talentosFavoritos, setTalentosFavoritos] = useState<string[]>(personagemSalvo.talentosFavoritosAtual ?? []);
  const [folegoGasto, setFolegoGasto] = useState(personagemSalvo.folegoGasto ?? 0);
  const [canalizarDivindadeGasto, setCanalizarDivindadeGasto] = useState(personagemSalvo.canalizarDivindadeGasto ?? 0);
  const [maosConsagradasGasto, setMaosConsagradasGasto] = useState(personagemSalvo.maosConsagradasGasto ?? 0);
  const [vigorImplacavelGasto, setVigorImplacavelGasto] = useState(personagemSalvo.vigorImplacavelGasto ?? false);
  // Dados de Vida gastos por tipo (ver `core/dadosDeVida.ts`) — a reserva
  // sempre soma TODAS as classes, nunca só a classe em foco.
  const [dadosDeVidaGastos, setDadosDeVidaGastos] = useState<Record<string, number>>(
    personagemSalvo.dadosDeVidaGastos ?? {},
  );
  const [dadosDeVidaAberto, setDadosDeVidaAberto] = useState(false);
  const [moedas, setMoedas] = useState<Moedas>(() => normalizarMoedas(personagemSalvo.moedas));
  const [furiaImplacavelUsos, setFuriaImplacavelUsos] = useState(personagemSalvo.furiaImplacavelUsosDesdeDescanso ?? 0);
  const [furiaPersistenteUsada, setFuriaPersistenteUsada] = useState(personagemSalvo.furiaPersistenteUsada ?? false);
  const [percorrerArvoreEstendidaUsada, setPercorrerArvoreEstendidaUsada] = useState(
    personagemSalvo.percorrerArvoreEstendidaUsada ?? false,
  );
  const [furiaImplacavelPendente, setFuriaImplacavelPendente] = useState(false);
  /** `null` = ainda oferecendo (fase 'oferta' do modal), esperando o
   * jogador tocar em rolar; `true`/`false` = dado já rolado, resultado
   * decidido (fase 'resultado'). */
  const [furiaImplacavelResultado, setFuriaImplacavelResultado] = useState<boolean | null>(null);
  const [conhecimentoDePedrasGasto, setConhecimentoDePedrasGasto] = useState(personagemSalvo.conhecimentoDePedrasGasto ?? 0);
  const [picoDeAdrenalinaGasto, setPicoDeAdrenalinaGasto] = useState(personagemSalvo.picoDeAdrenalinaGasto ?? 0);
  const [ataqueDeSoproGasto, setAtaqueDeSoproGasto] = useState(personagemSalvo.ataqueDeSoproGasto ?? 0);
  const [vooDraconicoGasto, setVooDraconicoGasto] = useState(personagemSalvo.vooDraconicoGasto ?? false);
  const [ancestralidadeGiganteGasto, setAncestralidadeGiganteGasto] = useState(
    personagemSalvo.ancestralidadeGiganteGasto ?? 0,
  );
  const [formaGrandeGasto, setFormaGrandeGasto] = useState(personagemSalvo.formaGrandeGasto ?? false);
  const [formaGrandeAtiva, setFormaGrandeAtiva] = useState(personagemSalvo.formaGrandeAtiva ?? false);
  const [furiaGasto, setFuriaGasto] = useState(personagemSalvo.furiaGasto ?? 0);
  const [furiaAtiva, setFuriaAtiva] = useState(personagemSalvo.furiaAtiva ?? false);
  const [armaSagradaAtiva, setArmaSagradaAtiva] = useState(personagemSalvo.armaSagradaAtiva ?? false);
  const [defesaSuperiorAtiva, setDefesaSuperiorAtiva] = useState(personagemSalvo.defesaSuperiorAtiva ?? false);
  const [sintoniaElementalAtiva, setSintoniaElementalAtiva] = useState(personagemSalvo.sintoniaElementalAtiva ?? false);
  const [defesaPsionicaAtiva, setDefesaPsionicaAtiva] = useState(personagemSalvo.defesaPsionicaAtiva ?? false);
  const [menteAgucadaAtiva, setMenteAgucadaAtiva] = useState(personagemSalvo.menteAgucadaAtiva ?? false);
  const [menteAgucadaAnotado, setMenteAgucadaAnotado] = useState<number | null>(personagemSalvo.menteAgucadaAnotado ?? null);
  const [menteAgucadaUsadaNoTurno, setMenteAgucadaUsadaNoTurno] = useState(personagemSalvo.menteAgucadaUsadaNoTurno ?? false);
  // Força Vital Incandescente (Psiônico nível 20, E5d) — "1x por turno".
  const [forcaVitalUsadaNoTurno, setForcaVitalUsadaNoTurno] = useState(personagemSalvo.forcaVitalUsadaNoTurno ?? false);
  // Transe Destrutivo (Psiônico, Psicinético nível 6, E6c-f) — dura 10 minutos, encerramento manual
  // (mesmo caso de Mente Aguçada, ver `core/transeDestrutivo.ts`).
  const [transeDestrutivoAtivo, setTranseDestrutivoAtivo] = useState(personagemSalvo.transeDestrutivoAtivo ?? false);
  const [miraFirmeTurno, setMiraFirmeTurno] = useState<EstadoMiraFirme>(personagemSalvo.miraFirmeTurno ?? null);
  // Ataque Furtivo (Ladino) — 1x por turno.
  const [ataqueFurtivoUsadoTurno, setAtaqueFurtivoUsadoTurno] = useState(personagemSalvo.ataqueFurtivoUsadoTurno ?? false);
  const [apiceGolpesUsadoTurno, setApiceGolpesUsadoTurno] = useState(personagemSalvo.apiceGolpesUsadoTurno ?? false);
  const [passoDestrutivoAtivoTurno, setPassoDestrutivoAtivoTurno] = useState(personagemSalvo.passoDestrutivoAtivoTurno ?? false);
  const [resistenciaApiceElemental, setResistenciaApiceElemental] = useState<string | null>(
    resistenciaApiceValida(personagemSalvo.resistenciaApiceElemental),
  );
  const [resplendorSagradoGasto, setResplendorSagradoGasto] = useState(personagemSalvo.resplendorSagradoGasto ?? false);
  const [resplendorSagradoAtiva, setResplendorSagradoAtiva] = useState(personagemSalvo.resplendorSagradoAtiva ?? false);
  const [ataqueImprudenteAtivo, setAtaqueImprudenteAtivo] = useState(personagemSalvo.ataqueImprudenteAtivoTurno ?? false);
  const [golpeBrutalUsadoTurno, setGolpeBrutalUsadoTurno] = useState(personagemSalvo.golpeBrutalUsadoTurno ?? false);
  // Golpe de Escudo (Mestre em Escudos) — 1x por turno, mesmo padrão
  // de `golpeBrutalUsadoTurno`.
  const [golpeDeEscudoUsadoTurno, setGolpeDeEscudoUsadoTurno] = useState(personagemSalvo.golpeDeEscudoUsadoTurno ?? false);
  // Golpe Atordoante (Monge nível 5) — 1x por turno, mesmo padrão.
  const [golpeAtordoanteUsadoTurno, setGolpeAtordoanteUsadoTurno] = useState(
    personagemSalvo.golpeAtordoanteUsadoTurno ?? false,
  );
  // Força Revigorante (Vitalidade da Árvore, Bárbaro nível 3+) — regra
  // real é "no início de cada um dos seus turnos", modelada como 1x
  // por turno (mesmo padrão de `golpeDeEscudoUsadoTurno`) em vez do
  // botão livre sem trava da 1ª versão (Osmar pediu a troca, 2026-09).
  const [forcaRevigoranteUsadaTurno, setForcaRevigoranteUsadaTurno] = useState(
    personagemSalvo.forcaRevigoranteUsadaTurno ?? false,
  );
  // Esmagador/Talhador — mesmo padrão 1x/turno, flags independentes
  // (o personagem pode ter os 2 talentos ao mesmo tempo).
  const [esmagadorUsadoTurno, setEsmagadorUsadoTurno] = useState(personagemSalvo.esmagadorUsadoTurno ?? false);
  // Grupo A dos Talentos Selvagens (troca de tipo de dano) — mesmo
  // padrão 1x por turno de `esmagadorUsadoTurno`.
  const [trocaTipoDeDanoTalentoSelvagemUsadaTurno, setTrocaTipoDeDanoTalentoSelvagemUsadaTurno] = useState(
    personagemSalvo.trocaTipoDeDanoTalentoSelvagemUsadaTurno ?? false,
  );
  // Grupo B dos Talentos Selvagens (Clarividência/Empata) — usos =
  // Bônus de Proficiência/Descanso Longo, mesmo padrão de
  // `ancestralidadeGiganteGasto`.
  const [vantagemTalentoSelvagemGasto, setVantagemTalentoSelvagemGasto] = useState(
    personagemSalvo.vantagemTalentoSelvagemGasto ?? 0,
  );
  // Grupo C dos Talentos Selvagens (Modelador de Carne/Trapaceiro
  // Psiônico) — mesmo padrão do Grupo B acima.
  const [testeBonificadoTalentoSelvagemGasto, setTesteBonificadoTalentoSelvagemGasto] = useState(
    personagemSalvo.testeBonificadoTalentoSelvagemGasto ?? 0,
  );
  // Biocinese (Talento Selvagem, E7) — mesmo padrão do Grupo B/C acima.
  const [biocineseTalentoGasto, setBiocineseTalentoGasto] = useState(personagemSalvo.biocineseTalentoGasto ?? 0);
  // Sussurrador Mental (Talento Selvagem, E7) — 1 uso só, recupera no
  // Descanso Curto OU Longo (mesmo padrão de `recursoFlagUnica` já
  // usado por Mãos Curativas/Falar com Animais, mas reseta nos 2
  // descansos — ver `descansoCurto`/`descansoLongo`).
  const [sussurradorMentalGasto, setSussurradorMentalGasto] = useState(personagemSalvo.sussurradorMentalGasto ?? false);
  const [talhadorUsadoTurno, setTalhadorUsadoTurno] = useState(personagemSalvo.talhadorUsadoTurno ?? false);
  const [conhecimentoPrimordialPericiaEscolhida, setConhecimentoPrimordialPericiaEscolhida] = useState(
    personagemSalvo.conhecimentoPrimordialPericiaEscolhida ?? null,
  );
  const [academicoPericiaEscolhida, setAcademicoPericiaEscolhida] = useState(
    personagemSalvo.academicoPericiaEscolhida ?? null,
  );
  const [maosCurativasGasto, setMaosCurativasGasto] = useState(personagemSalvo.maosCurativasGasto ?? false);
  const [revelacaoCelestialGasto, setRevelacaoCelestialGasto] = useState(personagemSalvo.revelacaoCelestialGasto ?? false);
  const [revelacaoCelestialFormaAtiva, setRevelacaoCelestialFormaAtiva] = useState(
    personagemSalvo.revelacaoCelestialFormaAtiva ?? null,
  );
  const [falarComAnimaisGnomoGasto, setFalarComAnimaisGnomoGasto] = useState(
    personagemSalvo.falarComAnimaisGnomoGasto ?? 0,
  );
  const [inspiracaoHeroicaAtiva, setInspiracaoHeroicaAtiva] = useState(personagemSalvo.inspiracaoHeroicaAtiva ?? false);
  // Monge — Pontos de Foco (ver sdd/sdd-monge.md seção 3).
  const [pontosDeFocoGasto, setPontosDeFocoGasto] = useState(personagemSalvo.pontosDeFocoGasto ?? 0);
  // Psiônico (UA) — Dados de Energia Psiônica gastos.
  const [dadosEnergiaPsionicaGasto, setDadosEnergiaPsionicaGasto] = useState(personagemSalvo.dadosEnergiaPsionicaGasto ?? 0);
  // Disciplinas Psiônicas já usadas neste turno (1 por turno, 1 vez cada — core/disciplinasPsionicas.ts); zera no Fim do Turno.
  const [disciplinasUsadasNoTurno, setDisciplinasUsadasNoTurno] = useState<string[]>([]);
  const [conexaoTelepaticaGratisUsada, setConexaoTelepaticaGratisUsada] = useState(personagemSalvo.conexaoTelepaticaGratisUsada ?? false);
  const [conexaoTelepaticaAlcance, setConexaoTelepaticaAlcance] = useState<number | null>(personagemSalvo.conexaoTelepaticaAlcance ?? null);
  // Restauração Psiônica (Psiônico, nível 5, E5a) — 1x por Descanso Longo.
  const [restauracaoPsionicaUsada, setRestauracaoPsionicaUsada] = useState(personagemSalvo.restauracaoPsionicaUsada ?? false);
  // Monge — Metabolismo Incomum (nível 2, ver sdd/sdd-monge.md seção
  // 8) — 1x por Descanso Longo, oferecido ao rolar Iniciativa.
  const [metabolismoIncomumUsado, setMetabolismoIncomumUsado] = useState(
    personagemSalvo.metabolismoIncomumUsado ?? false,
  );
  const [indomavelGasto, setIndomavelGasto] = useState(personagemSalvo.indomavelGasto ?? 0);
  const [pontosDeSorteGasto, setPontosDeSorteGasto] = useState(personagemSalvo.pontosDeSorteGasto ?? 0);
  const [sorteDoTenebrosoGasto, setSorteDoTenebrosoGasto] = useState(personagemSalvo.sorteDoTenebrosoGasto ?? 0);
  const [resistenciaInferaAtual, setResistenciaInferaAtual] = useState<string | null>(
    personagemSalvo.resistenciaInferaAtual ?? null,
  );
  const [resistenciaInferaGasto, setResistenciaInferaGasto] = useState(personagemSalvo.resistenciaInferaGasto ?? false);
  // Maestria em Arma — regra real (livro): troca 1x a cada Descanso
  // Longo, não a qualquer momento (ver DECISOES-CLASSES.md). Default
  // `true` (disponível) pra não travar personagens já salvos antes
  // desta correção existir — passa a `false` só depois do 1º uso,
  // volta a `true` no próximo Descanso Longo. Slot nativo (Guerreiro/
  // Bárbaro) e o slot extra do talento Mestre das Armas são fontes
  // INDEPENDENTES (o livro concede a troca separadamente em cada),
  // cada um com sua própria trava.
  // Conta as trocas feitas (Paladino e Ladino podem trocar todas; os outros, 1 — `trocasDeMaestriaPorDescanso`).
  const [maestriaArmaTrocasFeitas, setMaestriaArmaTrocasFeitas] = useState(
    personagemSalvo.maestriaArmaTrocasFeitas ?? (personagemSalvo.maestriaArmaTrocaDisponivel === false ? 1 : 0),
  );
  const [maestriaArmaTalentoTrocaDisponivel, setMaestriaArmaTalentoTrocaDisponivel] = useState(
    personagemSalvo.maestriaArmaTalentoTrocaDisponivel ?? true,
  );
  // Cortar (Mestre em Armas Grandes) — libera 1 ataque bônus com a
  // MESMA arma após Crítico (detectado sozinho, ver useEffect abaixo)
  // ou reduzir o alvo a 0 PV (confirmação manual). Reseta em
  // `fimDoTurno`, mesmo padrão de `golpeBrutalUsadoTurno`.
  const [cortarPronto, setCortarPronto] = useState(personagemSalvo.cortarProntoTurno ?? false);
  const [lancarNoInfernoGasto, setLancarNoInfernoGasto] = useState(personagemSalvo.lancarNoInfernoGasto ?? false);
  const [surtoGasto, setSurtoGasto] = useState(personagemSalvo.surtoGasto ?? 0);
  const [inspiracaoGasto, setInspiracaoGasto] = useState(personagemSalvo.inspiracaoGasto ?? 0);
  const [astuciaMagicaGasta, setAstuciaMagicaGasta] = useState(personagemSalvo.astuciaMagicaGasta ?? false);
  const [contatarPatronoGasto, setContatarPatronoGasto] = useState(personagemSalvo.contatarPatronoGasto ?? false);
  /** Usos grátis (sem espaço de magia) já gastos de cada magia fixa de
   * classe BASE (ex: Destruição Divina do Paladino) — chave é o nome
   * da magia, zera em `descansoLongo()`. Ver `core/magiasFixasDeClasse.ts`. */
  const [magiasFixasClasseGastas, setMagiasFixasClasseGastas] = useState<Record<string, number>>(
    personagemSalvo.magiasFixasClasseGastas ?? {},
  );
  const [arcanaMisticaAtuais, setArcanaMisticaAtuais] = useState<Record<number, string>>(
    personagemSalvo.arcanaMisticaAtual ?? {},
  );
  const [arcanaMisticaGastos, setArcanaMisticaGastos] = useState<number[]>(personagemSalvo.arcanaMisticaGastos ?? []);
  const [maestriaDeMagiasAtuais, setMaestriaDeMagiasAtuais] = useState<Record<number, string>>(
    personagemSalvo.maestriaDeMagiasAtual ?? {},
  );
  const [assinaturaMagicaAtuais, setAssinaturaMagicaAtuais] = useState<string[]>(
    personagemSalvo.assinaturaMagicaAtual ?? [],
  );
  /** Magias de Assinatura já conjuradas de graça neste período — zera
   * em `descansoCurto()` E `descansoLongo()` (diferente da Maestria de
   * Magias, que é ilimitada e não precisa desse controle). */
  const [assinaturaMagicaGastas, setAssinaturaMagicaGastas] = useState<string[]>(
    personagemSalvo.assinaturaMagicaGastasAtual ?? [],
  );
  // Sobrecarga (Mago/Evocador, nível 14) — ver core/evocador.ts. Zera
  // só no Descanso Longo (descansoLongo()), nunca no Curto.
  const [sobrecargaUsosDesdeDescanso, setSobrecargaUsosDesdeDescanso] = useState(
    personagemSalvo.sobrecargaUsosDesdeDescansoAtual ?? 0,
  );
  const [surtoUsadoTurno, setSurtoUsadoTurno] = useState(personagemSalvo.surtoUsadoTurnoAtual ?? false);
  const [restStatus, setRestStatus] = useState<string | null>(null);
  // Aviso temporário na tela (hoje só Vigor Implacável). O texto de
  // "o que o Descanso recuperou" foi removido a pedido do Osmar.
  useEffect(() => {
    if (!restStatus) return;
    const t = setTimeout(() => setRestStatus(null), 9000);
    return () => clearTimeout(t);
  }, [restStatus]);
  const [turnState, setTurnState] = useState<Record<RecursoTurno, EstadoRecurso>>(
    personagemSalvo.turnStateAtual ?? turnoInicial,
  );
  // Espaços de Magia gastos — SEPARADOS por classe (Fase M4b,
  // multiclasse): 2 classes podem ter espaço do MESMO número de
  // círculo ao mesmo tempo (ex: Bruxo com Pacto no 2º círculo + Mago
  // com Espaços de Magia normais também no 2º) — sem separar por
  // classe, gastar um descontava do outro por engano. Chave externa =
  // nome da classe; `espacosGastosPorCirculo` (const derivada logo
  // abaixo) é só a "fatia" da classe ATIVA, pro resto do código
  // continuar lendo exatamente como sempre leu.
  const [espacosGastosPorClasseECirculo, setEspacosGastosPorClasseECirculo] = useState<Record<string, Record<number, number>>>(
    () => {
      if (personagemSalvo.espacosGastosPorClasseECirculo) return personagemSalvo.espacosGastosPorClasseECirculo;
      const classeOriginalNomeInit = classesAtual[0]?.classe;
      if (!classeOriginalNomeInit) return {};
      // Migração de personagem salvo ANTES do M4b — só existia 1
      // classe, então o dict antigo (por círculo só) inteiro pertence
      // a ela.
      if (personagemSalvo.espacosGastosPorCirculo) {
        return { [classeOriginalNomeInit]: personagemSalvo.espacosGastosPorCirculo };
      }
      // Migração de personagem salvo antes da Etapa 4.2 (só existia 1
      // círculo simultâneo possível) — o valor antigo vira o gasto do
      // círculo que já estava ativo na época.
      if (personagemSalvo.espacosGastos) {
        const circuloAntigo = espacosDeMagiaAtivos(classeDaSelecao(selecao), personagemSalvo.nivel)[0]?.circulo;
        if (circuloAntigo !== undefined) {
          return { [classeOriginalNomeInit]: { [circuloAntigo]: personagemSalvo.espacosGastos } };
        }
      }
      return {};
    },
  );
  const espacosGastosPorCirculo = espacosGastosPorClasseECirculo[classeAtivaNome] ?? {};
  /** Atualiza o pool de espaços gastos de UMA classe específica (default
   * = classe ativa) — usado pela ponte do Bruxo (M4b) pra gastar/
   * devolver espaço de uma classe DIFERENTE da que está em foco agora. */
  function atualizarEspacosGastos(
    atualizador: (prev: Record<number, number>) => Record<number, number>,
    classeNome: string = classeAtivaNome,
  ) {
    setEspacosGastosPorClasseECirculo((prev) => ({ ...prev, [classeNome]: atualizador(prev[classeNome] ?? {}) }));
  }
  const [itensMochila, setItensMochila] = useState<ItemMochila[]>(
    personagemSalvo.itensMochilaAtual ?? calcularItensIniciais(selecao),
  );
  const [pets, setPets] = useState<Pet[]>(personagemSalvo.petsAtual ?? []);
  const [ajustarPetAberto, setAjustarPetAberto] = useState(false);
  /** Colheita Macabra (Necromante) — mora aqui (não dentro da aba
   * Magias/Combate) pra sobreviver à troca de aba e aparecer igual
   * não importa de onde a magia foi conjurada, ver
   * `ColheitaMacabraModal.tsx`. */
  const [colheitaMacabraPendente, setColheitaMacabraPendente] = useState<{ cura: number } | null>(null);
  /** Disciplina Psiônica pós-conjuração (Psiônico UA, E4c: Aperfeiçoamento
   * de Precognição/Bio-Retorno/Insinuação do Id/Pensamentos Destrutivos) —
   * mesmo motivo da Colheita Macabra acima (mora fora da aba Magias/Combate
   * pra sobreviver à troca de aba), ver `DisciplinaPosConjuracaoModal.tsx`. */
  const [disciplinaPosConjuracaoPendente, setDisciplinaPosConjuracaoPendente] = useState<DisciplinaPosConjuracaoPendente | null>(null);
  const [disciplinaPosConjuracaoResultado, setDisciplinaPosConjuracaoResultado] = useState<{ titulo: string; texto: string } | null>(null);
  const [levelUpAberto, setLevelUpAberto] = useState(false);
  // Carrega a classe junto (Entrega 5f) — cada classe tem sua própria
  // cota de Truques/Magias Preparadas, então "completar" precisa saber
  // QUAL classe, não só o tipo.
  const [completarAberto, setCompletarAberto] = useState<{ tipo: 'truques' | 'magiasPreparadas'; classeNome: string } | null>(null);
  const [livroDasSombrasAberto, setLivroDasSombrasAberto] = useState(false);
  const [memorizarMagiaAberto, setMemorizarMagiaAberto] = useState(false);
  /** Transição de Descanso (fade + prompt de redefinir Magias
   * Preparadas no Descanso Longo) — ver `DescansoOverlay.tsx` e
   * `iniciarDescanso`/`aoFadeInCompleto` abaixo. `null` = nenhuma
   * transição em andamento (telas normais). `'escolhendoMagias'` é uma
   * fase própria do `FichaShell` (não do overlay — ver `DescansoOverlay`),
   * enquanto a tela de redefinição livre (`MemorizarMagiaShell`, modo
   * `'livre'`) está aberta por cima. */
  const [descansoEmAndamento, setDescansoEmAndamento] = useState<{
    tipo: TipoDescanso;
    fase: FaseDescanso | 'escolhendoMagias' | 'recuperandoEspacos' | 'trocandoMaestria';
    /** Descanso Longo — fila de perguntas Sim/Não ainda não feitas,
     * ordenada por classe em ORDEM ALFABÉTICA (pedido do Osmar,
     * 2026-10) — a 1ª da fila é a que está na tela agora; nunca 2 ao
     * mesmo tempo. Cresce automaticamente conforme uma classe nova
     * ganhar pergunta própria de Descanso Longo — não precisa mexer
     * aqui, só em `aoFadeInCompleto` (onde a fila é montada). Ver
     * `PerguntaDescansoLongo`/`avancarFilaDescansoLongo`. */
    filaPerguntas?: PerguntaDescansoLongo[];
  } | null>(null);
  const [levelUpHpModo, setLevelUpHpModo] = useState<'media' | 'rolar' | 'manual' | null>(
    personagemSalvo.levelUpHpModo ?? null,
  );
  const [levelUpHpRolado, setLevelUpHpRolado] = useState<number | null>(personagemSalvo.levelUpHpRolado ?? null);
  const [xpAtual, setXpAtual] = useState(personagemSalvo.xp ?? 0);
  const [xpPopupAberto, setXpPopupAberto] = useState(false);
  // [Ferramenta de teste] Snapshot de cada nível já visitado (ver
  // PersonagemSalvo.snapshotsNivel) — precisa de `useState` próprio
  // (mesmo padrão de todo o resto do estado persistido aqui) em vez
  // de derivar direto de `personagemSalvo.snapshotsNivel` a cada
  // render: `personagemSalvo` é relido de fora (localStorage) no topo
  // do componente a cada render, então usá-lo como fonte de verdade
  // dentro do efeito de auto-save (abaixo) perde escritas anteriores
  // quando 2 níveis são alcançados em sequência rápida.
  const [snapshotsNivel, setSnapshotsNivel] = useState<Record<number, Omit<PersonagemSalvo, 'snapshotsNivel'>>>(
    personagemSalvo.snapshotsNivel ?? {},
  );
  const [itensDetalhados, setItensDetalhados] = useColapsavel('itens-detalhados', false);
  const { regras: houseRules, alternar: alternarHouseRule } = useHouseRules();
  const { tema: temaApp, alternar: alternarTemaApp } = useTemaApp();
  const pesoAtivo = houseRules.pesoMochila;
  const { preferencias: preferenciasPillsMagia, alternar: alternarPillMagia } = usePreferenciasPillsMagia();

  const desValor = aplicarCampeaoPrimitivo(valorFinalAtributo(selecao, 'DES') ?? 10, 'DES', capstonesAtributo);
  const conValorFinal = aplicarCampeaoPrimitivo(valorFinalAtributo(selecao, 'CON') ?? 10, 'CON', temCampeaoPrimitivo);
  // Só usado pela Defesa sem Armadura do Monge (10+DES+SAB) — ver
  // `DEFESA_SEM_ARMADURA_POR_CLASSE` em `core/calculoPersonagem.ts`.
  const sabValorParaCA = aplicarCampeaoPrimitivo(valorFinalAtributo(selecao, 'SAB') ?? 10, 'SAB', capstonesAtributo);
  // Talentos que entram no cálculo (Fase 4): os escolhidos em Level
  // Up (`talentosGeraisAtuais`) MAIS o Talento de Origem, ganho fixo
  // na criação (ex: Alerta) — nunca passa pelo picker de Level Up,
  // então não vive em `talentosGeraisAtuais` — MAIS o talento pego
  // pelo traço Versátil (Humano), mesmo motivo.
  const origemPersonagem = origens.find((o) => o.nome === selecao.origem) ?? null;
  const talentosEfetivos = [
    ...talentosGeraisAtuais,
    ...(origemPersonagem ? [origemPersonagem.talentoOrigemId] : []),
    ...(selecao.talentoEspecieEscolhido ? [selecao.talentoEspecieEscolhido] : []),
  ];
  const ca = calcularCAEquipado(
    itensMochila,
    desValor,
    conValorFinal,
    personagem.estiloDeLuta,
    talentosEfetivos,
    classeOriginal,
    classesMulticlassadasNomes,
    sabValorParaCA,
  );
  // Penalidade de proficiência de Armadura (SDD "Penalidades por Falta
  // de Proficiência") — Desvantagem em D20 de Força/Destreza sempre
  // que a armadura equipada (Leve/Média/Pesada) não tiver treinamento;
  // consumido por AtributosTab (atributo/perícia/Iniciativa) e
  // CombatTab/AcaoPanelContent (ataques, Iniciativa do painel).
  const itemArmaduraEquipada = itensMochila.find((it) => it.slot === 'armadura');
  const armaduraEquipadaCatalogo = itemArmaduraEquipada
    ? armaduras.find((a) => a.nome === itemArmaduraEquipada.nome)
    : undefined;
  const desvantagemForcaDestreza = armaduraSemTreinamentoEquipada(classeOriginal, armaduraEquipadaCatalogo, talentosEfetivos, classesMulticlassadasNomes);
  // Desvantagem em Furtividade é propriedade da PRÓPRIA armadura (campo
  // `furtividade` da planilha), não de falta de treinamento — vale
  // mesmo treinado, diferente de `desvantagemForcaDestreza` acima.
  const desvantagemFurtividadeArmadura =
    armaduraEquipadaCatalogo?.furtividade === 'Desvantagem' ? armaduraEquipadaCatalogo.nome : null;
  const iniciativa = calcularIniciativa(selecao, classe, nivelTotalAtual, talentosEfetivos, capstonesAtributo);
  const percepcaoPassiva = calcularPercepcaoPassiva(selecao, nivelTotalAtual, capstonesAtributo);
  const atributos = calcularAtributosFinais(selecao, capstonesAtributo);
  const atributosFinaisAtuais = Object.fromEntries(
    atributosOrdem.map((a) => [a, aplicarCampeaoPrimitivo(valorFinalAtributo(selecao, a) ?? 10, a, capstonesAtributo)]),
  ) as Record<Atributo, number>;
  const forMod = atributos.find((a) => a.atributo === 'FOR')?.mod ?? 0;
  const desMod = atributos.find((a) => a.atributo === 'DES')?.mod ?? 0;
  const carMod = atributos.find((a) => a.atributo === 'CAR')?.mod ?? 0;
  // Conhecimento Primordial (Bárbaro, nível 3) — enquanto a Fúria
  // estiver ativa, essas 5 perícias usam o mod. de Força em vez do
  // atributo normal (ver `calcularPericias`, parâmetro
  // `substituicaoForca`). Lista fixa da própria característica (Livro
  // do Jogador), não vem da planilha.
  const temConhecimentoPrimordial = temCaracteristica(classesCtx, ID_CARACTERISTICA_CLASSE.conhecimentoPrimordial);
  const PERICIAS_CONHECIMENTO_PRIMORDIAL = ['Acrobacia', 'Furtividade', 'Intimidação', 'Percepção', 'Sobrevivência'];
  const pericias = calcularPericias(
    selecao,
    personagem.nivel,
    // Acadêmico (Mago nível 2) entra aqui TAMBÉM — a perícia escolhida
    // já vem com Especialização, não só proficiência (diferente de
    // Conhecimento Primordial, que só concede proficiência). Somado
    // aqui na chamada em vez de mexer em `periciasEspecialistaAtuais`
    // (esse estado é gerido pelo passo "Especialista" do Bardo — juntar
    // os dois arriscaria confundir a contagem de quantas ele já
    // escolheu).
    [...periciasEspecialistaAtuais, ...(academicoPericiaEscolhida ? [academicoPericiaEscolhida] : [])],
    [
      ...periciasSubclasseBonusAtuais,
      ...periciasTalentoGeralAtuais,
      ...periciasMulticlasseAtuais,
      ...(conhecimentoPrimordialPericiaEscolhida ? [conhecimentoPrimordialPericiaEscolhida] : []),
      ...(academicoPericiaEscolhida ? [academicoPericiaEscolhida] : []),
    ],
    nivelTotalAtual,
    { ativa: temConhecimentoPrimordial && furiaAtiva, mod: forMod, pericias: PERICIAS_CONHECIMENTO_PRIMORDIAL },
    capstonesAtributo,
    // Pau pra Toda Obra vem do Bardo em QUALQUER posição da multiclasse (não só da classe da criação/em foco).
    temCaracteristica(classesCtx, 'Pau pra Toda Obra'),
  );
  // Canalizar Divindade/Mãos Consagradas/Aura de Proteção (Paladino) —
  // leem o nível DA classe Paladino em `classesAtual` (não da classe
  // ativa), então valem também em multiclasse.
  const classeCatalogoPaladino = catalogoClasses.find((c) => c.id === 'paladino');
  const entradaPaladino = classeCatalogoPaladino ? classesAtual.find((c) => c.classe === classeCatalogoPaladino.nome) : undefined;
  const bonusAuraProtecao =
    classeCatalogoPaladino && entradaPaladino && temAuraDeProtecao(classeCatalogoPaladino, entradaPaladino.nivel)
      ? Math.max(1, carMod)
      : 0;
  const nivelLadino = classesAtual.find((c) => c.classe === 'Ladino')?.nivel ?? 0;
  const salvaguardas = calcularSalvaguardas(
    selecao,
    classeOriginal,
    nivelTotalAtual,
    atributosResilienteEscolhidos(talentosEfetivos, escolhaAtributoTalentoGeral),
    capstonesAtributo,
    bonusAuraProtecao,
    temSobreviventeDisciplinado(classesAtual.find((c) => c.classe === 'Monge')?.nivel ?? 0),
    temMenteEscorregadiaLadino(nivelLadino),
  );
  const proficienciasFerramenta = calcularProficienciasFerramenta(selecao, nivelTotalAtual, ferramentasMulticlasseAtuais);
  const bonusProficienciaAtual = classe ? bonusProficiencia(classe, nivelTotalAtual) : 0;
  const bonusMochilas = houseRules.mochilaAumentaCapacidade ? bonusCapacidadeMochilas(itensMochila) : 0;
  const capacidadeMaxima = calcularCapacidadeMaxima(selecao, formaGrandeAtiva, temCampeaoPrimitivo, bonusMochilas);
  const explicacaoCapacidadeMaxima = explicarCapacidadeMaxima(selecao, formaGrandeAtiva, temCampeaoPrimitivo, bonusMochilas);
  const explicacaoPv = explicarPvMaximo(selecao, personagem.pvMax);
  const explicacaoCa = explicarCAEquipado(
    itensMochila,
    desValor,
    conValorFinal,
    personagem.estiloDeLuta,
    talentosEfetivos,
    classeOriginal,
    classesMulticlassadasNomes,
    sabValorParaCA,
  );
  const explicacaoIniciativa = explicarIniciativa(selecao, classe, nivelTotalAtual, talentosEfetivos);
  const explicacaoPercepcaoPassiva = explicarPercepcaoPassiva(selecao, nivelTotalAtual);
  const estiloDeLuta = estilosDeLuta.find((e) => e.nome === personagem.estiloDeLuta) ?? null;
  // Recuperar Fôlego/Fúria olham a entrada da PRÓPRIA classe em `classesAtual`
  // (não `classe`/`personagem.nivel`, que seguem a classe conjuradora em foco) —
  // senão sumiam da lista de Ação Bônus numa multiclasse (achado do Osmar).
  const entradaGuerreiro = classesAtual.find((c) => c.classe === 'Guerreiro');
  const classeCatalogoGuerreiro = catalogoClasses.find((c) => c.nome === 'Guerreiro');
  const usosFolegoMaximo =
    classeCatalogoGuerreiro && entradaGuerreiro ? quantidadeRecuperarFolego(classeCatalogoGuerreiro, entradaGuerreiro.nivel) : 0;
  const usosFolegoRestantes = Math.max(0, usosFolegoMaximo - folegoGasto);
  const usosCanalizarMaximo =
    classeCatalogoPaladino && entradaPaladino ? quantidadeCanalizarDivindade(classeCatalogoPaladino, entradaPaladino.nivel) : 0;
  const usosCanalizarRestantes = Math.max(0, usosCanalizarMaximo - canalizarDivindadeGasto);
  // Mãos Consagradas (Paladino) — mesma leitura por classe/nível do Canalizar
  // Divindade acima, mas o "gasto" é em PONTOS de PV, não em usos de 1 em 1.
  const maximoMaosConsagradas =
    classeCatalogoPaladino && entradaPaladino ? quantidadeMaosConsagradas(classeCatalogoPaladino, entradaPaladino.nivel) : 0;
  const restantesMaosConsagradas = Math.max(0, maximoMaosConsagradas - maosConsagradasGasto);
  // Repudiar Inimigos (Paladino nível 9) — gasta uso do mesmo banco de
  // Canalizar Divindade acima, mesma leitura por classe/nível.
  const temRepudiarInimigos =
    classeCatalogoPaladino && entradaPaladino
      ? caracteristicaDesbloqueada(classeCatalogoPaladino, 'Repudiar Inimigos', entradaPaladino.nivel) !== null
      : false;
  // Golpes Radiantes (Paladino nível 11) — sem recurso/banco de usos,
  // só gate por nível (mesma leitura por classe/nível acima).
  const temGolpesRadiantes =
    classeCatalogoPaladino && entradaPaladino
      ? caracteristicaDesbloqueada(classeCatalogoPaladino, 'Golpes Radiantes', entradaPaladino.nivel) !== null
      : false;
  // Toque Restaurador (Paladino nível 14) — expande as condições que
  // Mãos Consagradas remove, mesmo gate por nível das demais.
  const temToqueRestaurador =
    classeCatalogoPaladino && entradaPaladino
      ? caracteristicaDesbloqueada(classeCatalogoPaladino, 'Toque Restaurador', entradaPaladino.nivel) !== null
      : false;
  const condicoesMaosConsagradas = condicoesDisponiveisMaosConsagradas(temToqueRestaurador);
  // Fúria (Bárbaro) — ver sdd/sdd-barbaro-furia.md. `armaduraPesadaEquipada`
  // também trava a ATIVAÇÃO (regra real) e força o encerramento
  // automático ao equipar (ver `equiparItem`).
  const entradaBarbaro = classesAtual.find((c) => c.classe === 'Bárbaro');
  const classeCatalogoBarbaro = catalogoClasses.find((c) => c.nome === 'Bárbaro');
  const furiaMaximo = classeCatalogoBarbaro && entradaBarbaro ? quantidadeFuria(classeCatalogoBarbaro, entradaBarbaro.nivel) : 0;
  const furiaDisponivel = furiaMaximo > 0;
  const furiaRestantes = Math.max(0, furiaMaximo - furiaGasto);
  const furiaBonusDano = classeCatalogoBarbaro && entradaBarbaro ? bonusDanoFuria(classeCatalogoBarbaro, entradaBarbaro.nivel) : 0;
  // Pontos de Foco (Monge) — ver sdd/sdd-monge.md seção 3. Olha a
  // entrada de Monge em `classesAtual` DIRETO (não `classe`/
  // `personagem.nivel`, que seguem a classe conjuradora "ativa" — ver
  // comentário de `classeAtivaNome` acima): numa multiclasse onde o
  // Monge não é a classe conjuradora em foco, `classe` seria outra
  // classe (ex. Mago) e esconderia a técnica inteira por engano.
  const mongeEntry = classesAtual.find((c) => c.classe === 'Monge');
  const classeMonge = mongeEntry ? (catalogoClasses.find((c) => c.nome === 'Monge') ?? null) : null;
  const pontosDeFocoMaximo = classeMonge && mongeEntry ? quantidadePontosDeFoco(classeMonge, mongeEntry.nivel) : 0;
  const pontosDeFocoRestantes = Math.max(0, pontosDeFocoMaximo - pontosDeFocoGasto);
  // Psiônico (UA) — Dados de Energia Psiônica e Conexão Telepática (core/conexaoTelepatica.ts).
  const psionicoEntry = classesAtual.find((c) => c.classe === 'Psiônico');
  const classePsionico = psionicoEntry ? (catalogoClasses.find((c) => c.nome === 'Psiônico') ?? null) : null;
  const dadosEnergiaMaximo = classePsionico && psionicoEntry ? quantidadeDadosEnergiaPsionica(classePsionico, psionicoEntry.nivel) : 0;
  const dadosEnergiaLados = classePsionico && psionicoEntry ? ladosDadoEnergiaPsionica(classePsionico, psionicoEntry.nivel) : 0;
  const dadosEnergiaRestantes = Math.max(0, dadosEnergiaMaximo - dadosEnergiaPsionicaGasto);
  const conexaoTelepatica = {
    disponivel: dadosEnergiaMaximo > 0,
    dadosMaximo: dadosEnergiaMaximo,
    dadosRestantes: dadosEnergiaRestantes,
    lados: dadosEnergiaLados,
    gratisDisponivel: !conexaoTelepaticaGratisUsada,
    alcanceAtual: conexaoTelepaticaAlcance,
    /** Marca o uso (grátis ou gastando 1 dado) — `false` = não pode. */
    onIniciar: (): boolean => {
      const uso = usoDaConexaoTelepatica({ gratisUsada: conexaoTelepaticaGratisUsada, dadosRestantes: dadosEnergiaRestantes });
      if (!uso) return false;
      if (uso.gastaDado) setDadosEnergiaPsionicaGasto((v) => v + 1);
      else setConexaoTelepaticaGratisUsada(true);
      return true;
    },
    onResultado: (alcance: number) => setConexaoTelepaticaAlcance(alcance),
    // Impulso Telecinético (Psiônico, UA) — CD = CD de magia do Psiônico; o dado só é gasto se o alvo falhar.
    cdImpulso: classePsionico ? (calcularResumoConjuracao(selecao, classePsionico, nivelTotalAtual)?.cd ?? null) : null,
    onGastarDado: (): boolean => {
      if (dadosEnergiaRestantes <= 0) return false;
      setDadosEnergiaPsionicaGasto((v) => v + 1);
      return true;
    },
  };
  // Retaliação Psíquica (Psiônico, UA, E4d-c) — mesma CD de conjuração
  // usada no Impulso Telecinético (`cdImpulso` acima); dado gasto sempre
  // (diferente do Impulso, que só gasta se o alvo falhar — aqui a regra
  // não tem essa condição).
  const retaliacaoPsiquica = {
    disponivel: temRetaliacaoPsiquica(disciplinasPsionicasAtuais),
    dadosRestantes: dadosEnergiaRestantes,
    dadosLados: dadosEnergiaLados,
    cd: classePsionico ? (calcularResumoConjuracao(selecao, classePsionico, nivelTotalAtual)?.cd ?? null) : null,
    onGastarDado: (): boolean => {
      if (!podeAtivarRetaliacaoPsiquica(disciplinasPsionicasAtuais, dadosEnergiaRestantes)) return false;
      setDadosEnergiaPsionicaGasto((v) => v + 1);
      return true;
    },
  };
  // Restauração Psiônica (Psiônico nível 5, E5a) — meditação de 1
  // minuto, recupera TODOS os Dados de Energia Psiônica gastos, 1x por
  // Descanso Longo (`restauracaoPsionicaUsada` zera lá, igual
  // `conexaoTelepaticaGratisUsada`).
  const restauracaoPsionica = {
    disponivel: !!psionicoEntry && temRestauracaoPsionica(psionicoEntry.nivel),
    usada: restauracaoPsionicaUsada,
    dadosGastos: dadosEnergiaPsionicaGasto,
    onUsar: (): boolean => {
      if (!podeUsarRestauracaoPsionica(restauracaoPsionicaUsada, dadosEnergiaPsionicaGasto)) return false;
      setDadosEnergiaPsionicaGasto(0);
      setRestauracaoPsionicaUsada(true);
      return true;
    },
  };
  function gastarPontoDeFoco(): boolean {
    if (pontosDeFocoRestantes <= 0) return false;
    setPontosDeFocoGasto((v) => v + 1);
    return true;
  }
  // Metabolismo Incomum (Monge nível 2, ver sdd/sdd-monge.md seção 8)
  // — oferecido ao rolar Iniciativa, mesmo quando não há Foco gasto
  // (a característica também cura PV: "jogue seu dado de Artes
  // Marciais e recupere PV igual ao seu nível de Monge mais o valor
  // jogado" — planilha "Características de Classe", Monge nível 2).
  const metabolismoIncomumDisponivel = classeMonge !== null && mongeEntry !== undefined && mongeEntry.nivel >= 2 && !metabolismoIncomumUsado;
  const ladosArtesMarciaisMonge = classeMonge && mongeEntry ? ladosDadoArtesMarciais(classeMonge, mongeEntry.nivel) : 0;
  function confirmarMetabolismoIncomum() {
    setPontosDeFocoGasto(0);
    setMetabolismoIncomumUsado(true);
  }
  const armaduraPesadaEquipada = armaduraEquipadaCatalogo?.categoria.startsWith('Armadura Pesada') ?? false;
  const temVigorImplacavel = selecao.especie === 'Orc';
  const usosConhecimentoDePedrasMaximo = selecao.especie === 'Anão' && classe ? bonusProficiencia(classe, nivelTotalAtual) : 0;
  const usosConhecimentoDePedrasRestantes = Math.max(0, usosConhecimentoDePedrasMaximo - conhecimentoDePedrasGasto);
  const usosPicoDeAdrenalinaMaximo = selecao.especie === 'Orc' && classe ? bonusProficiencia(classe, nivelTotalAtual) : 0;
  const usosPicoDeAdrenalinaRestantes = Math.max(0, usosPicoDeAdrenalinaMaximo - picoDeAdrenalinaGasto);
  const especieAtual = especies.find((e) => e.nome === selecao.especie) ?? null;
  const ataqueDeSoproDisponivel = selecao.especie === 'Draconato';
  const usosAtaqueDeSoproMaximo = ataqueDeSoproDisponivel && classe ? bonusProficiencia(classe, nivelTotalAtual) : 0;
  const usosAtaqueDeSoproRestantes = Math.max(0, usosAtaqueDeSoproMaximo - ataqueDeSoproGasto);
  const cdAtaqueDeSopro = 8 + modificador(conValorFinal) + bonusProficienciaAtual;
  const explicacaoCdAtaqueDeSopro = explicarCdAtaqueDeSopro(modificador(conValorFinal), bonusProficienciaAtual);
  const numDadosAtaqueDeSopro = dadosAtaqueDeSopro(nivelTotalAtual);
  const tipoDanoAtaqueDeSopro = especieAtual ? tipoDanoSubescolha(especieAtual, selecao) : null;
  const vooDraconicoDisponivel = selecao.especie === 'Draconato' && nivelTotalAtual >= 5;
  const ancestralidadeGiganteEscolhida = selecao.especie === 'Golias' ? selecao.subescolhaEspecieEscolhida : null;
  const usosAncestralidadeGiganteMaximo =
    ancestralidadeGiganteEscolhida && classe ? bonusProficiencia(classe, nivelTotalAtual) : 0;
  const usosAncestralidadeGiganteRestantes = Math.max(0, usosAncestralidadeGiganteMaximo - ancestralidadeGiganteGasto);
  const formaGrandeDisponivel = selecao.especie === 'Golias' && nivelTotalAtual >= 5;
  const modConstituicaoAtual = modificador(conValorFinal);
  // Bug real corrigido (2026-10, achado testando E6c-a): sem `useMemo`, esse
  // array nascia de novo a CADA render — os `useEffect` de Surto Psiônico e
  // Força Vital Incandescente (abaixo) dependem dele, chamam `registrarX(...)`
  // com objeto novo a cada vez, e o `setState` do RollContext disparava
  // re-render de volta na Ficha — loop infinito só pra quem tem Psiônico
  // nível 7+/20 ("Maximum update depth exceeded" no console, botão de
  // Voltar e outros toques parando de responder no celular enquanto o loop
  // consumia a thread principal). Memoizado pelas únicas 2 entradas reais.
  const reservaDadosDeVida = useMemo(
    () =>
      reservaDeDadosDeVida(
        classesAtual,
        (nome) => catalogoClasses.find((c) => c.nome === nome)?.dadoDeVida,
        dadosDeVidaGastos,
      ),
    [classesAtual, dadosDeVidaGastos],
  );
  const maosCurativasDisponivel = selecao.especie === 'Aasimar';
  const dadosMaosCurativas = bonusProficienciaAtual;
  const revelacaoCelestialDisponivel = selecao.especie === 'Aasimar' && nivelTotalAtual >= 3;
  const opcoesRevelacaoCelestial = especieAtual ? opcoesEscolhaReutilizavel(especieAtual) ?? [] : [];
  const danoBonusRevelacaoCelestial = bonusProficienciaAtual;
  const carValorFinal = valorFinalAtributo(selecao, 'CAR') ?? 10;
  const cdMantoNecrotico = 8 + modificador(carValorFinal) + bonusProficienciaAtual;
  const falarComAnimaisGnomoDisponivel =
    selecao.especie === 'Gnomo' && selecao.subescolhaEspecieEscolhida === 'Gnomo do Bosque';
  const usosFalarComAnimaisGnomoMaximo =
    falarComAnimaisGnomoDisponivel && classe ? bonusProficiencia(classe, nivelTotalAtual) : 0;
  const usosFalarComAnimaisGnomoRestantes = Math.max(0, usosFalarComAnimaisGnomoMaximo - falarComAnimaisGnomoGasto);
  // G3.4 (foco de saúde do projeto, ver EmDevB.md): consolida os
  // 11 `caracteristicaSubclasseDesbloqueada(subclasse, ID, nível)`
  // (mesmos 2 primeiros argumentos sempre, só o ID muda) numa chamada
  // só — os nomes locais abaixo continuam exatamente os mesmos de
  // antes, só a forma de calculá-los mudou.
  const {
    legiaoDosMortos: legiaoDosMortosDisponivel,
    grimorioDeNecromancia: colheitaMacabraDisponivel,
    colheitaDosMortos: colheitaDosMortosDisponivel,
    mestreDaMorte: mestreDaMorteDisponivel,
    magiasDePactoDoInfero: magiasPactoDoInferoDisponivel,
    magiasDoJuramentoDaDevocao: magiasJuramentoDaDevocaoDisponivel,
    magiasDoPsicinetico: magiasPsicineticoDisponivel,
    tecnicasTelecineticas: temTecnicasTelecineticas,
    telecinesePoderoso: temTelecinesePoderoso,
    transeDestrutivo: temTranseDestrutivo,
    campoDeRebatimento: temCampoDeRebatimento,
    esmagamentoTelecineticoAprimorado: temEsmagamentoTelecineticoAprimorado,
    telecineseIntensificada: temTelecineseIntensificada,
    armaSagrada: armaSagradaDisponivel,
    resplendorSagrado: resplendorSagradoDisponivel,
    palavrasDeInterrupcao: palavrasDeInterrupcaoDisponivel,
    periciaInigualavel: periciaInigualavelDisponivel,
    bencaoDoTenebroso: bencaoDoTenebrosoDisponivel,
    aSorteDoProprioTenebroso: sorteDoTenebrosoDisponivel,
    resistenciaInfera: resistenciaInferaDisponivel,
    lancarNoInferno: lancarNoInfernoDisponivel,
    vitalidadeDaArvore: vitalidadeDaArvoreDisponivel,
    ramosDaArvore: ramosDaArvoreDesbloqueada,
    raizesDevastadoras: raizesDevastadorasDesbloqueada,
    percorrerArvore: percorrerArvoreDesbloqueada,
  } = caracteristicasDeSubclasse(classesCtx, [
    'legiaoDosMortos',
    'grimorioDeNecromancia',
    'colheitaDosMortos',
    'mestreDaMorte',
    'magiasDePactoDoInfero',
    'magiasDoJuramentoDaDevocao',
    'magiasDoPsicinetico',
    'tecnicasTelecineticas',
    'telecinesePoderoso',
    'transeDestrutivo',
    'campoDeRebatimento',
    'esmagamentoTelecineticoAprimorado',
    'telecineseIntensificada',
    'armaSagrada',
    'resplendorSagrado',
    'palavrasDeInterrupcao',
    'periciaInigualavel',
    'bencaoDoTenebroso',
    'aSorteDoProprioTenebroso',
    'resistenciaInfera',
    'lancarNoInferno',
    'vitalidadeDaArvore',
    'ramosDaArvore',
    'raizesDevastadoras',
    'percorrerArvore',
  ]);
  // Campo de Rebatimento (Psiônico, subclasse Psicinético, nível 6, E6c-d) — mesmo padrão de
  // Retaliação Psíquica (Reação, gasta 1 Dado de Energia Psiônica, CD de conjuração do Psiônico),
  // só que gatilho é "você conjurou Escudo Arcano e o ataque errou" (narrativo, fora do alcance
  // do app) em vez de uma Disciplina Psiônica conhecida.
  const campoDeRebatimento = {
    disponivel: temCampoDeRebatimento,
    dadosRestantes: dadosEnergiaRestantes,
    dadosLados: dadosEnergiaLados,
    cd: classePsionico ? (calcularResumoConjuracao(selecao, classePsionico, nivelTotalAtual)?.cd ?? null) : null,
    onGastarDado: (): boolean => {
      if (!podeAtivarCampoDeRebatimento(psionicoEntry?.nivel ?? 0, dadosEnergiaRestantes)) return false;
      setDadosEnergiaPsionicaGasto((v) => v + 1);
      return true;
    },
  };
  // Esmagamento Telecinético Aprimorado (Psiônico, subclasse Psicinético, nível 10, E6c-e) — não
  // tem CD própria (a salvaguarda é sempre da magia Esmagamento Telecinético em si).
  const esmagamentoAprimorado = {
    disponivel: temEsmagamentoTelecineticoAprimorado,
    dadosRestantes: dadosEnergiaRestantes,
    dadosLados: dadosEnergiaLados,
    onGastarDado: (): boolean => {
      if (!temEsmagamentoTelecineticoAprimorado || dadosEnergiaRestantes <= 0) return false;
      setDadosEnergiaPsionicaGasto((v) => v + 1);
      return true;
    },
  };
  // Telecinese Intensificada (Psiônico, subclasse Psicinético, nível 14, E6c-g) — gasta 4 Dados de
  // Energia Psiônica (os 2 jeitos de conjurar custam o mesmo, a escolha "sem Concentração" é de
  // graça em cima disso).
  const telecineseIntensificada = {
    disponivel: temTelecineseIntensificada,
    dadosRestantes: dadosEnergiaRestantes,
    dadosLados: dadosEnergiaLados,
    onGastarDados: (): boolean => {
      if (!temTelecineseIntensificada || dadosEnergiaRestantes < 4) return false;
      setDadosEnergiaPsionicaGasto((v) => v + 4);
      return true;
    },
  };
  // Nível da CLASSE dona de cada característica que escala por ele (nunca o da classe em foco, nunca o total).
  const nivelFuriaImplacavel = donaDaCaracteristica(classesCtx, ID_CARACTERISTICA_CLASSE.furiaImplacavel)?.nivel ?? 0;
  const nivelVitalidadeDaArvore = donaDaCaracteristicaDeSubclasse(classesCtx, 'vitalidadeDaArvore')?.nivel ?? 0;
  const nivelBencaoDoTenebroso = donaDaCaracteristicaDeSubclasse(classesCtx, 'bencaoDoTenebroso')?.nivel ?? 0;
  const nivelRecuperarFolego = donaDaCaracteristica(classesCtx, 'Recuperar Fôlego')?.nivel ?? 0;
  const nivelIndomavel = donaDaCaracteristica(classesCtx, 'Indomável')?.nivel ?? 0;
  // G3.3 (foco de saúde do projeto, ver EmDevB.md): todo o bloco de
  // magia/conjuração/pool combinado (antes ~150 linhas soltas aqui)
  // agora mora em `useMagiasEConjuracao` — cópia literal, mesmos nomes
  // locais de sempre, nada de comportamento mudou.
  const {
    conjura,
    espacos,
    ponte,
    chaveDoPoolDeMagia,
    espacosParaConjurar,
    espacosGastosParaConjurar,
    memorizarMagiaDisponivel,
    livroDeMagias,
    adeptoDeRitualDisponivel,
    magiasRituaisDoLivro,
    maestriaDeMagiasDisponivel,
    magiasMaestriaDoLivro,
    assinaturaMagicaDisponivel,
    magiasAssinaturaDoLivro,
    truquePotenteAtivo,
    evocacaoPotencializadaAtiva,
    sobrecargaAtiva,
    usaRedefPorDescanso,
    magiasGratisConcedidas,
    formasFamiliarElegiveis,
    formasFamiliarMortoVivoElegiveis,
    modIntAtual,
    personagemEstaEnsanguentado,
    opcoesColheitaDosMortosAtuais,
    pvTempMestreDaMorteAtual,
    petsMortoVivoAtuais,
    mestreDaMorteExplosaoLiberadaAtual,
    astuciaMagicaDisponivel,
    contatarPatronoDisponivel,
    contatoExtraplanar,
    magiasFixasClasseAtuais,
    magiasFixasClassePreparadas,
    magiasFixasClasseNomeConcedente,
    arcanaMisticaEscolhidas,
    espacoPactoAtual,
    astuciaMagicaRecupera,
    sentidos,
    magiasPactoDoInferoAtuais,
    magiasJuramentoDaDevocaoAtuais,
    magiasPsicineticoAtuais,
    magiasEspecieAtuais,
    magiasSubclasseAtuais,
    magiasTalentoOrigemAtuais,
    magiaIniciadaOrigemAtual,
    magiaIniciadaEspecieAtual,
    magiasTalentoGeralAtuais,
    magiasGratisTalentoGeral,
    ritualRapidoDisponivel,
    ritualRapidoGasto,
    acoesGenericasBonus,
    magiasPreparadasReacao,
    magiasPreparadasBonus,
    magiasPreparadasAcao,
    truquesAcao,
    truquesBonus,
  } = useMagiasEConjuracao({
    classe,
    personagem,
    selecao,
    classesAtual,
    classeAtivaNome,
    classeAtivaEntry,
    espacosGastosPorClasseECirculo,
    espacosGastosPorCirculo,
    talentosEfetivos,
    truquesAtuais,
    magiasPreparadasAtuais,
    magiasDescobertasMagicasAtuais,
    livroDasSombrasAtuais,
    livroDeMagiasAtuais,
    invocacoesMisticasAtuais,
    pets,
    atributos,
    arcanaMisticaAtuais,
    maestriaDeMagiasAtuais,
    assinaturaMagicaAtuais,
    escolhaMagiaTalentoGeral,
    magiasGratisGastas,
    nivelTotalAtual,
    origemPersonagem,
    pvAtual,
    mestreDaMorteDisponivel,
    magiasPactoDoInferoDisponivel,
    magiasJuramentoDaDevocaoDisponivel,
    magiasPsicineticoDisponivel,
    temTelecinesePoderoso,
  });
  const modAcertoConjuracao = calcularModAcertoConjuracao(selecao, classe, nivelTotalAtual);
  const explicacaoAcertoConjuracao = explicarModAcertoConjuracao(selecao, classe, nivelTotalAtual);
  const explicacaoCdConjuracao = explicarCdConjuracao(selecao, classe, nivelTotalAtual);
  // Entrega 5c (Multiclasse, ver EmDev.md) — CD/Ataque Mágico dependem
  // do atributo de conjuração de CADA classe (Bardo usa CAR, Mago usa
  // INT — números DIFERENTES de verdade, não só cosmético), então o
  // resumo do topo da aba Magias/Combate mostra 1 bloco por classe
  // conjuradora, não só o da classe ativa. `calcularResumoConjuracao`
  // já devolve `null` pra classe sem atributo de conjuração mapeado
  // (Guerreiro, Bárbaro etc.) — filtra sozinho quem não conjura.
  const resumosPorClasse = classesAtual
    .map((entry) => {
      const classeObj = catalogoClasses.find((c) => c.nome === entry.classe) ?? null;
      const resumo = calcularResumoConjuracao(selecao, classeObj, nivelTotalAtual);
      if (!resumo) return null;
      return {
        classeNome: entry.classe,
        resumo,
        explicacaoAcerto: explicarModAcertoConjuracao(selecao, classeObj, nivelTotalAtual),
        explicacaoCd: explicarCdConjuracao(selecao, classeObj, nivelTotalAtual),
      };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);
  // Talentos cujo atributo de conjuração não vem de classe nenhuma —
  // Grupo 1 (`usaAtributoProprioAsi`: Telecinético, Telepático, Tocado
  // pela Sombra/Fadas, Conjurador Ritualista, Envenenador — atributo
  // derivado do ASI do próprio talento) OU Talento Selvagem (Psiônico
  // UA 2025 — escolha livre, sem ASI, mesmo caso de Iniciado em
  // Magia). Mesma "classeNome" sentinela (o NOME do talento) usada
  // como `classe`/`classeDonaDaMagia` em `useMagiasEConjuracao.ts`,
  // pra `modAcertoConjuracaoPorClasse`/`cdConjuracaoPorClasse`
  // acharem o resumo certo em vez de caírem na classe ativa. Ver
  // `sdd/sdd-atributo-talento.md` e `sdd/sdd-talentos-selvagens.md`.
  // Sem entrada ainda (`undefined`) até o jogador escolher o atributo
  // no Level Up — nesse meio-tempo, cai no fallback normal (classe
  // ativa) como já era antes desta entrega.
  const resumosTalentoConjuracao: typeof resumosPorClasse = talentosEfetivos
    .map((id) => talentos.find((t) => t.id === id) ?? null)
    .filter((t): t is Talento => !!t && (t.usaAtributoProprioAsi === true || t.categoria === 'Talento Selvagem'))
    .map((t) => {
      const atributo = escolhaAtributoTalentoGeral[t.id] as Atributo | undefined;
      if (!atributo) return null;
      const valor = valorFinalAtributo(selecao, atributo);
      if (valor === null) return null;
      const resumo = resumoConjuracaoDeTalento(atributo, valor, bonusProficienciaAtual);
      return { classeNome: t.nome, resumo, explicacaoAcerto: null, explicacaoCd: null };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);
  // Iniciado em Magia (Origem ou Versátil/Espécie) — mesma ideia, mas
  // o atributo é escolhido livremente (sem ASI), já numa gaveta
  // própria (`atributoMagiaIniciadaEscolhido`/`...EspecieEscolhido`);
  // as 2 fontes são independentes e podem ter escolhido atributos
  // DIFERENTES, por isso 2 sentinelas separadas. "(Espécie)" só entra
  // na 2ª pra não colidir com a 1ª quando as duas existem juntas.
  const resumoIniciadoEmMagiaOrigem =
    selecao.atributoMagiaIniciadaEscolhido && valorFinalAtributo(selecao, selecao.atributoMagiaIniciadaEscolhido) !== null
      ? {
          classeNome: 'Iniciado em Magia',
          resumo: resumoConjuracaoDeTalento(
            selecao.atributoMagiaIniciadaEscolhido,
            valorFinalAtributo(selecao, selecao.atributoMagiaIniciadaEscolhido)!,
            bonusProficienciaAtual,
          ),
          explicacaoAcerto: null,
          explicacaoCd: null,
        }
      : null;
  const resumoIniciadoEmMagiaEspecie =
    selecao.atributoMagiaIniciadaEspecieEscolhido &&
    valorFinalAtributo(selecao, selecao.atributoMagiaIniciadaEspecieEscolhido) !== null
      ? {
          classeNome: 'Iniciado em Magia (Espécie)',
          resumo: resumoConjuracaoDeTalento(
            selecao.atributoMagiaIniciadaEspecieEscolhido,
            valorFinalAtributo(selecao, selecao.atributoMagiaIniciadaEspecieEscolhido)!,
            bonusProficienciaAtual,
          ),
          explicacaoAcerto: null,
          explicacaoCd: null,
        }
      : null;
  const resumosPorClasseComTalentos: typeof resumosPorClasse = [
    ...resumosPorClasse,
    ...resumosTalentoConjuracao,
    ...(resumoIniciadoEmMagiaOrigem ? [resumoIniciadoEmMagiaOrigem] : []),
    ...(resumoIniciadoEmMagiaEspecie ? [resumoIniciadoEmMagiaEspecie] : []),
  ];
  // Entrega 5f (Multiclasse) — cada classe tem sua PRÓPRIA cota de
  // Truques Conhecidos/Magias Preparadas, então o aviso "faltam X"
  // (e a tela de completar) precisam ser por classe, não só da
  // classe "em foco" (conceito que não existe mais). Vazio = ninguém
  // com déficit.
  const deficitsTruques = classesAtual
    .map((entry) => {
      const classeObj = catalogoClasses.find((c) => c.nome === entry.classe) ?? null;
      const faltam = deficitTruques(classeObj, entry.nivel, truquesAtuais);
      return faltam > 0 ? { classeNome: entry.classe, faltam } : null;
    })
    .filter((d): d is NonNullable<typeof d> => d !== null);
  const deficitsMagiasPreparadas = classesAtual
    .map((entry) => {
      const classeObj = catalogoClasses.find((c) => c.nome === entry.classe) ?? null;
      const faltam = deficitMagiasPreparadas(classeObj, entry.nivel, magiasPreparadasAtuais);
      return faltam > 0 ? { classeNome: entry.classe, faltam } : null;
    })
    .filter((d): d is NonNullable<typeof d> => d !== null);
  const donaInspiracao = donaDaCaracteristica(classesCtx, 'Inspiração de Bardo');
  const usosInspiracaoMax = usosInspiracaoMaximo(selecao, donaInspiracao?.classe ?? null, donaInspiracao?.nivel ?? 0);
  const usosInspiracaoRestantes = Math.max(0, usosInspiracaoMax - inspiracaoGasto);
  // Recursos de classe com contador, de TODAS as classes (não só a em foco) —
  // área passiva da aba Combate. Ver `core/recursosVisiveis.ts`.
  const recursosDeClasse = montarRecursosVisiveis({
    classes: classesAtual,
    catalogo: catalogoClasses,
    selecao,
    gastos: {
      furia: furiaGasto,
      folego: folegoGasto,
      canalizarDivindade: canalizarDivindadeGasto,
      inspiracao: inspiracaoGasto,
      maosConsagradas: maosConsagradasGasto,
      pontosDeFoco: pontosDeFocoGasto,
      dadosEnergiaPsionica: dadosEnergiaPsionicaGasto,
      espacosPorClasseECirculo: espacosGastosPorClasseECirculo,
    },
  });
  const tamanhoDadoInspiracao = dadoInspiracao(donaInspiracao?.classe ?? null, donaInspiracao?.nivel ?? 0);
  const fonteDeInspiracao = fonteDeInspiracaoDesbloqueada(donaInspiracao?.classe ?? null, donaInspiracao?.nivel ?? 0);
  const numAtaquesBase = maiorNumeroDeAtaques(classesCtx);
  const indomavelMaximo = repeticoesDaCaracteristica(classesCtx, 'Indomável');
  const indomavelRestantes = Math.max(0, indomavelMaximo - indomavelGasto);
  const pontosDeSorteDisponivel = efeitoMecanicoDoTalento(talentosEfetivos, 'pontos-de-sorte') !== null;
  const danoDesarmadoRerollDisponivel = efeitoMecanicoDoTalento(talentosEfetivos, 'dado-ataque-desarmado') !== null;
  const perfuradorDisponivel = temPerfurador(talentosEfetivos);
  const pontosDeSorteMaximo = pontosDeSorteDisponivel ? bonusProficienciaAtual : 0;
  const pontosDeSorteRestantes = Math.max(0, pontosDeSorteMaximo - pontosDeSorteGasto);
  const surtoMaximo = repeticoesDaCaracteristica(classesCtx, 'Surto de Ação');
  const surtoRestantes = Math.max(0, surtoMaximo - surtoGasto);
  const mestreTatico = detalheDaCaracteristica(classesCtx, 'Mestre Tático');
  const ataquesEstudados = detalheDaCaracteristica(classesCtx, 'Ataques Estudados');
  const ajusteTatico = detalheDaCaracteristica(classesCtx, 'Ajuste Tático');
  const contraEncantamentoDisponivel = temCaracteristica(classesCtx, 'Contra-Encantamento');
  const inspiracaoSuperiorDesbloqueada = temCaracteristica(classesCtx, 'Inspiração Superior');
  const temSentidoDePerigo = temCaracteristica(classesCtx, ID_CARACTERISTICA_CLASSE.sentidoDePerigo);
  const temAtaqueImprudente = temCaracteristica(classesCtx, ID_CARACTERISTICA_CLASSE.ataqueImprudente);
  const tipoDanoTrocaSelvagemAtual = tipoDanoTrocaTalentoSelvagem(talentosEfetivos);
  // Grupo B dos Talentos Selvagens (Clarividência/Empata) — mesmo
  // cálculo de usos de `usosAncestralidadeGiganteMaximo` abaixo.
  const acaoVantagemSelvagemAtual = acaoVantagemTalentoSelvagem(talentosEfetivos);
  const usosVantagemTalentoSelvagemMaximo = acaoVantagemSelvagemAtual && classe ? bonusProficiencia(classe, nivelTotalAtual) : 0;
  const usosVantagemTalentoSelvagemRestantes = Math.max(0, usosVantagemTalentoSelvagemMaximo - vantagemTalentoSelvagemGasto);
  // Grupo C dos Talentos Selvagens (Modelador de Carne/Trapaceiro
  // Psiônico) — mesmo cálculo de usos do Grupo B acima.
  const testeBonificadoSelvagemAtual = testeBonificadoTalentoSelvagem(talentosEfetivos);
  const usosTesteBonificadoTalentoSelvagemMaximo = testeBonificadoSelvagemAtual && classe ? bonusProficiencia(classe, nivelTotalAtual) : 0;
  const usosTesteBonificadoTalentoSelvagemRestantes = Math.max(
    0,
    usosTesteBonificadoTalentoSelvagemMaximo - testeBonificadoTalentoSelvagemGasto,
  );
  // Biocinese (Talento Selvagem, E7) — mesmo cálculo de usos do Grupo B/C acima.
  const temBiocineseAtivo = temBiocinese(talentosEfetivos);
  const usosBiocineseMaximo = temBiocineseAtivo && classe ? bonusProficiencia(classe, nivelTotalAtual) : 0;
  const usosBiocineseRestantes = Math.max(0, usosBiocineseMaximo - biocineseTalentoGasto);
  // Sussurrador Mental (Talento Selvagem, E7) — 1 uso só, sem Bônus de
  // Proficiência envolvido.
  const temSussurradorMentalAtivo = temSussurradorMental(talentosEfetivos);
  const temInstintosPrimitivos = temCaracteristica(classesCtx, ID_CARACTERISTICA_CLASSE.instintosPrimitivos);
  const temGolpeBrutal = temCaracteristica(classesCtx, ID_CARACTERISTICA_CLASSE.golpeBrutal);
  /** 0 = ainda não chegou no nível 13; 1 = nível 13-16 (+2 efeitos);
   * 2 = nível 17+ (2d10, escolhe 2 efeitos de uma vez) — mesmo padrão
   * de "conta repetições do mesmo nome" já usado por Indomável/Surto
   * de Ação (2 níveis de característica com o MESMO nome). */
  const golpeBrutalFortalecidoCount = repeticoesDaCaracteristica(classesCtx, ID_CARACTERISTICA_CLASSE.golpeBrutalFortalecido);
  const golpeBrutalDados = golpeBrutalFortalecidoCount >= 2 ? 2 : 1;
  const golpeBrutalEfeitosNivel13 = golpeBrutalFortalecidoCount >= 1;
  const golpeBrutalEscolhas = golpeBrutalFortalecidoCount >= 2 ? 2 : 1;
  const temFuriaImplacavel = temCaracteristica(classesCtx, ID_CARACTERISTICA_CLASSE.furiaImplacavel);
  /** Salvaguarda de Constituição do personagem — reaproveitada pela
   * própria Fúria Implacável pra rolar o d20 dela (ver
   * `rolarFuriaImplacavel`), em vez de mandar o jogador pra aba
   * Atributos. */
  const salvaguardaCon = salvaguardas.find((s) => s.atributo === 'CON') ?? null;
  const temFuriaPersistente = temCaracteristica(classesCtx, ID_CARACTERISTICA_CLASSE.furiaPersistente);
  /** Botão "Recuperar Fúria" só aparece com a característica, pelo
   * menos 1 uso gasto pra recuperar de verdade, e ainda não usada
   * desde o último Descanso Longo — regra real não trava no instante
   * exato de rolar Iniciativa (ver `EmDevB.md`, B4.7). */
  const furiaPersistenteDisponivel = temFuriaPersistente && furiaGasto > 0 && !furiaPersistenteUsada;
  const temForcaIndomavel = temCaracteristica(classesCtx, ID_CARACTERISTICA_CLASSE.forcaIndomavel);
  const forValorFinal = aplicarCampeaoPrimitivo(valorFinalAtributo(selecao, 'FOR') ?? 10, 'FOR', temCampeaoPrimitivo);
  const sorteDoTenebrosoMaximo = sorteDoTenebrosoDisponivel ? usosSorteDoTenebroso(carMod) : 0;
  const sorteDoTenebrosoRestantes = Math.max(0, sorteDoTenebrosoMaximo - sorteDoTenebrosoGasto);
  const equipadoAtual = resumoEquipado(itensMochila);
  // Deslocamento (uma função soma tudo — ver `core/deslocamento.ts`): espécie/sub-espécie + classe +
  // talentos + armadura/escudo + efeitos ativos. Aparece na aba Atributos (caixa com ⓘ) e no Combate.
  const opcaoSubespecieAtual = especieAtual?.opcoesSubescolha?.find((o) => o.nome === selecao.subescolhaEspecieEscolhida) ?? null;
  const classeBarbaroDesloc = entradaBarbaro && classeCatalogoBarbaro ? classeCatalogoBarbaro : null;
  const deslocamento = calcularDeslocamento({
    baseEspecieM: deslocamentoDaEspecie(especieAtual?.deslocamento),
    baseSubespecieM: opcaoSubespecieAtual?.deslocamentoMetros ?? null,
    rotuloSubespecie: opcaoSubespecieAtual?.nome ?? null,
    armaduraEquipada: estaEquipado(itemArmaduraEquipada),
    armaduraPesada: armaduraPesadaEquipada,
    escudoEquipado: estaEquipado(equipadoAtual.escudo),
    forcaMinimaArmadura: forcaMinimaDaArmadura(armaduraEquipadaCatalogo?.forcaMinima),
    forcaPersonagem: forValorFinal,
    bonusMovimentoSemArmaduraM: classeMonge && mongeEntry ? bonusMovimentoSemArmadura(classeMonge, mongeEntry.nivel) : 0,
    temMovimentoRapido:
      classeBarbaroDesloc !== null &&
      entradaBarbaro !== undefined &&
      caracteristicaDesbloqueada(classeBarbaroDesloc, ID_CARACTERISTICA_CLASSE.movimentoRapido, entradaBarbaro.nivel) !== null,
    temVelocista: talentosEfetivos.includes('velocista'),
    temDadivaDaVelocidade: talentosEfetivos.includes('dadiva-da-velocidade'),
    formaGrandeAtiva,
    passoDestrutivoAtivo: passoDestrutivoAtivoTurno,
    zeradoPor: miraFirmeTurno ? 'Mira Firme (até o fim do turno)' : null,
    niveisExaustao: 0,
    velocidadesEspeciais: [
      ...(sintoniaElementalAtiva && mongeEntry && mongeEntry.subclasse === 'Combatente dos Elementos' && mongeEntry.nivel >= 11
        ? [{ rotulo: 'Voo e Natação (Passo dos Elementos)', valor: 'igual ao Deslocamento' }]
        : []),
      ...(revelacaoCelestialFormaAtiva === 'Asas Celestiais' ? [{ rotulo: 'Voo (Asas Celestiais)', valor: 'igual ao Deslocamento' }] : []),
    ],
  });
  const deslocamentoTexto = formatarMetros(deslocamento.totalM);
  const armaEquipada = equipadoAtual.maoPrincipal;
  const armaEquipadaCatalogo = armaEquipada ? armas.find((a) => a.nome === armaEquipada.nome) : undefined;
  const armaEquipadaEhCorpoACorpo = armaEquipadaCatalogo ? !armaEquipadaCatalogo.categoria.includes('à Distância') : false;
  const temMestreArmasGrandes = efeitoMecanicoDoTalento(talentosEfetivos, 'dano-extra-e-cortar-arma-pesada') !== null;
  // Cortar só pode ser oferecido com arma Corpo a Corpo (regra real) —
  // gate usado tanto pro botão manual "Reduziu a 0 PV?" quanto pro
  // useEffect de detecção automática de Crítico, mais abaixo.
  const podeOferecerCortar = temMestreArmasGrandes && armaEquipadaEhCorpoACorpo;
  // Golpe de Escudo (Mestre em Escudos) — precisa de arma Corpo a
  // Corpo (mesma checagem de Cortar) + Escudo equipado.
  const temMestreEmEscudos = efeitoMecanicoDoTalento(talentosEfetivos, 'golpe-de-escudo') !== null;
  const podeOferecerGolpeDeEscudo = temMestreEmEscudos && armaEquipadaEhCorpoACorpo && equipadoAtual.escudo !== null;
  const explicacaoCdGolpeDeEscudo = podeOferecerGolpeDeEscudo
    ? explicarCdGolpeDeEscudo(forMod, bonusProficienciaAtual)
    : null;
  // Ramos da Árvore (Bárbaro, Trilha da Árvore do Mundo, nível 6) — só
  // com a Fúria ativa (o próprio texto da característica: "enquanto sua
  // Fúria estiver ativa").
  const podeOferecerRamosDaArvore = ramosDaArvoreDesbloqueada && furiaAtiva;
  const explicacaoCdRamosDaArvore = podeOferecerRamosDaArvore
    ? explicarCdRamosDaArvore(forMod, bonusProficienciaAtual)
    : null;
  // Percorrer a Árvore (Bárbaro, Trilha da Árvore do Mundo, nível 14) —
  // só com a Fúria ativa, mesma condição de Ramos da Árvore. Card
  // informativo (sem CD/rolagem — é só teleporte) + 1 toggle real pra
  // "usei a versão estendida (45m) nesta Fúria".
  const podeOferecerPercorrerArvore = percorrerArvoreDesbloqueada && furiaAtiva;
  // Raízes Devastadoras (Bárbaro, Trilha da Árvore do Mundo, nível 10)
  // — diferente das 2 características acima, o texto NÃO menciona
  // Fúria ("durante o seu turno..."), então não trava em `furiaAtiva`.
  // Só precisa do nível/subclasse desbloqueados + a arma do ataque
  // PRINCIPAL ter a propriedade Pesada ou Versátil (mesmo padrão de
  // checagem de propriedade de arma que `core/ataque.ts` já usa pra
  // Mestre em Armas Grandes).
  const armaEquipadaPesadaOuVersatil =
    armaEquipadaCatalogo?.propriedades.includes('Pesada') ||
    armaEquipadaCatalogo?.propriedades.includes('Versátil') ||
    false;
  const podeOferecerRaizesDevastadoras = raizesDevastadorasDesbloqueada && armaEquipadaPesadaOuVersatil;
  const explicacaoCdRaizesDevastadoras = podeOferecerRaizesDevastadoras
    ? explicarCdRaizesDevastadoras(forMod, bonusProficienciaAtual)
    : null;
  const ataque = classe
    ? ataqueAtual(
        armaEquipada?.nome ?? null,
        classe,
        personagem.nivel,
        forMod,
        desMod,
        armaEquipada?.duasMaosAtivo === true,
        personagem.estiloDeLuta,
        equipadoAtual.maoSecundaria !== null,
        armaEquipada?.armaDePacto ? carMod : undefined,
        talentosEfetivos,
        furiaAtiva ? furiaBonusDano : 0,
      )
    : null;
  const numAtaques = Math.max(
    numAtaquesBase,
    1 + ataqueExtraDoPactoDaLamina(invocacoesMisticasAtuais, armaEquipada?.armaDePacto === true),
  );
  // Arma Sagrada (Paladino, Juramento da Devoção, nível 3) — a arma
  // elegível é sempre a atualmente equipada pro "Atacar" (o app só
  // rastreia 1 por vez, ver `core/armaSagrada.ts`). O bônus só entra
  // na rolagem quando a arma atual segue elegível NO MOMENTO do
  // ataque (trocar de arma com o toggle ativo não desliga sozinho,
  // só muda quem recebe o bônus — decisão confirmada com o Osmar).
  const armaSagradaArmaElegivel = ataque ? armaElegivelParaArmaSagrada(ataque.nome, ataque.info.corpoACorpo) : false;
  const bonusArmaSagradaAtual = armaSagradaAtiva && armaSagradaArmaElegivel ? bonusArmaSagrada(carMod) : 0;
  // Resplendor Sagrado (nível 20) — só o valor de dano informativo
  // (mod. Carisma + Bônus de Proficiência), pro jogador aplicar
  // manualmente no inimigo (textonly, ver core/resplendorSagrado.ts).
  const danoResplendorSagradoAtual = danoResplendorSagrado(carMod, bonusProficienciaAtual);
  const ataqueBonus = classe
    ? ataqueBonusMaoSecundaria(
        armaEquipada?.nome ?? null,
        equipadoAtual.maoSecundaria?.nome ?? null,
        classe,
        personagem.nivel,
        forMod,
        desMod,
        personagem.estiloDeLuta,
        talentosEfetivos,
        furiaAtiva ? furiaBonusDano : 0,
      )
    : null;
  // Torrente de Golpes (Monge, Ação Bônus) — sempre Ataque Desarmado,
  // nunca a arma equipada (regra real: a técnica É esse ataque). Usa
  // `classeMonge`/`mongeEntry.nivel` (não `classe`/`personagem.nivel`)
  // pelo mesmo motivo de `pontosDeFocoMaximo` acima. Ver
  // sdd/sdd-monge.md seção 5.
  const ataqueTorrente =
    classeMonge && mongeEntry
      ? ataqueDesarmado(classeMonge, mongeEntry.nivel, forMod, talentosEfetivos, furiaAtiva ? furiaBonusDano : 0, desMod)
      : null;

  // Ataque de Oportunidade (Reação, todas as classes) — ver `core/ataque.ts`.
  const ataqueOportunidade =
    classe && ataque
      ? ataqueDeOportunidade(
          ataque,
          ataqueTorrente ??
            ataqueDesarmado(classe, personagem.nivel, forMod, talentosEfetivos, furiaAtiva ? furiaBonusDano : 0, desMod),
        )
      : null;

  // Esmagador/Talhador — só oferece quando o ataque PRINCIPAL causa o
  // tipo de dano certo (Mão Secundária fica de fora, mesmo escopo do
  // Golpe de Escudo), tem o talento, e ainda não usou neste turno.
  const temEsmagador = efeitoMecanicoDoTalento(talentosEfetivos, 'esmagador') !== null;
  const temTalhador = efeitoMecanicoDoTalento(talentosEfetivos, 'talhador') !== null;
  const podeOferecerEsmagador = temEsmagador && !esmagadorUsadoTurno && ataque?.info.danoTipo === 'Contundente';
  const podeOferecerTalhador = temTalhador && !talhadorUsadoTurno && ataque?.info.danoTipo === 'Cortante';

  // Cortar (Mestre em Armas Grandes) — detecta Crítico sozinho no
  // ataque PRINCIPAL: toda rolagem de ataque usa o label "Ataque —
  // ..." (ver `AcaoPanelContent.tsx`/`CombatTab.tsx`), e a do ataque
  // principal sempre inclui o nome da arma equipada — suficiente pra
  // distinguir do ataque da Mão Secundária (arma diferente na imensa
  // maioria dos casos). "Reduzir a 0 PV" não dá pra detectar (o app
  // não sabe o PV do inimigo) — fica pro botão manual em
  // `AcaoPanelContent.tsx` (`confirmarCortarPorReduzirAZero`).
  useEffect(() => {
    if (
      podeOferecerCortar &&
      ataque &&
      rollEmAndamento?.fase === 'concluido' &&
      rollEmAndamento.critico === 'sucesso' &&
      rollEmAndamento.label.startsWith('Ataque —') &&
      rollEmAndamento.label.includes(ataque.nome)
    ) {
      setCortarPronto(true);
    }
  }, [rollEmAndamento]);
  /** Ataque de Cortar em si — MESMA arma do ataque principal (`ataque`,
   * já calculado acima), só liberado quando `cortarPronto`. `null` =
   * some da UI (painel de Ação Bônus simplesmente não mostra). */
  const cortarAtaque = cortarPronto ? ataque : null;
  function confirmarCortarPorReduzirAZero() {
    if (podeOferecerCortar) setCortarPronto(true);
  }
  function usarCortar() {
    setCortarPronto(false);
  }

  // Salva progresso automaticamente a cada mudança relevante — Level
  // Up, Descanso, troca de arma de Maestria, uso de Recuperar
  // Fôlego/Indomável/Surto de Ação. Sem isso, um F5 na Ficha depois de
  // subir de nível voltava tudo pro estado da criação (só nivel/xp/
  // pvAtual eram salvos, o resto só existia em estado do React).
  // `turnState`/`surtoUsadoTurno` também entram aqui (pedido do Osmar,
  // 2026-09) — sair da Ficha e voltar não deve resetar o turno de
  // combate em andamento; só reseta de propósito ao rolar nova
  // Iniciativa ou tocar "Fim do Turno" (`aoRolarIniciativa`/
  // `fimDoTurno` abaixo). Efeito em si mora em `useAutosavePersonagem`
  // (G3.1, ver EmDevB.md) — aqui só monta o objeto salvo e a lista de
  // dependências, exatamente como antes.
  // Tira `snapshotsNivel` do spread — o snapshot de cada nível nunca
  // pode conter snapshots dentro dele (aninhamento infinito).
  const { snapshotsNivel: _snapshotsNivelIgnorado, ...personagemSalvoBase } = personagemSalvo;
  const estadoAtual: Omit<PersonagemSalvo, 'snapshotsNivel'> = {
    ...personagemSalvoBase,
    selecao,
    nivel: nivelTotalAtual,
    classes: classesAtual,
    classeAtivaAtual: classeAtivaNome,
    periciasMulticlasseAtual: periciasMulticlasseAtuais,
    ferramentasMulticlasseAtual: ferramentasMulticlasseAtuais,
    pvAtual,
    turnStateAtual: turnState,
    surtoUsadoTurnoAtual: surtoUsadoTurno,
    ataqueImprudenteAtivoTurno: ataqueImprudenteAtivo,
    golpeBrutalUsadoTurno,
    cortarProntoTurno: cortarPronto,
    golpeDeEscudoUsadoTurno,
    golpeAtordoanteUsadoTurno,
    forcaRevigoranteUsadaTurno,
    esmagadorUsadoTurno,
    talhadorUsadoTurno,
    trocaTipoDeDanoTalentoSelvagemUsadaTurno,
    vantagemTalentoSelvagemGasto,
    testeBonificadoTalentoSelvagemGasto,
    biocineseTalentoGasto,
    sussurradorMentalGasto,
    conhecimentoPrimordialPericiaEscolhida,
    academicoPericiaEscolhida,
    pvMax: personagem.pvMax,
    pvTemporarioAtual: pvTemporario,
    subclasseAtual: personagem.subclasse,
    estiloDeLutaAtual: personagem.estiloDeLuta,
    maestriaArmaAtual: maestriaArma,
    folegoGasto,
    canalizarDivindadeGasto,
    maosConsagradasGasto,
    vigorImplacavelGasto,
    furiaImplacavelUsosDesdeDescanso: furiaImplacavelUsos,
    dadosDeVidaGastos,
    moedas,
    furiaPersistenteUsada,
    percorrerArvoreEstendidaUsada,
    conhecimentoDePedrasGasto,
    picoDeAdrenalinaGasto,
    ataqueDeSoproGasto,
    vooDraconicoGasto,
    ancestralidadeGiganteGasto,
    formaGrandeGasto,
    formaGrandeAtiva,
    furiaGasto,
    furiaAtiva,
    armaSagradaAtiva,
    defesaSuperiorAtiva,
    sintoniaElementalAtiva,
    defesaPsionicaAtiva,
    menteAgucadaAtiva,
    menteAgucadaAnotado,
    menteAgucadaUsadaNoTurno,
    forcaVitalUsadaNoTurno,
    transeDestrutivoAtivo,
    apiceGolpesUsadoTurno,
    ataqueFurtivoUsadoTurno,
    miraFirmeTurno,
    passoDestrutivoAtivoTurno,
    resistenciaApiceElemental,
    resplendorSagradoGasto,
    resplendorSagradoAtiva,
    maosCurativasGasto,
    revelacaoCelestialGasto,
    revelacaoCelestialFormaAtiva,
    falarComAnimaisGnomoGasto,
    inspiracaoHeroicaAtiva,
    pontosDeFocoGasto,
    dadosEnergiaPsionicaGasto,
    conexaoTelepaticaGratisUsada,
    conexaoTelepaticaAlcance,
    restauracaoPsionicaUsada,
    metabolismoIncomumUsado,
    indomavelGasto,
    pontosDeSorteGasto,
    sorteDoTenebrosoGasto,
    resistenciaInferaAtual,
    resistenciaInferaGasto,
    maestriaArmaTrocasFeitas,
    maestriaArmaTalentoTrocaDisponivel,
    lancarNoInfernoGasto,
    surtoGasto,
    espacosGastosPorClasseECirculo,
    inspiracaoGasto,
    truquesAtual: truquesAtuais,
    magiasPreparadasAtual: magiasPreparadasAtuais,
    livroDeMagiasAtual: livroDeMagiasAtuais,
    invocacoesMisticasAtual: invocacoesMisticasAtuais,
    disciplinasPsionicasAtual: disciplinasPsionicasAtuais,
    invocacoesTruqueVinculado,
    periciasEspecialistaAtual: periciasEspecialistaAtuais,
    periciasSubclasseBonusAtual: periciasSubclasseBonusAtuais,
    periciasTalentoGeralAtual: periciasTalentoGeralAtuais,
    magiasDescobertasMagicasAtual: magiasDescobertasMagicasAtuais,
    livroDasSombrasAtual: livroDasSombrasAtuais,
    livroDasSombrasGasto,
    memorizarMagiaGasta,
    astuciaMagicaGasta,
    contatarPatronoGasto,
    magiasFixasClasseGastas,
    arcanaMisticaAtual: arcanaMisticaAtuais,
    arcanaMisticaGastos,
    maestriaDeMagiasAtual: maestriaDeMagiasAtuais,
    assinaturaMagicaAtual: assinaturaMagicaAtuais,
    assinaturaMagicaGastasAtual: assinaturaMagicaGastas,
    sobrecargaUsosDesdeDescansoAtual: sobrecargaUsosDesdeDescanso,
    magiasGratisInvocacoesGastas: magiasGratisGastas,
    talentosGeraisAtual: talentosGeraisAtuais,
    escolhaMagiaTalentoGeral,
    escolhaAtributoTalentoGeral,
    maestriaArmaTalentoGeralAtual: maestriaArmaExtra,
    talentosFavoritosAtual: talentosFavoritos,
    itensMochilaAtual: itensMochila,
    petsAtual: pets,
    levelUpHpModo,
    levelUpHpRolado,
    xp: xpAtual,
  };

  // Snapshot de teste (ver PersonagemSalvo.snapshotsNivel) — captura 1x
  // por nível, na 1ª vez que ele é alcançado (não fica reescrevendo a
  // cada mudancinha). Efeito PRÓPRIO, com deps mínimas (só
  // `nivelTotalAtual`) — separado do autosave abaixo de propósito.
  useEffect(() => {
    setSnapshotsNivel((prev) => (nivelTotalAtual in prev ? prev : { ...prev, [nivelTotalAtual]: estadoAtual }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nivelTotalAtual]);

  useAutosavePersonagem(
    { ...estadoAtual, snapshotsNivel },
    [
      personagemSalvo,
      snapshotsNivel,
      selecao,
      nivelTotalAtual,
      classesAtual,
      classeAtivaNome,
      periciasMulticlasseAtuais,
      ferramentasMulticlasseAtuais,
      personagem.pvMax,
      pets,
      personagem.subclasse,
      personagem.estiloDeLuta,
      pvAtual,
      turnState,
      surtoUsadoTurno,
      ataqueImprudenteAtivo,
      golpeBrutalUsadoTurno,
      cortarPronto,
      golpeDeEscudoUsadoTurno,
      golpeAtordoanteUsadoTurno,
      forcaRevigoranteUsadaTurno,
      esmagadorUsadoTurno,
      talhadorUsadoTurno,
      trocaTipoDeDanoTalentoSelvagemUsadaTurno,
      vantagemTalentoSelvagemGasto,
      testeBonificadoTalentoSelvagemGasto,
      biocineseTalentoGasto,
      sussurradorMentalGasto,
      conhecimentoPrimordialPericiaEscolhida,
      pvTemporario,
      maestriaArma,
      folegoGasto,
      canalizarDivindadeGasto,
      maosConsagradasGasto,
      vigorImplacavelGasto,
      furiaImplacavelUsos,
      dadosDeVidaGastos,
      moedas,
      furiaPersistenteUsada,
      percorrerArvoreEstendidaUsada,
      conhecimentoDePedrasGasto,
      picoDeAdrenalinaGasto,
      ataqueDeSoproGasto,
      vooDraconicoGasto,
      ancestralidadeGiganteGasto,
      formaGrandeGasto,
      formaGrandeAtiva,
      furiaGasto,
      furiaAtiva,
      armaSagradaAtiva,
      defesaSuperiorAtiva,
      sintoniaElementalAtiva,
      defesaPsionicaAtiva,
      menteAgucadaAtiva,
      menteAgucadaAnotado,
      menteAgucadaUsadaNoTurno,
      forcaVitalUsadaNoTurno,
      transeDestrutivoAtivo,
      apiceGolpesUsadoTurno,
      ataqueFurtivoUsadoTurno,
      miraFirmeTurno,
      passoDestrutivoAtivoTurno,
      resistenciaApiceElemental,
      resplendorSagradoGasto,
      resplendorSagradoAtiva,
      maosCurativasGasto,
      revelacaoCelestialGasto,
      revelacaoCelestialFormaAtiva,
      falarComAnimaisGnomoGasto,
      inspiracaoHeroicaAtiva,
      pontosDeFocoGasto,
      dadosEnergiaPsionicaGasto,
      conexaoTelepaticaGratisUsada,
      conexaoTelepaticaAlcance,
      restauracaoPsionicaUsada,
      metabolismoIncomumUsado,
      indomavelGasto,
      pontosDeSorteGasto,
      sorteDoTenebrosoGasto,
      resistenciaInferaAtual,
      resistenciaInferaGasto,
      maestriaArmaTrocasFeitas,
      maestriaArmaTalentoTrocaDisponivel,
      lancarNoInfernoGasto,
      surtoGasto,
      espacosGastosPorClasseECirculo,
      inspiracaoGasto,
      truquesAtuais,
      magiasPreparadasAtuais,
      livroDeMagiasAtuais,
      invocacoesMisticasAtuais,
      disciplinasPsionicasAtuais,
      invocacoesTruqueVinculado,
      periciasEspecialistaAtuais,
      periciasSubclasseBonusAtuais,
      periciasTalentoGeralAtuais,
      magiasDescobertasMagicasAtuais,
      livroDasSombrasAtuais,
      livroDasSombrasGasto,
      memorizarMagiaGasta,
      astuciaMagicaGasta,
      contatarPatronoGasto,
      magiasFixasClasseGastas,
      arcanaMisticaAtuais,
      arcanaMisticaGastos,
      maestriaDeMagiasAtuais,
      assinaturaMagicaAtuais,
      assinaturaMagicaGastas,
      magiasGratisGastas,
      talentosGeraisAtuais,
      escolhaMagiaTalentoGeral,
      escolhaAtributoTalentoGeral,
      maestriaArmaExtra,
      talentosFavoritos,
      itensMochila,
      levelUpHpModo,
      levelUpHpRolado,
      xpAtual,
    ],
  );

  function toggleFavoritoTalento(id: string) {
    setTalentosFavoritos((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function alterarPv(delta: number) {
    const resultado = aplicarAlteracaoPv(pvAtual, personagem.pvMax, pvTemporario, delta);
    if (temVigorImplacavel && deveAplicarVigorImplacavel(pvAtual, resultado.pvAtual, vigorImplacavelGasto)) {
      setPvAtual(1);
      setVigorImplacavelGasto(true);
      setRestStatus('🩸 Vigor Implacável — em vez de cair a 0, você fica com 1 Ponto de Vida (recarrega no Descanso Longo).');
      setPvTemporario(resultado.pvTemporario);
      return;
    }
    setPvAtual(resultado.pvAtual);
    setPvTemporario(resultado.pvTemporario);
    // Efeito visual de Cura (vinheta verde) em QUALQUER ganho de PV —
    // regra ampliada a pedido do Osmar (2026-09): antes só magia de
    // cura disparava; agora vale pra toda fonte (Mãos Consagradas,
    // Mãos Curativas, Recuperar Fôlego, botões manuais de PV...).
    if (delta > 0) dispararEfeitoCura();
    if (temFuriaImplacavel && deveOferecerFuriaImplacavel(pvAtual, resultado.pvAtual, furiaAtiva)) {
      setFuriaImplacavelPendente(true);
    }
  }

  /** Aplica a cura de uma MAGIA (mecânica `cura`, ver
   * `core/conjurarMagia.ts`) escolhendo "Me curar" no popup de
   * rolagem — hoje é só um alias de `alterarPv` (o efeito visual de
   * Cura já dispara ali pra qualquer ganho de PV), mantido como função
   * própria pra não precisar trocar a prop nos componentes que já a
   * recebem com esse nome. */
  function onCuraDeMagiaAplicada(total: number) {
    alterarPv(total);
  }

  function dispararEfeitoCura() {
    setCuraEfeitoAtivo(true);
    setTimeout(() => setCuraEfeitoAtivo(false), DURACAO_CURA_MS);
  }

  /** Fúria Implacável (Bárbaro nível 11+) — rola a própria Salvaguarda
   * de Constituição pelo `rolarD20` de sempre (mesmo popup de dado
   * padrão) e decide sozinho se passou, comparando com a CD atual. A
   * CD sobe (+5) a cada TENTATIVA (passe ou falhe — regra real: "a
   * cada vez que usar essa característica após a primeira", usar =
   * tentar, não só ter sucesso), volta a 10 no Descanso Curto/Longo. */
  function rolarFuriaImplacavel() {
    const mod = salvaguardaCon?.mod ?? 0;
    const cdAtual = cdFuriaImplacavel(furiaImplacavelUsos);
    rolarD20({
      label: 'Salvaguarda de Constituição — Fúria Implacável',
      formula: `1d20 ${mod >= 0 ? '+' : '-'} ${Math.abs(mod)}`,
      mod,
      explicacaoMod: salvaguardaCon?.explicacao,
      categoria: 'atributoOuSalvaguarda',
      onResultado: (total) => {
        setFuriaImplacavelUsos((v) => v + 1);
        setFuriaImplacavelResultado(total >= cdAtual);
      },
    });
  }

  /** "Curar" (fase 'resultado', sucesso) — aplica o PV cheio (2× nível
   * NA CLASSE Bárbaro) e fecha o modal. */
  function curarFuriaImplacavel() {
    setPvAtual(pvFuriaImplacavel(nivelFuriaImplacavel));
    setFuriaImplacavelPendente(false);
    setFuriaImplacavelResultado(null);
  }

  /** Fecha o modal sem curar — tanto "Dispensar" (fase 'oferta', nunca
   * rolou) quanto "Fechar" (fase 'resultado', falhou). PV continua
   * como estava (0). */
  function fecharFuriaImplacavel() {
    setFuriaImplacavelPendente(false);
    setFuriaImplacavelResultado(null);
  }

  // G3.2 (foco de saúde do projeto, ver EmDevB.md): `recursoContado`/
  // `recursoFlagUnica` embrulham o par useState de cada recurso e
  // absorvem o "se não sobrou uso, recusa; senão soma 1" repetido —
  // `useState`, descansoCurto/Longo e o autosave continuam intocados,
  // lendo/zerando os mesmos campos de sempre por nome.
  const conhecimentoDePedras = recursoContado(usosConhecimentoDePedrasMaximo, conhecimentoDePedrasGasto, setConhecimentoDePedrasGasto);
  function usarConhecimentoDePedras(): boolean {
    return conhecimentoDePedras.usar();
  }

  const picoDeAdrenalina = recursoContado(usosPicoDeAdrenalinaMaximo, picoDeAdrenalinaGasto, setPicoDeAdrenalinaGasto);
  function usarPicoDeAdrenalina(): boolean {
    if (!picoDeAdrenalina.usar()) return false;
    setPvTemporario((atual) => ganharPvTemporario(atual, bonusProficienciaAtual));
    return true;
  }

  const ataqueDeSopro = recursoContado(usosAtaqueDeSoproMaximo, ataqueDeSoproGasto, setAtaqueDeSoproGasto);
  function usarAtaqueDeSopro(): boolean {
    return ataqueDeSopro.usar();
  }

  const vooDraconico = recursoFlagUnica(vooDraconicoGasto, setVooDraconicoGasto);
  function usarVooDraconico(): boolean {
    return vooDraconico.usar();
  }

  // Percorrer a Árvore (versão estendida, 45m) — 1x por FÚRIA (não por
  // Descanso, diferente dos outros `recursoFlagUnica` acima): reseta
  // dentro de `usarFuria()` ao ATIVAR de novo, não em descansoLongo.
  const percorrerArvoreEstendida = recursoFlagUnica(percorrerArvoreEstendidaUsada, setPercorrerArvoreEstendidaUsada);
  function usarPercorrerArvoreEstendida(): boolean {
    return percorrerArvoreEstendida.usar();
  }

  const ancestralidadeGigante = recursoContado(usosAncestralidadeGiganteMaximo, ancestralidadeGiganteGasto, setAncestralidadeGiganteGasto);
  const vantagemTalentoSelvagem = recursoContado(
    usosVantagemTalentoSelvagemMaximo,
    vantagemTalentoSelvagemGasto,
    setVantagemTalentoSelvagemGasto,
  );
  const testeBonificadoTalentoSelvagemRecurso = recursoContado(
    usosTesteBonificadoTalentoSelvagemMaximo,
    testeBonificadoTalentoSelvagemGasto,
    setTesteBonificadoTalentoSelvagemGasto,
  );
  function usarAncestralidadeGigante(): boolean {
    return ancestralidadeGigante.usar();
  }

  /** Toggle — ligar (1ª vez, gasta o uso) ou desligar (encerrar antes
   * do Descanso Longo, sem devolver o uso) a Forma Grande. Só o
   * Descanso Longo desliga sozinho e devolve o uso (ver
   * `descansoLongo`) — o app não segue tempo real pra saber quando os
   * 10 minutos da transformação acabam. Fica de fora do padrão
   * genérico acima de propósito: 2 booleanos interdependentes
   * (`Gasto`/`Ativa`), não 1 só. */
  function usarFormaGrande(): boolean {
    if (formaGrandeAtiva) {
      setFormaGrandeAtiva(false);
      return true;
    }
    if (formaGrandeGasto) return false;
    setFormaGrandeGasto(true);
    setFormaGrandeAtiva(true);
    return true;
  }

  /** Toggle — ligar (1ª vez, gasta 1 uso do banco) ou desligar (encerrar
   * manualmente) a Fúria (Bárbaro). Ver sdd/sdd-barbaro-furia.md —
   * duração simplificada: não expira sozinha por turno, só ao
   * "Encerrar Fúria" ou ao vestir Armadura Pesada (esse 2º caso é
   * forçado em `equiparItem`, não aqui). Ativar trava com Armadura
   * Pesada já equipada (regra real: não entra em Fúria vestindo
   * Armadura Pesada). */
  function usarFuria(): boolean {
    if (furiaAtiva) {
      setFuriaAtiva(false);
      return true;
    }
    if (furiaRestantes <= 0 || armaduraPesadaEquipada) return false;
    setFuriaGasto((v) => v + 1);
    setFuriaAtiva(true);
    // Vitalidade da Árvore (Trilha da Árvore do Mundo, nível 3) — Surto
    // de Vitalidade: PV Temporário = nível NA CLASSE Bárbaro, sempre ao
    // ativar, sem perguntar (mesmo espírito de Força Indomável/Campeão
    // Primitivo — nunca teria opção, o jogador nunca ia recusar).
    if (vitalidadeDaArvoreDisponivel) {
      setPvTemporario((atual) => ganharPvTemporario(atual, nivelVitalidadeDaArvore));
    }
    // Percorrer a Árvore (nível 14) — a versão estendida (45m) é 1x por
    // FÚRIA: toda ativação nova libera o uso de novo.
    if (percorrerArvoreDesbloqueada) setPercorrerArvoreEstendidaUsada(false);
    return true;
  }

  /** Arma Sagrada (Paladino, Juramento da Devoção) — mesmo padrão de
   * `usarFuria`: ativar gasta 1 uso de Canalizar Divindade (grátis
   * dentro da ação Atacar, não marca Ação/Bônus/Reação como usada),
   * encerrar é de graça. Ativar exige a arma atual elegível (ver
   * `armaSagradaArmaElegivel`) — encerrar sempre funciona, mesmo que
   * o jogador tenha trocado de arma depois. */
  /** Defesa Superior (Monge nível 18) — ativar gasta 3 Pontos de Foco;
   * encerrar é de graça (1 minuto ou Incapacitado, o app não conta tempo). */
  function usarDefesaSuperior(): boolean {
    if (defesaSuperiorAtiva) {
      setDefesaSuperiorAtiva(false);
      return true;
    }
    if (!podeAtivarDefesaSuperior(mongeEntry?.nivel ?? 0, pontosDeFocoRestantes)) return false;
    setPontosDeFocoGasto((v) => v + CUSTO_FOCO_DEFESA_SUPERIOR);
    setDefesaSuperiorAtiva(true);
    return true;
  }

  /** Defesa Psiônica (Psiônico, UA) — ativar gasta 1 Dado de Energia
   * Psiônica; diferente de `usarDefesaSuperior`, nunca encerra manual —
   * dura só "até o início do próximo turno", então `fimDoTurno`,
   * `descansoCurto` e `descansoLongo` (via `fimDoTurno`) já encerram
   * sozinhos (ver `core/defesaPsionica.ts`). */
  function usarDefesaPsionica(): boolean {
    if (defesaPsionicaAtiva) return false;
    if (!podeAtivarDefesaPsionica(disciplinasPsionicasAtuais, dadosEnergiaRestantes)) return false;
    setDadosEnergiaPsionicaGasto((v) => v + 1);
    setDefesaPsionicaAtiva(true);
    return true;
  }

  /** Transe Destrutivo (Psiônico, Psicinético nível 6) — ativar gasta 1 Dado de Energia Psiônica,
   * sem rolar nada (igual Defesa Psiônica). Duração real "10 minutos" não bate com nenhum gatilho
   * automático do app — encerra manual (mesmo caso de Mente Aguçada); Descanso Curto (1h) e Longo
   * (8h) encerram sozinhos, por serem bem mais longos. O bônus de dano (rolar o Dado de Energia
   * grátis ao conjurar com Espaço de Magia) é oferecido pelo motor de rolagem direto
   * (`TranseDestrutivoProvider`, registrado abaixo) — não precisa de função própria aqui. */
  function usarTranseDestrutivo(): boolean {
    if (transeDestrutivoAtivo) return false;
    if (!podeAtivarTranseDestrutivo(temTranseDestrutivo, dadosEnergiaRestantes)) return false;
    setDadosEnergiaPsionicaGasto((v) => v + 1);
    setTranseDestrutivoAtivo(true);
    return true;
  }

  function encerrarTranseDestrutivo() {
    setTranseDestrutivoAtivo(false);
  }

  /** Mente Aguçada (Psiônico, UA) — ativar gasta 1 Dado de Energia Psiônica
   * e ROLA (diferente de Defesa Psiônica, que não rola nada): "anota o
   * número obtido". Duração real "1 minuto ou até Incapacitado" não bate
   * com nenhum gatilho automático do app — encerra manual (mesmo caso já
   * tratado em `usarDefesaSuperior`); Descanso Curto/Longo encerram sozinhos
   * por serem bem mais longos que 1 minuto (ver `descansoCurto`/
   * `descansoLongo`). */
  function ativarMenteAgucada() {
    if (menteAgucadaAtiva) return;
    if (!podeAtivarMenteAgucada(disciplinasPsionicasAtuais, dadosEnergiaRestantes)) return;
    setDadosEnergiaPsionicaGasto((v) => v + 1);
    // O número anotado só é fixado ao FECHAR o popup (não em
    // `onResultado`) porque o Surto Psiônico pode subir o resultado
    // DEPOIS da rolagem concluir — capturar cedo demais anotaria o
    // valor de ANTES do Surto (mesmo cuidado já tomado com a troca da
    // própria Mente Aguçada em outras rolagens, ver EmDev.md E4d-b).
    let totalRolado = 0;
    rolarDadoDeEnergiaPsionica(rolarDados, {
      label: '🧠 Mente Aguçada — anotar número',
      formula: `1d${dadosEnergiaLados}`,
      quantidade: 1,
      lados: dadosEnergiaLados,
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
        aoTocar: () => {
          setMenteAgucadaAnotado(totalRolado);
          setMenteAgucadaAtiva(true);
          setMenteAgucadaUsadaNoTurno(false);
        },
      },
    });
  }

  function encerrarMenteAgucada() {
    setMenteAgucadaAtiva(false);
    setMenteAgucadaAnotado(null);
  }

  /** Sintonia Elemental (Monge/Elementos nível 3) — ativar gasta 1 Ponto de
   * Foco; encerrar é de graça (10 min ou Incapacitado, o app não conta tempo). */
  function usarSintoniaElemental(): boolean {
    if (sintoniaElementalAtiva) {
      setSintoniaElementalAtiva(false);
      return true;
    }
    if (!podeAtivarSintoniaElemental(mongeEntry?.nivel ?? 0, mongeEntry?.subclasse, pontosDeFocoRestantes)) return false;
    setPontosDeFocoGasto((v) => v + CUSTO_FOCO_SINTONIA_ELEMENTAL);
    setSintoniaElementalAtiva(true);
    return true;
  }

  function usarArmaSagrada(): boolean {
    if (armaSagradaAtiva) {
      setArmaSagradaAtiva(false);
      return true;
    }
    if (!armaSagradaArmaElegivel || !usarUsoCanalizarDivindade()) return false;
    setArmaSagradaAtiva(true);
    return true;
  }

  /** Resplendor Sagrado (Paladino, Juramento da Devoção, nível 20) —
   * mesmo padrão de toggle de `usarArmaSagrada`, mas com 1 uso só
   * (`resplendorSagradoGasto`, zera no Descanso Longo) em vez de um
   * banco contado. Encerrar é de graça; ativar exige 1 uso disponível
   * (Ação Bônus marcada por quem chama, ver `CombatTab.tsx`). */
  function usarResplendorSagrado(): boolean {
    if (resplendorSagradoAtiva) {
      setResplendorSagradoAtiva(false);
      return true;
    }
    if (resplendorSagradoGasto) return false;
    setResplendorSagradoGasto(true);
    setResplendorSagradoAtiva(true);
    return true;
  }

  /** Recupera o uso de Resplendor Sagrado gastando 1 espaço de 5º
   * círculo (regra real) — não reativa sozinho, só libera pra usar de
   * novo. */
  function recuperarResplendorSagradoComEspaco(): boolean {
    if (!resplendorSagradoGasto) return false;
    if (!gastarSlotCirculo(5)) return false;
    setResplendorSagradoGasto(false);
    return true;
  }

  /** Fúria Persistente (Bárbaro nível 15+) — zera os usos gastos de
   * Fúria e marca como usada até o próximo Descanso Longo. */
  function recuperarFuriaPersistente() {
    setFuriaGasto(0);
    setFuriaPersistenteUsada(true);
  }

  const maosCurativas = recursoFlagUnica(maosCurativasGasto, setMaosCurativasGasto);
  function usarMaosCurativas(): boolean {
    return maosCurativas.usar();
  }

  const sussurradorMental = recursoFlagUnica(sussurradorMentalGasto, setSussurradorMentalGasto);
  function usarSussurradorMental(): boolean {
    return sussurradorMental.usar();
  }

  const revelacaoCelestial = recursoFlagUnica(revelacaoCelestialGasto, setRevelacaoCelestialGasto);
  function usarRevelacaoCelestial(formaEscolhida: string): boolean {
    if (!revelacaoCelestial.usar()) return false;
    setRevelacaoCelestialFormaAtiva(formaEscolhida);
    return true;
  }

  const falarComAnimaisGnomo = recursoContado(usosFalarComAnimaisGnomoMaximo, falarComAnimaisGnomoGasto, setFalarComAnimaisGnomoGasto);
  function usarFalarComAnimaisGnomo(): boolean {
    return falarComAnimaisGnomo.usar();
  }

  function marcarUsado(categoria: RecursoTurno) {
    setTurnState((prev) => ({ ...prev, [categoria]: 'usada' }));
  }

  function fimDoTurno() {
    setTurnState(turnoInicial);
    setDisciplinasUsadasNoTurno([]);
    setSurtoUsadoTurno(false);
    setAtaqueImprudenteAtivo(false);
    setGolpeBrutalUsadoTurno(false);
    setCortarPronto(false);
    setGolpeDeEscudoUsadoTurno(false);
    setGolpeAtordoanteUsadoTurno(false);
    setApiceGolpesUsadoTurno(false);
    setAtaqueFurtivoUsadoTurno(false);
    setMiraFirmeTurno(null);
    setPassoDestrutivoAtivoTurno(false);
    setForcaRevigoranteUsadaTurno(false);
    setEsmagadorUsadoTurno(false);
    setTalhadorUsadoTurno(false);
    setTrocaTipoDeDanoTalentoSelvagemUsadaTurno(false);
    setDefesaPsionicaAtiva(false);
    setMenteAgucadaUsadaNoTurno(false);
    setForcaVitalUsadaNoTurno(false);
  }

  /** `classeNome` — omitido = gasta do pool "principal" em foco agora
   * (a classe ativa, ou o pool COMBINADO quando `emConjuracaoCombinada`
   * — ver M4c); passado = gasta de OUTRA classe (ponte de Magia de
   * Pacto, SDD Multiclasse seção 8.5 — só chega aqui vindo de
   * `EscolherCirculoShell` quando `ponte` não é `null`). */
  function gastarSlotCirculo(circulo: number, classeNome: string = chaveDoPoolDeMagia): boolean {
    const ehPoolPrincipal = classeNome === chaveDoPoolDeMagia;
    const espacosDaClasse = ehPoolPrincipal ? espacosParaConjurar : (ponte?.espacos ?? []);
    const gastosDaClasse = ehPoolPrincipal ? espacosGastosParaConjurar : (ponte?.espacosGastosPorCirculo ?? {});
    const def = espacosDaClasse.find((e) => e.circulo === circulo);
    const gasto = gastosDaClasse[circulo] ?? 0;
    if (!def || gasto >= def.maximo) return false;
    atualizarEspacosGastos((prev) => ({ ...prev, [circulo]: (prev[circulo] ?? 0) + 1 }), classeNome);
    return true;
  }

  /** Pra ações que gastam "1 Espaço de Magia" sem se importar de qual
   * círculo (ex: Fonte de Inspiração) — usa o de menor círculo com
   * espaço sobrando. */
  function gastarQualquerSlot(): boolean {
    for (const e of espacos) {
      const gasto = espacosGastosPorCirculo[e.circulo] ?? 0;
      if (gasto < e.maximo) return gastarSlotCirculo(e.circulo);
    }
    return false;
  }

  const inspiracaoDeBardo = recursoContado(usosInspiracaoMax, inspiracaoGasto, setInspiracaoGasto);
  function usarInspiracao(): boolean {
    return inspiracaoDeBardo.usar();
  }

  function recuperarInspiracaoComEspaco(): boolean {
    if (inspiracaoGasto <= 0) return false;
    if (!gastarQualquerSlot()) return false;
    setInspiracaoGasto((v) => Math.max(0, v - 1));
    return true;
  }

  /** "Perícia Inigualável" (Colégio do Conhecimento, nv14): devolve 1
   * uso de Inspiração de Bardo SEM gastar Espaço de Magia — reembolso
   * condicional de quando o teste/ataque continua falhando mesmo
   * depois de somar o dado (regra pede rolar antes de saber se vai
   * gastar de verdade, por isso o gasto é otimista e essa função só
   * desfaz se o jogador confirmar que ainda falhou). */
  function devolverUsoInspiracao() {
    setInspiracaoGasto((v) => Math.max(0, v - 1));
  }

  /** "Inspiração Superior" (nv18): ao rolar Iniciativa, recupera usos
   * gastos de Inspiração de Bardo até ter 2, se tiver menos que isso —
   * nunca reduz usos já disponíveis, nunca passa do máximo da classe. */
  function recuperarInspiracaoAoRolarIniciativa() {
    if (!inspiracaoSuperiorDesbloqueada) return;
    setInspiracaoGasto((atual) => {
      const restantesAlvo = Math.min(usosInspiracaoMax, 2);
      const restantesAtual = Math.max(0, usosInspiracaoMax - atual);
      if (restantesAtual >= restantesAlvo) return atual;
      return usosInspiracaoMax - restantesAlvo;
    });
  }

  /** Rolar Iniciativa = início de um novo turno de combate (regra da
   * mesa: cada rolagem de Iniciativa começa uma cena nova) — reseta
   * Ação/Ação Bônus/Reação e Surto de Ação do turno, mesmo padrão do
   * "Fim do Turno" (`fimDoTurno` abaixo). Sem isso, rolar Iniciativa
   * de novo (ex.: começando outro combate) manteria os 3 botões
   * travados do combate anterior. */
  function aoRolarIniciativa() {
    setTurnState(turnoInicial);
    setDisciplinasUsadasNoTurno([]);
    setSurtoUsadoTurno(false);
    setDefesaPsionicaAtiva(false);
    recuperarInspiracaoAoRolarIniciativa();
  }

  /** Resets do Descanso Longo — agrupados por quem CONCEDE o recurso
   * (Geral → Espécie → Talento Geral → classes em ordem alfabética),
   * pedido do Osmar (2026-10) pra mapear tudo e deixar fácil achar o
   * bloco de uma classe específica. Reorganização de leitura — mesmos
   * `setState`, mesma ordem de EFEITO (todos síncronos/instantâneos,
   * nenhum depende da ordem de chamada dos outros). A ordem das
   * PERGUNTAS visíveis (Sim/Não na tela) é outra coisa, não tem
   * relação com esta função — ver `aoFadeInCompleto`. */
  function descansoLongo() {
    // Geral (não depende de classe/espécie específica).
    setPvAtual(personagem.pvMax);
    setDadosDeVidaGastos({});
    setEspacosGastosPorClasseECirculo({});
    setMagiasFixasClasseGastas({});
    setMaestriaArmaTrocasFeitas(0);
    setMaestriaArmaTalentoTrocaDisponivel(true);
    setMagiasGratisGastas([]);

    // Espécie.
    // Eficiente (Humano) — "começa cada dia com Inspiração Heroica";
    // como o app não segue tempo real, a aproximação (ver SDD) é
    // conceder de novo a cada Descanso Longo. Nunca desliga sozinho
    // aqui — só o jogador desliga (manual ou usando o reroll).
    if (selecao.especie === 'Humano') setInspiracaoHeroicaAtiva(true);
    setVigorImplacavelGasto(false); // Orc
    setConhecimentoDePedrasGasto(0); // Anão
    setPicoDeAdrenalinaGasto(0); // Orc
    setAtaqueDeSoproGasto(0); // Draconato
    setVooDraconicoGasto(false); // Draconato
    setAncestralidadeGiganteGasto(0); // Goliath
    setFormaGrandeGasto(false); // Goliath
    setFormaGrandeAtiva(false); // Goliath
    setMaosCurativasGasto(false); // Aasimar
    setRevelacaoCelestialGasto(false); // Aasimar
    setRevelacaoCelestialFormaAtiva(null); // Aasimar
    setFalarComAnimaisGnomoGasto(0); // Gnomo

    // Talento Geral.
    setPontosDeSorteGasto(0); // Sortudo
    setVantagemTalentoSelvagemGasto(0); // Talento Selvagem (Grupo B)
    setTesteBonificadoTalentoSelvagemGasto(0); // Talento Selvagem (Grupo C)
    setBiocineseTalentoGasto(0); // Talento Selvagem (Biocinese)
    setSussurradorMentalGasto(false); // Talento Selvagem (Sussurrador Mental) — também reseta no Curto, ver descansoCurto()

    // Bárbaro.
    setFuriaImplacavelUsos(0);
    setFuriaPersistenteUsada(false);
    setFuriaGasto(0);
    setFuriaAtiva(false);

    // Bardo.
    setInspiracaoGasto(0);

    // Bruxo.
    setSorteDoTenebrosoGasto(0); // Patrono Ínfero
    setLivroDasSombrasGasto(false);
    setAstuciaMagicaGasta(false);
    setContatarPatronoGasto(false);
    setResistenciaInferaGasto(false); // Patrono Ínfero
    setLancarNoInfernoGasto(false); // Patrono Ínfero
    setArcanaMisticaGastos([]);

    // Guerreiro.
    setFolegoGasto(0);
    setIndomavelGasto(0);
    setSurtoGasto(0);

    // Mago.
    setMemorizarMagiaGasta(false);
    setAssinaturaMagicaGastas([]);
    setSobrecargaUsosDesdeDescanso(0); // Evocador

    // Monge.
    setPontosDeFocoGasto(0);
    setMetabolismoIncomumUsado(false);

    // Psiônico (UA).
    setDadosEnergiaPsionicaGasto(0);
    setConexaoTelepaticaGratisUsada(false);
    setConexaoTelepaticaAlcance(null);
    setRestauracaoPsionicaUsada(false);
    // Mente Aguçada dura só "1 minuto ou até Incapacitado" — Descanso
    // Longo (8h) é bem mais longo que isso, então também encerra.
    setMenteAgucadaAtiva(false);
    setMenteAgucadaAnotado(null);
    // Transe Destrutivo dura só "10 minutos" — Descanso Longo (8h) é
    // bem mais longo que isso, então também encerra.
    setTranseDestrutivoAtivo(false);

    // Paladino.
    setCanalizarDivindadeGasto(0);
    setMaosConsagradasGasto(0);
    setResplendorSagradoGasto(false); // Juramento da Devoção
    setResplendorSagradoAtiva(false); // Juramento da Devoção

    fimDoTurno();
  }

  function descansoCurto() {
    // Percorre TODAS as classes do personagem (não só a ativa) — o
    // Bruxo recupera Magia de Pacto no Descanso Curto mesmo se a pill
    // em foco agora for outra classe (Fase M4b, achado do mesmo bug de
    // pool compartilhado corrigido nesta entrega). `algumCirculoRecuperou`
    // é calculado ANTES do `setEspacosGastosPorClasseECirculo` (não
    // dentro do updater) — o updater do useState não roda na hora, na
    // sequência síncrona desta função.
    const circulosQueRecuperamPorClasse = classesAtual.map((c) => {
      const classeCatalogo = catalogoClasses.find((cc) => cc.nome === c.classe) ?? null;
      const circulos = espacosDeMagiaAtivos(classeCatalogo, c.nivel)
        .filter((e) => e.recuperaNoDescansoCurto)
        .map((e) => e.circulo);
      return { classeNome: c.classe, circulos };
    });
    const algumCirculoRecuperou = circulosQueRecuperamPorClasse.some((c) => c.circulos.length > 0);
    if (algumCirculoRecuperou) {
      setEspacosGastosPorClasseECirculo((prev) => {
        const proximo = { ...prev };
        for (const { classeNome, circulos } of circulosQueRecuperamPorClasse) {
          if (circulos.length === 0) continue;
          const poolClasse = { ...(proximo[classeNome] ?? {}) };
          for (const circ of circulos) poolClasse[circ] = 0;
          proximo[classeNome] = poolClasse;
        }
        return proximo;
      });
    }
    // Resto do Descanso Curto — mesmo agrupamento por classe (ordem
    // alfabética) do Descanso Longo, ver comentário em `descansoLongo`.

    // Espécie.
    setPicoDeAdrenalinaGasto(0); // Orc

    // Bárbaro.
    setFuriaGasto((v) => Math.max(0, v - 1));
    setFuriaImplacavelUsos(0);

    // Bardo.
    if (fonteDeInspiracao) setInspiracaoGasto(0);

    // Bruxo.
    setLivroDasSombrasGasto(false);
    setResistenciaInferaGasto(false); // Patrono Ínfero

    // Guerreiro.
    setFolegoGasto((v) => Math.max(0, v - 1));

    // Mago.
    setMemorizarMagiaGasta(false);
    setAssinaturaMagicaGastas([]);

    // Monge.
    setPontosDeFocoGasto(0);

    // Psiônico (UA) — recupera 1 Dado de Energia Psiônica.
    setDadosEnergiaPsionicaGasto((v) => Math.max(0, v - 1));
    setConexaoTelepaticaAlcance(null); // a "próxima hora" já passou
    // Defesa Psiônica dura só "até o início do próximo turno" — 1h de
    // Descanso Curto é muito mais longo que isso, então também encerra.
    setDefesaPsionicaAtiva(false);
    // Mente Aguçada dura só "1 minuto ou até Incapacitado" — 1h de
    // Descanso Curto também é mais longo que isso.
    setMenteAgucadaAtiva(false);
    setMenteAgucadaAnotado(null);
    // Transe Destrutivo dura só "10 minutos" — 1h de Descanso Curto
    // também é mais longo que isso.
    setTranseDestrutivoAtivo(false);
    // Sussurrador Mental (Talento Selvagem) — regra real recupera no
    // Descanso Curto OU Longo, diferente dos outros grupos.
    setSussurradorMentalGasto(false);

    // Paladino.
    setCanalizarDivindadeGasto((v) => Math.max(0, v - 1));
  }

  /** Toca em "Descanso Curto"/"Descanso Longo" (aba Atributos) — só
   * dispara a transição visual (`DescansoOverlay`); o reset de verdade
   * (`descansoCurto`/`descansoLongo`) só acontece com a tela já 100%
   * preta, ver `aoFadeInCompleto`. */
  function iniciarDescanso(tipo: TipoDescanso) {
    setDescansoEmAndamento({ tipo, fase: 'entrando' });
  }

  function aoFadeInCompleto() {
    if (!descansoEmAndamento) return;
    if (descansoEmAndamento.tipo === 'curto') {
      descansoCurto();
      // Recuperação Arcana não mexe no que `descansoCurto()` já
      // resetou (Espaços de Magia normais do Mago recuperam no Longo,
      // não no Curto) — dá pra ler o pool de antes com segurança.
      const gastosMago = classeComRecuperacaoArcana
        ? (espacosGastosPorClasseECirculo[classeComRecuperacaoArcana.classe] ?? {})
        : {};
      const perguntaRecuperacaoArcana =
        classeComRecuperacaoArcana !== undefined && podeUsarRecuperacaoArcana(classeComRecuperacaoArcana.nivel, gastosMago);
      setDescansoEmAndamento((prev) =>
        prev ? { ...prev, fase: perguntaRecuperacaoArcana ? 'perguntaRecuperacaoArcana' : 'saindo' } : prev,
      );
      return;
    }
    descansoLongo();
    // Monta a fila de perguntas aplicáveis e ordena por classe alfabética
    // (pedido do Osmar, 2026-10) — Mago antes de Paladino, por exemplo,
    // e as 2 perguntas do Mago (redefinir + Maestria) ficam juntas, uma
    // depois da outra, antes de qualquer pergunta de outra classe.
    const perguntas: PerguntaDescansoLongo[] = [];
    // Só pergunta se sobra alguma Magia Preparada pra redefinir — sem
    // isso, um Mago nível 1 (0 Magias Preparadas ainda escolhidas)
    // veria uma pergunta sem sentido.
    if (usaRedefPorDescanso && magiasPreparadasAtuais.length > 0) {
      perguntas.push({ tipo: 'mago-redefinir', classe: 'Mago' });
    }
    if (Object.keys(maestriaDeMagiasAtuais).length > 0) {
      perguntas.push({ tipo: 'mago-maestria', classe: 'Mago' });
    }
    // Paladino (Padrão B): mesma pergunta ("quer alterar suas magias
    // preparadas?"), mas a tela que abre troca só 1 — ver
    // `aoConfirmarRedefinicao`/render de `escolhendoMagias`. Checada
    // INDEPENDENTE da do Mago (antes, um `!perguntaRedefinirMago` fazia
    // a pergunta do Paladino sumir de vez quando as 2 classes estavam na
    // mesma ficha — ver PENDENCIAS.md/EmDev.md, foco Multiclasse
    // Entrega 3).
    if (classeComTrocaDeUmaMagia !== undefined && magiasPreparadasAtuais.some((m) => m.classe === classeComTrocaDeUmaMagia.classe)) {
      perguntas.push({ tipo: 'trocarUma', classe: classeComTrocaDeUmaMagia.classe });
    }
    perguntas.sort((a, b) => a.classe.localeCompare(b.classe, 'pt-BR'));
    setDescansoEmAndamento((prev) =>
      prev
        ? {
            ...prev,
            fase: perguntas.length > 0 ? faseDaPerguntaDescansoLongo(perguntas[0].tipo) : 'saindo',
            filaPerguntas: perguntas,
          }
        : prev,
    );
  }

  /** Avança a fila de perguntas do Descanso Longo depois que a pergunta
   * ATUAL (1ª da fila) foi respondida (confirmada, ou não/cancelada) —
   * tira ela da fila e mostra a próxima (se houver), senão já manda pro
   * fade-out. */
  function avancarFilaDescansoLongo(prev: NonNullable<typeof descansoEmAndamento>): Partial<NonNullable<typeof descansoEmAndamento>> {
    const resto = (prev.filaPerguntas ?? []).slice(1);
    if (resto.length === 0) return { fase: 'saindo', filaPerguntas: [] };
    return { fase: faseDaPerguntaDescansoLongo(resto[0].tipo), filaPerguntas: resto };
  }

  /** Resposta ao prompt "quer alterar suas magias preparadas?" —
   * `sim` abre a tela de escolha (Mago: livre; Paladino: troca só 1 —
   * ver `descansoEmAndamento.filaPerguntas[0].tipo`); `não` avança a
   * fila pra próxima pergunta pendente, senão já manda pro fade-out. */
  function aoResponderRedefinir(sim: boolean) {
    setDescansoEmAndamento((prev) => (prev ? { ...prev, ...(sim ? { fase: 'escolhendoMagias' } : avancarFilaDescansoLongo(prev)) } : prev));
  }

  function aoConfirmarRedefinicao(novaLista: string[], classeNome = 'Mago') {
    // Redefinição livre por Descanso Longo — Mago (Livro de Magias),
    // sempre 'Mago' mesmo que o pill não esteja lá (ver Entrega 5d —
    // `usaRedefPorDescanso` já checa isso por classesAtual, não pela
    // classe ativa). Paladino (troca de 1) passa a própria classe.
    setMagiasPreparadasAtuais(marcarClasseDasEscolhas(novaLista, magiasPreparadasAtuais, classeNome));
    setDescansoEmAndamento((prev) => (prev ? { ...prev, ...avancarFilaDescansoLongo(prev) } : prev));
  }

  /** Resposta ao prompt "quer trocar 1 magia de Maestria?" — `sim` abre
   * a tela de troca (`MaestriaDeMagiasTrocaShell`); `não` avança a fila
   * (pode ter mais pergunta de outra classe depois, ver `aoFadeInCompleto`). */
  function aoResponderMaestriaTroca(sim: boolean) {
    setDescansoEmAndamento((prev) => (prev ? { ...prev, ...(sim ? { fase: 'trocandoMaestria' } : avancarFilaDescansoLongo(prev)) } : prev));
  }

  function aoConfirmarMaestriaTroca(escolha: Record<number, string>) {
    setMaestriaDeMagiasAtuais(escolha);
    setDescansoEmAndamento((prev) => (prev ? { ...prev, ...avancarFilaDescansoLongo(prev) } : prev));
  }

  /** Resposta ao prompt "quer usar Recuperação Arcana?" — `sim` abre a
   * tela de escolha por círculo (`RecuperacaoArcanaShell`); `não` já
   * manda pro fade-out. */
  function aoResponderRecuperacaoArcana(sim: boolean) {
    setDescansoEmAndamento((prev) => (prev ? { ...prev, fase: sim ? 'recuperandoEspacos' : 'saindo' } : prev));
  }

  function aoConfirmarRecuperacaoArcana(escolha: Record<number, number>) {
    const classeNome = classeComRecuperacaoArcana?.classe;
    if (classeNome) {
      setEspacosGastosPorClasseECirculo((prev) => {
        const poolClasse = { ...(prev[classeNome] ?? {}) };
        for (const [c, qtd] of Object.entries(escolha)) {
          const circulo = Number(c);
          poolClasse[circulo] = Math.max(0, (poolClasse[circulo] ?? 0) - qtd);
        }
        return { ...prev, [classeNome]: poolClasse };
      });
    }
    setDescansoEmAndamento((prev) => (prev ? { ...prev, fase: 'saindo' } : prev));
  }

  function aoFimDaTransicaoDescanso() {
    // Descanso Curto: só abre o passo de Dados de Vida se dá pra usar de
    // verdade (tem dado sobrando, está vivo e com PV faltando) — com PV
    // cheio, pula o passo todo (pedido do Osmar).
    if (
      descansoEmAndamento?.tipo === 'curto' &&
      totalDeDadosRestantes(reservaDadosDeVida) > 0 &&
      pvAtual > 0 &&
      pvAtual < personagem.pvMax
    ) {
      setDadosDeVidaAberto(true);
    }
    setDescansoEmAndamento(null);
  }

  function gastarDadoDeVida(tipo: string, cura: number) {
    setDadosDeVidaGastos((prev) => ({ ...prev, [tipo]: (prev[tipo] ?? 0) + 1 }));
    alterarPv(cura);
  }

  function usarAstuciaMagica() {
    if (astuciaMagicaGasta || !espacoPactoAtual || astuciaMagicaRecupera <= 0) return;
    const circulo = espacoPactoAtual.circulo;
    // Recupera espaço de Pacto de verdade — mesmo achado da Entrega
    // 5d: o pool de Pacto é sempre do Bruxo, mesmo quando ele não é a
    // classe ativa no pill (`atualizarEspacosGastos` sem 2º argumento
    // gastaria/devolveria do pool da classe ATIVA errado nesse caso).
    atualizarEspacosGastos((prev) => ({ ...prev, [circulo]: Math.max(0, (prev[circulo] ?? 0) - astuciaMagicaRecupera) }), 'Bruxo');
    setAstuciaMagicaGasta(true);
  }

  const contatarPatrono = recursoFlagUnica(contatarPatronoGasto, setContatarPatronoGasto);
  function usarContatarPatrono() {
    contatarPatrono.usar();
  }

  function aplicarBencaoDoTenebroso() {
    const valor = valorBencaoDoTenebroso(carMod, nivelBencaoDoTenebroso);
    setPvTemporario((atual) => ganharPvTemporario(atual, valor));
  }

  /** Campo de Rebatimento ganha PV Temporário pro PRÓPRIO personagem (não pro atacante, que o
   * app não rastreia) — sempre, independente do resultado da salvaguarda. */
  function ganharPvTempCampoDeRebatimento(valor: number) {
    setPvTemporario((atual) => ganharPvTemporario(atual, valor));
  }

  function usarArcanaMistica(circulo: number) {
    if (arcanaMisticaGastos.includes(circulo)) return;
    setArcanaMisticaGastos((prev) => [...prev, circulo]);
  }

  /** Chamado sempre que uma magia conjura de graça (Maestria de Magias,
   * Assinatura Mágica OU magia fixa de classe base — Destruição
   * Divina/Convocar Montaria) — só marca "gasta" nos 2 últimos casos
   * (Maestria é ilimitada, não precisa de contador). Ver
   * `core/assinaturaMagica.ts`/`core/magiasFixasDeClasse.ts`. */
  function usarMagiaGratis(nomeMagia: string) {
    if (assinaturaMagicaAtuais.includes(nomeMagia) && !assinaturaMagicaGastas.includes(nomeMagia)) {
      setAssinaturaMagicaGastas((prev) => [...prev, nomeMagia]);
    }
    if (magiasFixasClasseAtuais.some((m) => m.nomeMagia === nomeMagia)) {
      setMagiasFixasClasseGastas((prev) => ({ ...prev, [nomeMagia]: (prev[nomeMagia] ?? 0) + 1 }));
    }
  }

  /** Sobrecarga (Mago/Evocador) — incrementa o contador de usos desde
   * o último Descanso Longo, chamado toda vez que o jogador ESCOLHE
   * o dano máximo (não quando rola normal). */
  function usarSobrecarga() {
    setSobrecargaUsosDesdeDescanso((n) => n + 1);
  }

  function usarMagiaGratisDeInvocacao(item: MagiaGratisDeInvocacao) {
    if (item.recarga === 'descansoLongo' && !magiasGratisGastas.includes(item.invocacaoId)) {
      setMagiasGratisGastas((prev) => [...prev, item.invocacaoId]);
    }
    if (item.pvTemporarioConcedido !== null) {
      setPvTemporario((atual) => ganharPvTemporario(atual, item.pvTemporarioConcedido!));
    }
  }

  /** Chave própria (`talento:...`) na MESMA lista `magiasGratisGastas`
   * das Invocações Místicas — nunca colide com `invocacaoId` (ids de
   * catálogos diferentes), evita criar um 2º array de "gasto" só pra
   * isso. */
  function chaveMagiaGratisTalento(item: MagiaGratisDeTalentoGeral): string {
    return `talento:${item.talentoId}:${item.magia.nome}`;
  }

  function usarMagiaGratisDeTalentoGeral(item: MagiaGratisDeTalentoGeral) {
    const chave = chaveMagiaGratisTalento(item);
    if (item.recarga === 'descansoLongo' && !magiasGratisGastas.includes(chave)) {
      setMagiasGratisGastas((prev) => [...prev, chave]);
    }
  }

  /** Ritual Rápido (Conjurador Ritualista) — 1 uso ÚNICO COMPARTILHADO
   * entre TODAS as magias Rituais conhecidas (não 1 por magia, ver
   * `CHAVE_RITUAL_RAPIDO`). Mesma lista `magiasGratisGastas`, reseta
   * junto no Descanso Longo sem precisar de tratamento especial. */
  function usarRitualRapido() {
    if (!magiasGratisGastas.includes(CHAVE_RITUAL_RAPIDO)) {
      setMagiasGratisGastas((prev) => [...prev, CHAVE_RITUAL_RAPIDO]);
    }
  }

  const limiteTrocasMaestria = Math.max(
    1,
    ...classesAtual.map((c) => {
      const obj = catalogoClasses.find((k) => k.nome === c.classe);
      return obj ? trocasDeMaestriaPorDescanso(obj, c.nivel) : 0;
    }),
  );

  function trocarArmaMaestria(armaAntiga: string, armaNova: string) {
    setMaestriaArma((prev) => prev.map((a) => (a === armaAntiga ? armaNova : a)));
    setMaestriaArmaTrocasFeitas((n) => n + 1);
  }

  function trocarMaestriaArmaExtra(armaNova: string) {
    setMaestriaArmaExtra(armaNova);
    setMaestriaArmaTalentoTrocaDisponivel(false);
  }

  function alterarQuantidadeItem(id: string, delta: number) {
    setItensMochila((prev) =>
      prev.map((it) => (it.id === id ? { ...it, quantidade: Math.max(0, it.quantidade + delta) } : it)),
    );
  }

  function removerItemMochila(id: string) {
    setItensMochila((prev) => prev.filter((it) => it.id !== id));
  }

  function adicionarItemMochila(nome: string, quantidade: number) {
    setItensMochila((prev) => [...prev, criarItemManual(nome, quantidade)]);
  }

  function equiparItem(id: string, slot: SlotEquipamento) {
    // Fúria (Bárbaro) encerra sozinha ao vestir Armadura Pesada — regra
    // real, ver sdd/sdd-barbaro-furia.md. Só checa quando o slot é
    // 'armadura' pra não gastar um find() à toa nos outros slots.
    if (slot === 'armadura' && furiaAtiva) {
      const item = itensMochila.find((it) => it.id === id);
      const catalogo = item ? armaduras.find((a) => a.nome === item.nome) : undefined;
      if (catalogo?.categoria.startsWith('Armadura Pesada')) {
        setFuriaAtiva(false);
      }
    }
    setItensMochila((prev) => equiparNoSlot(prev, id, slot));
  }

  function desequiparItem(id: string) {
    setItensMochila((prev) => desequiparItemPuro(prev, id));
  }

  function adicionarPet(nome: string, criaturaId: string, origemInvocacaoId?: string, ajustes?: AjustesPet) {
    const criatura = criaturas.find((c) => c.id === criaturaId);
    if (!criatura) return;
    setPets((prev) => {
      // Convocar de novo pela MESMA fonte substitui o pet anterior
      // dela (mesmo padrão de "só 1 arma de pacto por vez" do Pacto da
      // Lâmina) — nunca afeta pets de outras origens/avulsos.
      const semAntigoDaMesmaFonte = origemInvocacaoId ? prev.filter((p) => p.origemInvocacaoId !== origemInvocacaoId) : prev;
      return [...semAntigoDaMesmaFonte, criarPet(nome, criatura, origemInvocacaoId, ajustes)];
    });
  }

  function removerPet(id: string) {
    setPets((prev) => prev.filter((p) => p.id !== id));
  }

  function alterarPvPet(id: string, delta: number) {
    setPets((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const criatura = criaturas.find((c) => c.id === p.criaturaId);
        if (!criatura) return p;
        return alterarPvPetPuro(p, delta, pvMaxEfetivoPet(p, criatura));
      }),
    );
  }

  function alternarBonusLegiaoDosMortos(id: string, ligado: boolean, circuloDoEspacoGasto: number) {
    setPets((prev) =>
      prev.map((p) =>
        p.id === id
          ? comBonusExtra(p, ligado ? { rotulo: 'Legião dos Mortos', ...bonusLegiaoDosMortos(circuloDoEspacoGasto, modIntAtual) } : null)
          : p,
      ),
    );
  }

  function usarColheitaDosMortos(petId: string, cura: number) {
    alterarPvPet(petId, -9999);
    alterarPv(cura);
  }

  function usarMestreDaMorte(petIds: string[]) {
    setPets((prev) => prev.map((p) => (petIds.includes(p.id) ? ganharPvTemporarioPet(p, pvTempMestreDaMorteAtual) : p)));
  }

  function alternarDuasMaos(id: string) {
    setItensMochila((prev) => alternarDuasMaosVersatil(prev, id));
  }

  function alternarSintonizacaoItem(id: string) {
    setItensMochila((prev) => alternarSintonizacao(prev, id));
  }

  function vincularArmaDePactoHandler(nomeArma: string) {
    setItensMochila((prev) => vincularArmaDePacto(prev, nomeArma));
  }

  function desvincularArmaDePactoHandler() {
    setItensMochila((prev) => desvincularArmaDePacto(prev));
  }

  const usoFolego = recursoContado(usosFolegoMaximo, folegoGasto, setFolegoGasto);
  function usarUsoFolego(): boolean {
    return usoFolego.usar();
  }

  const usoCanalizarDivindade = recursoContado(usosCanalizarMaximo, canalizarDivindadeGasto, setCanalizarDivindadeGasto);
  function usarUsoCanalizarDivindade(): boolean {
    return usoCanalizarDivindade.usar();
  }

  // Mãos Consagradas (Paladino) — diferente dos recursos "1 uso por vez"
  // acima, aqui o jogador escolhe QUANTOS PV gastar da reserva. 1 toque
  // só pode curar PV E remover condição(ões) juntos (regra real — Toque
  // Restaurador nível 14 só adiciona condição à lista, não é exclusivo
  // com curar, ver `core/maosConsagradas.ts`). Cura só aplica no PV de
  // verdade quando `alvo === 'self'` (via `alterarPv`, mesma função dos
  // botões manuais) — `alvo === 'outro'`/condições só descontam da
  // reserva, o app não tem ficha de aliados pra aplicar em outra
  // criatura, e remover condição nunca restaura PV de ninguém.
  function gastarReservaMaosConsagradas(pontos: number): boolean {
    if (pontos <= 0 || pontos > restantesMaosConsagradas) return false;
    setMaosConsagradasGasto((v) => v + pontos);
    return true;
  }
  function confirmarMaosConsagradas(pontosCurar: number, alvo: 'self' | 'outro' | null, condicoes: string[]): boolean {
    const total = custoTotalMaosConsagradas(pontosCurar, condicoes.length);
    if (!gastarReservaMaosConsagradas(total)) return false;
    if (alvo === 'self' && pontosCurar > 0) alterarPv(pontosCurar);
    return true;
  }

  const indomavel = recursoContado(indomavelMaximo, indomavelGasto, setIndomavelGasto);
  function usarIndomavel(): boolean {
    return indomavel.usar();
  }

  const pontoDeSorte = recursoContado(pontosDeSorteMaximo, pontosDeSorteGasto, setPontosDeSorteGasto);
  function usarPontoDeSorte(): boolean {
    return pontoDeSorte.usar();
  }

  const sorteDoTenebroso = recursoContado(sorteDoTenebrosoMaximo, sorteDoTenebrosoGasto, setSorteDoTenebrosoGasto);
  function usarSorteDoTenebroso(): boolean {
    return sorteDoTenebroso.usar();
  }

  const lancarNoInferno = recursoFlagUnica(lancarNoInfernoGasto, setLancarNoInfernoGasto);
  function usarLancarNoInferno(): boolean {
    return lancarNoInferno.usar();
  }

  function recuperarLancarNoInfernoComEspacoDePacto(): boolean {
    if (!lancarNoInfernoGasto) return false;
    if (!gastarQualquerSlot()) return false;
    setLancarNoInfernoGasto(false);
    return true;
  }

  // Registra "A Sorte do Próprio Tenebroso" como bônus extra disponível
  // no modal de rolagem global (ver RollContext) — some sozinho
  // (`registrarBonusExtra(null)`) se a Ficha desmontar ou o personagem
  // deixar de ter a característica.
  useEffect(() => {
    if (!sorteDoTenebrosoDisponivel) {
      registrarBonusExtra(null);
      return;
    }
    registrarBonusExtra({
      rotulo: 'Sorte do Ten.',
      lados: 10,
      restantes: sorteDoTenebrosoRestantes,
      maximo: sorteDoTenebrosoMaximo,
      usar: usarSorteDoTenebroso,
    });
    return () => registrarBonusExtra(null);
  }, [sorteDoTenebrosoDisponivel, sorteDoTenebrosoRestantes, sorteDoTenebrosoMaximo, registrarBonusExtra]);

  // Registra Sorte (Pequenino) no modal de rolagem global — some
  // sozinho se a Ficha desmontar ou a espécie mudar.
  useEffect(() => {
    registrarSorte(selecao.especie === 'Pequenino');
    return () => registrarSorte(false);
  }, [selecao.especie, registrarSorte]);

  function alternarInspiracaoHeroica() {
    setInspiracaoHeroicaAtiva((v) => !v);
  }

  // Registra Inspiração Heroica no modal de rolagem global — some
  // sozinha se a Ficha desmontar. `usar` zera o flag quando o
  // jogador reroga um d20 pelo RollOverlay (ver RollContext).
  useEffect(() => {
    registrarInspiracaoHeroica({
      disponivel: inspiracaoHeroicaAtiva,
      usar: () => setInspiracaoHeroicaAtiva(false),
    });
    return () => registrarInspiracaoHeroica(null);
  }, [inspiracaoHeroicaAtiva, registrarInspiracaoHeroica]);

  // Disciplinas Psiônicas que somam Dado de Energia a um d20 (E4b) — botão "✨ +1d6 <Disciplina>" no popup da rolagem.
  useEffect(() => {
    if (dadosEnergiaRestantes <= 0 || disciplinasPsionicasAtuais.length === 0) {
      registrarDadoPsionico(null);
      return;
    }
    registrarDadoPsionico({
      opcaoPara: (rolagem) => {
        const d = disciplinaParaRolagem(disciplinasPsionicasAtuais, rolagem);
        if (!d) return null;
        // Só a rolagem COM turno (ataque, aba Combate) respeita "1 disciplina por turno"; perícia pela aba Atributos é livre.
        const limitaPorTurno = rolagemTemLimiteDeTurno(rolagem);
        const uso = limitaPorTurno ? podeUsarDisciplina({ usadas: disciplinasUsadasNoTurno }, d.id) : { pode: true as const };
        return { id: d.id, rotulo: d.nome, quantidade: 1, lados: dadosEnergiaLados, bloqueioMotivo: uso.pode ? null : uso.motivo, limitaPorTurno };
      },
      iniciar: (o) => {
        if (o.limitaPorTurno) setDisciplinasUsadasNoTurno((prev) => registrarUsoDeDisciplina({ usadas: prev }, o.id).usadas);
      },
      gastar: (o) => setDadosEnergiaPsionicaGasto((v) => v + o.quantidade),
    });
    return () => registrarDadoPsionico(null);
  }, [dadosEnergiaRestantes, dadosEnergiaLados, disciplinasPsionicasAtuais, disciplinasUsadasNoTurno, registrarDadoPsionico]);

  // Surto Psiônico (nível 7, E5c) — registrado 1x; o motor de dado
  // (RollContext) decide sozinho quando oferecer (ver
  // `rolarDadoDeEnergiaPsionica`/`DadoPsionicoProvider`). `gastar`
  // desconta 1 Dado de Vida do MENOR tipo disponível (poupa os maiores
  // pra cura depois) — `reservaDadosDeVida` já vem ordenada do menor
  // pro maior lado.
  useEffect(() => {
    const nivelPsionicoAtual = psionicoEntry?.nivel ?? 0;
    if (!temSurtoPsionico(nivelPsionicoAtual) || totalDeDadosRestantes(reservaDadosDeVida) <= 0) {
      registrarSurtoPsionico(null);
      return;
    }
    const proximo = reservaDadosDeVida.find((r) => r.restantes > 0);
    registrarSurtoPsionico({
      disponivel: true,
      proximoTipo: proximo ? { tipo: proximo.tipo, restantes: proximo.restantes } : null,
      gastar: () => {
        const tipo = reservaDadosDeVida.find((r) => r.restantes > 0)?.tipo;
        if (!tipo) return;
        setDadosDeVidaGastos((prev) => ({ ...prev, [tipo]: (prev[tipo] ?? 0) + 1 }));
      },
    });
    return () => registrarSurtoPsionico(null);
  }, [psionicoEntry?.nivel, reservaDadosDeVida, registrarSurtoPsionico]);

  // Força Vital Incandescente (nível 20, E5d) — registrado 1x, mesmo
  // padrão do Surto acima. `gastarDadosDeVida` desconta N Dados de
  // Vida, sempre o(s) MENOR(ES) tipo(s) disponível(is) primeiro
  // (poupa os maiores pra cura), podendo cruzar tipos se precisar
  // (ex.: só resta 1 d6 e pede 2 — gasta o d6 e o próximo menor).
  useEffect(() => {
    const nivelPsionicoAtual = psionicoEntry?.nivel ?? 0;
    if (!temForcaVitalIncandescente(nivelPsionicoAtual)) {
      registrarForcaVitalIncandescente(null);
      return;
    }
    registrarForcaVitalIncandescente({
      disponivel: true,
      usadaNoTurno: forcaVitalUsadaNoTurno,
      maximo: maximoDadosDeVidaForcaVital(totalDeDadosRestantes(reservaDadosDeVida)),
      totalDisponivel: totalDeDadosRestantes(reservaDadosDeVida),
      gastarDadosDeVida: (quantidade) => {
        const restantesPorTipo = new Map(reservaDadosDeVida.map((r) => [r.tipo, r.restantes]));
        const tipos: string[] = [];
        for (let i = 0; i < quantidade; i++) {
          const tipo = [...restantesPorTipo.entries()].find(([, r]) => r > 0)?.[0];
          if (!tipo) break;
          tipos.push(tipo);
          restantesPorTipo.set(tipo, (restantesPorTipo.get(tipo) ?? 0) - 1);
        }
        if (tipos.length === 0) return;
        setDadosDeVidaGastos((prev) => {
          const next = { ...prev };
          for (const tipo of tipos) next[tipo] = (next[tipo] ?? 0) + 1;
          return next;
        });
      },
      marcarUsadaNoTurno: () => setForcaVitalUsadaNoTurno(true),
    });
    return () => registrarForcaVitalIncandescente(null);
  }, [psionicoEntry?.nivel, reservaDadosDeVida, forcaVitalUsadaNoTurno, registrarForcaVitalIncandescente]);

  // Transe Destrutivo (Psicinético nível 6, E6c-f) — registrado 1x. `disponivel` exige a
  // característica E o estado ligado (`transeDestrutivoAtivo`); sem `gastar`/`maximo` — a
  // rolagem bônus nunca consome o Dado de Energia Psiônica (ver `core/transeDestrutivo.ts`).
  useEffect(() => {
    if (!temTranseDestrutivo) {
      registrarTranseDestrutivo(null);
      return;
    }
    registrarTranseDestrutivo({
      disponivel: transeDestrutivoAtivo,
      dadosLados: dadosEnergiaLados,
    });
    return () => registrarTranseDestrutivo(null);
  }, [temTranseDestrutivo, transeDestrutivoAtivo, dadosEnergiaLados, registrarTranseDestrutivo]);

  // Biocinese (Talento Selvagem, E7) — registrado 1x, mesmo padrão de Transe Destrutivo acima,
  // mas GASTA 1 uso de verdade (`restantes`/`onUsar`, ver `BiocineseProvider`).
  useEffect(() => {
    if (!temBiocineseAtivo) {
      registrarBiocinese(null);
      return;
    }
    registrarBiocinese({
      disponivel: usosBiocineseRestantes > 0,
      restantes: usosBiocineseRestantes,
      // Mesmo contrato de `recursoContado.usar` (`ui/ficha/hooks/recursoGasto.ts`), reimplementado
      // direto aqui pra não depender do objeto (referência nova a cada render) no array de deps.
      onUsar: () => {
        if (usosBiocineseRestantes <= 0) return false;
        setBiocineseTalentoGasto((v) => v + 1);
        return true;
      },
    });
    return () => registrarBiocinese(null);
  }, [temBiocineseAtivo, usosBiocineseRestantes, registrarBiocinese]);

  /** Dispensar a Disciplina pós-conjuração (E4c) não custa nada — o texto da regra é sempre "você
   * pode gastar", nunca automático. Se essa Disciplina ia virar linha extra num popup de Salvaguarda
   * pendente (`aoResolverSalvaguarda`), ainda assim precisa liberar a Salvaguarda pra abrir — só
   * sem o aviso. */
  function dispensarDisciplinaPosConjuracao() {
    const d = disciplinaPosConjuracaoPendente;
    setDisciplinaPosConjuracaoPendente(null);
    d?.aoResolverSalvaguarda?.(null);
  }

  /** "Sim" na Disciplina pós-conjuração pendente (Aperfeiçoamento de Precognição/Bio-Retorno/
   * Insinuação do Id/Pensamentos Destrutivos, E4c) — gasta os Dados de Energia Psiônica, rola (se
   * sobrar algum pra rolar) e aplica o resultado de cada uma. `quantidadeDados` pode ser 0/negativo
   * nas 2 que usam o mod. de Inteligência como contagem — aí não rola nada, só garante o mínimo de 1
   * do próprio texto da regra.
   *
   * Insinuação do Id/Pensamentos Destrutivos sempre vêm de magia com salvaguarda — em vez de um
   * `AvisoModal` separado (que ficava escondido atrás do popup de Salvaguarda, que abria junto),
   * o texto do resultado vira linha extra DENTRO do popup de Salvaguarda, via
   * `aoResolverSalvaguarda` (quem chamou só abre a Salvaguarda depois disso resolver — pedido do
   * Osmar, 2026-10). As outras 2 nunca têm Salvaguarda associada, então continuam no `AvisoModal`. */
  function usarDisciplinaPosConjuracao() {
    const d = disciplinaPosConjuracaoPendente;
    if (!d) return;
    setDisciplinaPosConjuracaoPendente(null);
    setDisciplinasUsadasNoTurno((prev) => registrarUsoDeDisciplina({ usadas: prev }, d.id).usadas);
    const numDados = Math.max(0, d.quantidadeDados);

    function aplicar(somaDados: number) {
      let texto = '';
      if (d!.id === 'bio-retorno') {
        const pv = pvTemporarioBioRetorno(somaDados, modIntAtual);
        setPvTemporario((atual) => ganharPvTemporario(atual, pv));
        texto = `Você ganhou ${pv} Pontos de Vida Temporários.`;
      } else if (d!.id === 'pensamentos-destrutivos') {
        const dano = danoPensamentosDestrutivos(somaDados, modIntAtual);
        texto = `${dano} de dano Psíquico extra numa criatura à vista, mesmo que ela passe no teste de resistência.`;
      } else if (d!.id === 'aperfeicoamento-de-precognicao') {
        const bonus = bonusAperfeicoamentoDePrecognicao(somaDados);
        texto = `Escolha uma criatura à vista a até 18m (pode ser você) — ela recebe +${bonus} no próximo Teste de D20 que fizer, até o fim do seu próximo turno.`;
      } else if (d!.id === 'insinuacao-do-id') {
        const reducao = reducaoInsinuacaoDoId(somaDados);
        texto = `Um dos alvos à vista dessa magia subtrai ${reducao} do teste de resistência dele contra ela.`;
      }
      if (d!.aoResolverSalvaguarda) {
        d!.aoResolverSalvaguarda(`🔮 Dado Psiônico: ${d!.nome} — ${texto}`);
      } else {
        setDisciplinaPosConjuracaoResultado({ titulo: `🔮 ${d!.nome}`, texto });
      }
    }

    if (numDados <= 0) {
      aplicar(0);
      return;
    }
    setDadosEnergiaPsionicaGasto((v) => v + numDados);
    // Soma dos dados guardada numa variável mutável (não aplica direto em
    // `onResultado`) porque Pensamentos Destrutivos pode qualificar pro
    // "Modo de Ataque" da Mente Aguçada (troca o menor dado DEPOIS da
    // rolagem concluir) — aplicar cedo demais congelaria o texto do dano
    // com a soma de ANTES da troca. `onTrocado` atualiza a soma pro valor
    // novo; só aplica de verdade quando o popup fecha (`confirmarFechamento`).
    let somaFinal = 0;
    rolarDadoDeEnergiaPsionica(rolarDados, {
      label: `${d.nome} — Dado${numDados > 1 ? 's' : ''} de Energia Psiônica`,
      formula: `${numDados}d${dadosEnergiaLados}`,
      quantidade: numDados,
      lados: dadosEnergiaLados,
      mod: 0,
      temContextoDeTurno: d.temContextoDeTurno,
      onResultado: (soma) => {
        somaFinal = soma;
      },
      // Força Vital Incandescente (E5d): mesmo cuidado de staleness, atualiza `somaFinal`.
      onForcaVitalAplicada: (novoTotal) => {
        somaFinal = novoTotal;
      },
      confirmarFechamento: { aoTocar: () => aplicar(somaFinal) },
      // Pensamentos Destrutivos causa dano Psíquico direto — qualifica pro
      // "Modo de Ataque" da Mente Aguçada igual qualquer outro dano Psíquico.
      // `d.temContextoDeTurno` já vem certo de quem disparou a conjuração
      // (Combate/Reação = true, Magias = false) — só trava o turno quando
      // fizer sentido (ver `DisciplinaPosConjuracaoPendente`).
      ofertaTrocaDeDado:
        d.id === 'pensamentos-destrutivos'
          ? ofertaMenteAgucada(
              'Psíquico',
              menteAgucadaAtiva,
              menteAgucadaAnotado,
              menteAgucadaUsadaNoTurno,
              d.temContextoDeTurno,
              (novoTotal) => {
                somaFinal = novoTotal;
                if (d.temContextoDeTurno) setMenteAgucadaUsadaNoTurno(true);
              },
            )
          : undefined,
      // Surto Psiônico (Reserva — ver `rolarDadoDeEnergiaPsionica`): mesmo cuidado de staleness, atualiza `somaFinal`.
      onSurtoPsionicoAplicado: (novoTotal) => {
        somaFinal = novoTotal;
      },
    });
  }

  // Sortudo (Talento de Origem) — botão "🍀 Vantagem" na rolagem d20, gasta 1 Ponto de Sorte.
  useEffect(() => {
    registrarSortudo({
      disponivel: pontosDeSorteMaximo > 0 && pontosDeSorteRestantes > 0,
      restantes: pontosDeSorteRestantes,
      usar: usarPontoDeSorte,
    });
    return () => registrarSortudo(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pontosDeSorteMaximo, pontosDeSorteRestantes, registrarSortudo]);

  // Sobrevivente Disciplinado (Monge nível 14) — reroll de Salvaguarda
  // gastando 1 Ponto de Foco, no modal de rolagem global.
  useEffect(() => {
    registrarSobreviventeDisciplinado({
      disponivel: podeRerolarSalvaguardaComFoco(mongeEntry?.nivel ?? 0, pontosDeFocoRestantes),
      usar: gastarPontoDeFoco,
    });
    return () => registrarSobreviventeDisciplinado(null);
  }, [mongeEntry?.nivel, pontosDeFocoRestantes, registrarSobreviventeDisciplinado]);

  // Registra Força Indomável (Bárbaro nível 18) no modal de rolagem
  // global — aplica sozinho em teste/salvaguarda de Força (sem botão,
  // sem custo, ver `RollContext.tsx`). Some sozinha se a Ficha
  // desmontar ou a classe/nível/valor de Força mudar.
  useEffect(() => {
    registrarForcaIndomavel(temForcaIndomavel ? forValorFinal : null);
    return () => registrarForcaIndomavel(null);
  }, [temForcaIndomavel, forValorFinal, registrarForcaIndomavel]);

  // Talento Confiável (Ladino nível 7): mesmo caminho, aplica sozinho nos testes de perícia com proficiência.
  const temTalentoConfiavel = temTalentoConfiavelLadino(nivelLadino);
  useEffect(() => {
    registrarTalentoConfiavel(temTalentoConfiavel);
    return () => registrarTalentoConfiavel(false);
  }, [temTalentoConfiavel, registrarTalentoConfiavel]);

  const surto = recursoContado(surtoMaximo, surtoGasto, setSurtoGasto);
  function usarSurto(): boolean {
    if (surtoUsadoTurno) return false;
    if (!surto.usar()) return false;
    setSurtoUsadoTurno(true);
    return true;
  }

  function confirmarLevelUp(resultado: {
    novoNivel: number;
    pvGanho: number;
    subclasseEscolhida: string | null;
    estiloDeLutaEscolhido: string | null;
    truquesEscolhidos: string[] | null;
    livroDeMagiasEscolhidas: string[] | null;
    magiasPreparadasEscolhidas: string[] | null;
    invocacoesMisticasEscolhidas: string[] | null;
    disciplinasPsionicasEscolhidas: string[] | null;
    invocacoesTruqueVinculadoEscolhido: Record<string, string> | null;
    periciasEspecialistaEscolhidas: string[] | null;
    periciasSubclasseBonusEscolhidas: string[] | null;
    magiasDescobertasMagicasEscolhidas: string[] | null;
    atributosAumentados: Atributo[] | null;
    talentoGeralEscolhido: string | null;
    dadivaEpicaEscolhida: string | null;
    /** +1 no atributo embutido na Dádiva Épica escolhida (bug
     * corrigido, ver `sdd/sdd-atributo-talento.md`) — separado de
     * `atributosAumentados` porque nível 19 pode ter os dois ASIs no
     * mesmo Level Up. */
    atributosAumentadosDadiva: Atributo[] | null;
    arcanaMisticaAlteracoes: Record<number, string> | null;
    maestriaDeMagiasEscolhida: Record<number, string> | null;
    assinaturaMagicaEscolhida: string[] | null;
    magiaIniciadaAlteracoes: { origem: string | null; especie: string | null } | null;
    escolhaMagiaTalentoGeral: Record<string, string[]> | null;
    escolhaAtributoTalentoGeral: Record<string, string> | null;
    maestriaArmaTalentoEscolhida: string | null;
    maestriaArmaEscolhida: string[] | null;
    periciaLivreTalentoEscolhida: string | null;
    periciaRestritaTalentoEscolhida: string | null;
    conhecimentoPrimordialPericiaEscolhida: string | null;
    academicoPericiaEscolhida: string | null;
  }) {
    // Constituição ANTES de qualquer mudança deste Level Up — precisa
    // vir antes do `aumentarAtributos`/`setSelecao` abaixo, senão perde
    // o valor de referência pro ajuste retroativo de PV logo adiante.
    const conAntes = valorFinalAtributo(selecao, 'CON') ?? 10;
    // Entrega 5e — classe que este Level Up afeta é a que foi
    // resolvida em `classeParaLevelUp` (via `EscolherClasseLevelUp` ou
    // a única opção possível), nunca mais "a classe ativa no pill".
    const classeAlvo = classeParaLevelUp ?? classesAtual[0]?.classe ?? '';
    // Combina os 2 ASIs possíveis no mesmo Level Up (talento normal +
    // Dádiva Épica, só coincidem no nível 19) — aplicados em sequência,
    // nunca um sobrescrevendo o outro.
    let atributosAtualizados = selecao.atributos;
    let algumAsiAplicado = false;
    if (resultado.atributosAumentados) {
      atributosAtualizados = aumentarAtributos(atributosAtualizados, resultado.atributosAumentados);
      algumAsiAplicado = true;
    }
    if (resultado.atributosAumentadosDadiva) {
      atributosAtualizados = aumentarAtributos(atributosAtualizados, resultado.atributosAumentadosDadiva);
      algumAsiAplicado = true;
    }
    const novosAtributos = algumAsiAplicado ? atributosAtualizados : null;
    if (novosAtributos) setSelecao((prev) => ({ ...prev, atributos: novosAtributos }));
    // Grava o nível/subclasse novos na classe ALVO dentro de
    // `classesAtual` — cria a entrada se for a primeira vez que essa
    // classe aparece (multiclasse nova, `nivelAtual` 0 → 1 escolhido
    // em `EscolherClasseLevelUp`). `conMod` não precisa de sync manual
    // mais: deriva de `selecao.atributos.CON` a cada render.
    setClassesAtual((prev) => {
      const idx = prev.findIndex((c) => c.classe === classeAlvo);
      if (idx === -1) {
        return [...prev, { classe: classeAlvo, nivel: resultado.novoNivel, subclasse: resultado.subclasseEscolhida ?? null }];
      }
      return prev.map((c, i) =>
        i === idx ? { ...c, nivel: resultado.novoNivel, subclasse: resultado.subclasseEscolhida ?? c.subclasse } : c,
      );
    });
    // Constituição DEPOIS deste Level Up — soma o Aumento no Valor de
    // Atributo (se escolhido) E o Campeão Primitivo (Bárbaro, ao
    // chegar no nível 20 NESTA classe — automático, sem escolha). Se
    // o mod. de Constituição mudou, o PV Máximo precisa do ajuste
    // retroativo (regra real: PV Máximo recalcula como se o mod. novo
    // já valesse desde sempre) — `resultado.pvGanho` já foi calculado
    // com o mod. ANTIGO (`LevelUpShell`/`geradorPersonagemTeste` sempre
    // resolvem o ganho de PV do nível antes de aplicar qualquer ASI
    // desse mesmo nível), então até o ganho DESTE nível entra no
    // ajuste — por isso o multiplicador é `nivelTotalAtual + 1` (nível
    // total incluindo o que acabou de ser ganho), não `nivelTotalAtual`.
    const chegouAoCampeaoPrimitivo = classeAlvo === 'Bárbaro' && resultado.novoNivel === 20;
    const conDepoisAsi = novosAtributos ? (valorFinalAtributo({ ...selecao, atributos: novosAtributos }, 'CON') ?? conAntes) : conAntes;
    const conDepois = aplicarCampeaoPrimitivo(conDepoisAsi, 'CON', chegouAoCampeaoPrimitivo);
    const aplicarAjustePv = (v: number) =>
      conDepois === conAntes
        ? v
        : ajustarPvMaximoPorMudancaDeCon(v, modificador(conAntes), modificador(conDepois), nivelTotalAtual + 1);
    setPvMax((v) => aplicarAjustePv(v + resultado.pvGanho));
    if (resultado.estiloDeLutaEscolhido) setEstiloDeLutaAtivo(resultado.estiloDeLutaEscolhido);
    setPvAtual((v) => aplicarAjustePv(v + resultado.pvGanho));
    if (resultado.truquesEscolhidos) setTruquesAtuais(marcarClasseDasEscolhas(resultado.truquesEscolhidos, truquesAtuais, classeAlvo));
    if (resultado.livroDeMagiasEscolhidas) setLivroDeMagiasAtuais(resultado.livroDeMagiasEscolhidas);
    if (resultado.magiasPreparadasEscolhidas)
      setMagiasPreparadasAtuais(marcarClasseDasEscolhas(resultado.magiasPreparadasEscolhidas, magiasPreparadasAtuais, classeAlvo));
    if (resultado.invocacoesMisticasEscolhidas) setInvocacoesMisticasAtuais(resultado.invocacoesMisticasEscolhidas);
    if (resultado.disciplinasPsionicasEscolhidas) setDisciplinasPsionicasAtuais(resultado.disciplinasPsionicasEscolhidas);
    if (resultado.invocacoesTruqueVinculadoEscolhido) setInvocacoesTruqueVinculado(resultado.invocacoesTruqueVinculadoEscolhido);
    if (resultado.periciasEspecialistaEscolhidas) setPericiasEspecialistaAtuais(resultado.periciasEspecialistaEscolhidas);
    if (resultado.periciasSubclasseBonusEscolhidas) setPericiasSubclasseBonusAtuais(resultado.periciasSubclasseBonusEscolhidas);
    if (resultado.magiasDescobertasMagicasEscolhidas) setMagiasDescobertasMagicasAtuais(resultado.magiasDescobertasMagicasEscolhidas);
    if (resultado.talentoGeralEscolhido) {
      setTalentosGeraisAtuais((prev) => [...prev, resultado.talentoGeralEscolhido!]);
      // Já foi escolhido de verdade — não faz mais sentido continuar
      // "planejado" na seção de Favoritos.
      setTalentosFavoritos((prev) => prev.filter((id) => id !== resultado.talentoGeralEscolhido));
    }
    if (resultado.dadivaEpicaEscolhida) {
      setTalentosGeraisAtuais((prev) => [...prev, resultado.dadivaEpicaEscolhida!]);
      setTalentosFavoritos((prev) => prev.filter((id) => id !== resultado.dadivaEpicaEscolhida));
    }
    if (resultado.arcanaMisticaAlteracoes) {
      setArcanaMisticaAtuais((prev) => ({ ...prev, ...resultado.arcanaMisticaAlteracoes }));
    }
    if (resultado.maestriaDeMagiasEscolhida) {
      setMaestriaDeMagiasAtuais(resultado.maestriaDeMagiasEscolhida);
    }
    if (resultado.assinaturaMagicaEscolhida) {
      setAssinaturaMagicaAtuais(resultado.assinaturaMagicaEscolhida);
    }
    if (resultado.magiaIniciadaAlteracoes) {
      const { origem, especie } = resultado.magiaIniciadaAlteracoes;
      setSelecao((prev) => ({
        ...prev,
        magiaMagiaIniciadaEscolhida: origem ?? prev.magiaMagiaIniciadaEscolhida,
        magiaMagiaIniciadaEspecieEscolhida: especie ?? prev.magiaMagiaIniciadaEspecieEscolhida,
      }));
    }
    if (resultado.escolhaMagiaTalentoGeral) {
      setEscolhaMagiaTalentoGeral((prev) => ({ ...prev, ...resultado.escolhaMagiaTalentoGeral }));
    }
    if (resultado.escolhaAtributoTalentoGeral) {
      setEscolhaAtributoTalentoGeral((prev) => ({ ...prev, ...resultado.escolhaAtributoTalentoGeral }));
    }
    if (resultado.maestriaArmaTalentoEscolhida) {
      setMaestriaArmaExtra(resultado.maestriaArmaTalentoEscolhida);
    }
    if (resultado.maestriaArmaEscolhida) {
      setMaestriaArma(resultado.maestriaArmaEscolhida);
    }
    if (resultado.periciaLivreTalentoEscolhida) {
      setPericiasTalentoGeralAtuais((prev) => [...prev, resultado.periciaLivreTalentoEscolhida!]);
    }
    if (resultado.periciaRestritaTalentoEscolhida) {
      // Decide proficiência vs. Especialização comparando com o que o
      // personagem já tinha ANTES desse level-up (fechamento captura o
      // estado atual, antes dos `set*` acima aplicarem) — ver
      // `core/periciaTalentoGeral.ts`.
      const jaEraProficiente = [
        ...periciasProficientes(selecao),
        ...periciasSubclasseBonusAtuais,
        ...periciasTalentoGeralAtuais,
        ...periciasMulticlasseAtuais,
        ...(academicoPericiaEscolhida ? [academicoPericiaEscolhida] : []),
      ].includes(resultado.periciaRestritaTalentoEscolhida);
      if (jaEraProficiente) {
        setPericiasEspecialistaAtuais((prev) => [...prev, resultado.periciaRestritaTalentoEscolhida!]);
      } else {
        setPericiasTalentoGeralAtuais((prev) => [...prev, resultado.periciaRestritaTalentoEscolhida!]);
      }
    }
    if (resultado.conhecimentoPrimordialPericiaEscolhida) {
      setConhecimentoPrimordialPericiaEscolhida(resultado.conhecimentoPrimordialPericiaEscolhida);
    }
    if (resultado.academicoPericiaEscolhida) {
      setAcademicoPericiaEscolhida(resultado.academicoPericiaEscolhida);
    }
    setLevelUpHpModo(null);
    setLevelUpHpRolado(null);
    setLevelUpAberto(false);
  }

  function levelUpRapido() {
    // Raio de teste — mesma resolução de classe do fluxo interativo
    // (Entrega 5e): só 1 opção possível, usa ela; com 2+, usa a
    // última escolhida em `EscolherClasseLevelUp` (se ainda fizer
    // sentido) ou a 1ª classe do personagem por padrão — nunca pede
    // pra escolher (é ferramenta de teste, não o fluxo real).
    const opcoes = opcoesLevelUp(classesAtual, atributosFinaisAtuais, catalogoClasses);
    const classeAlvoRapido = deveEscolherClasseNoLevelUp(opcoes)
      ? (classeParaLevelUp && opcoes.some((o) => o.classe === classeParaLevelUp) ? classeParaLevelUp : opcoes[0]?.classe)
      : opcoes[0]?.classe;
    const classeRapida = classeAlvoRapido ? catalogoClasses.find((c) => c.nome === classeAlvoRapido) ?? null : null;
    if (!classeRapida || !classeAlvoRapido) return;
    setClasseParaLevelUp(classeAlvoRapido);
    const personagemRapido = personagemNivelDaClasse(classeAlvoRapido);
    const resultado = sortearLevelUpRapido({
      classe: classeRapida,
      personagem: personagemRapido,
      truquesAtuais: nomesDeMagiasConhecidas(truquesAtuais.filter((m) => m.classe === classeAlvoRapido)),
      magiasPreparadasAtuais: nomesDeMagiasConhecidas(magiasPreparadasAtuais.filter((m) => m.classe === classeAlvoRapido)),
      livroDeMagiasAtuais,
      invocacoesMisticasAtuais,
      disciplinasPsionicasAtuais,
      invocacoesTruqueVinculadoAtuais: invocacoesTruqueVinculado,
      arcanaMisticaAtuais,
      periciasEspecialistaAtuais,
      periciasProficientesDoPersonagem: [
        ...periciasProficientes(selecao),
        ...periciasSubclasseBonusAtuais,
        ...periciasTalentoGeralAtuais,
        ...periciasMulticlasseAtuais,
        ...(academicoPericiaEscolhida ? [academicoPericiaEscolhida] : []),
      ],
      periciasSubclasseBonusAtuais,
      magiasDescobertasMagicasAtuais,
      atributosFinaisAtuais,
      talentosGeraisAtuais,
      conhecimentoPrimordialPericiaAtual: conhecimentoPrimordialPericiaEscolhida,
      academicoPericiaAtual: academicoPericiaEscolhida,
      maestriaDeMagiasAtuais,
      assinaturaMagicaAtuais,
    });
    confirmarLevelUp(resultado);
  }

  // XP e Level Up "pela seta" ficam separados do "⚡ Inst. Level Up"
  // (menu do avatar, ver AvatarMenu) — pedido do Osmar (2026-09): a
  // seta só aparece quando o XP acumulado já bate o marco do próximo
  // nível (dado real, `core/experiencia.ts`); o raio ignora XP de
  // propósito (ferramenta de teste). XP nunca é obrigatório de manter
  // em dia — quem não quer usar marco de XP, usa só o raio.
  const proximoMarco = proximoMarcoXp(nivelTotalAtual);
  const podeLevelUpPelaXp = podeLevelUpPorXp(nivelTotalAtual, xpAtual);

  function ajustarXp(delta: number) {
    setXpAtual((v) => Math.max(0, v + delta));
  }

  // [Ferramenta de teste] Pula pra qualquer nível já visitado (ver
  // PersonagemSalvo.snapshotsNivel) — pedido do Osmar (2026-09): "ir
  // até o nível 20 pra testar, voltar e arrumar". Recarrega a página
  // de propósito (em vez de tentar resetar cada `useState` na mão) —
  // o mount inicial já sabe ler cada campo persistido corretamente, é
  // mais simples e confiável reaproveitar isso do que duplicar a
  // lógica de inicialização. Voltar pra um nível anterior APAGA os
  // snapshots dos níveis ACIMA dele (pedido do Osmar) — ex: foi até o
  // 15, voltou pro 12, os snapshots de 13/14/15 somem (a próxima subida
  // a partir do 12 vai gerar snapshots novos pra esses níveis).
  function restaurarSnapshotNivel(nivel: number) {
    const snapshot = snapshotsNivel[nivel];
    if (!snapshot) return;
    const snapshotsSemFuturo = Object.fromEntries(
      Object.entries(snapshotsNivel).filter(([n]) => Number(n) <= nivel),
    );
    armazenamentoPersonagens.salvar({ ...snapshot, snapshotsNivel: snapshotsSemFuturo });
    window.location.reload();
  }

  if (escolhendoClasseLevelUp) {
    const opcoes = opcoesLevelUp(classesAtual, atributosFinaisAtuais, catalogoClasses);
    return (
      <EscolherClasseLevelUp
        opcoes={opcoes}
        classePadrao={classeParaLevelUp ?? classesAtual[0]?.classe ?? ''}
        idiomasAtuais={selecao.linguas}
        onFechar={() => setEscolhendoClasseLevelUp(false)}
        onConfirmar={(resultado: ResultadoEscolhaClasseLevelUp) => {
          setClasseParaLevelUp(resultado.classeEscolhida);
          if (resultado.periciasEscolhidas) setPericiasMulticlasseAtuais((prev) => [...prev, ...resultado.periciasEscolhidas!]);
          if (resultado.ferramentasEscolhidas) setFerramentasMulticlasseAtuais((prev) => [...prev, ...resultado.ferramentasEscolhidas!]);
          if (resultado.idiomasNovos.length > 0) {
            setSelecao((prev) => ({ ...prev, linguas: [...new Set([...prev.linguas, ...resultado.idiomasNovos])] }));
          }
          setEscolhendoClasseLevelUp(false);
          setLevelUpAberto(true);
        }}
      />
    );
  }

  if (levelUpAberto && classeParaLevelUpObj) {
    return (
      <LevelUpShell
        personagem={personagemParaLevelUp}
        classe={classeParaLevelUpObj}
        onFechar={() => setLevelUpAberto(false)}
        onConfirmar={confirmarLevelUp}
        hpModo={levelUpHpModo}
        onHpModoChange={setLevelUpHpModo}
        hpRolado={levelUpHpRolado}
        onHpRoladoChange={setLevelUpHpRolado}
        truquesAtuais={nomesDeMagiasConhecidas(truquesAtuais.filter((m) => m.classe === classeParaLevelUpObj.nome))}
        maestriaArmaAtual={maestriaArma}
        truquesDaClasse={magiasDaClasse(classeParaLevelUpObj.nome, 0)}
        magiasPreparadasAtuais={nomesDeMagiasConhecidas(magiasPreparadasAtuais.filter((m) => m.classe === classeParaLevelUpObj.nome))}
        livroDeMagiasAtuais={livroDeMagiasAtuais}
        magiasDaClasseDisponiveis={magiasDisponiveisParaPreparar(classeParaLevelUpObj, personagemParaLevelUp.nivel + 1)}
        invocacoesMisticasAtuais={invocacoesMisticasAtuais}
        disciplinasPsionicasAtuais={disciplinasPsionicasAtuais}
        invocacoesTruqueVinculadoAtuais={invocacoesTruqueVinculado}
        arcanaMisticaAtuais={arcanaMisticaAtuais}
        maestriaDeMagiasAtuais={maestriaDeMagiasAtuais}
        assinaturaMagicaAtuais={assinaturaMagicaAtuais}
        magiaIniciadaOrigemAtual={magiaIniciadaOrigemAtual}
        magiaIniciadaEspecieAtual={magiaIniciadaEspecieAtual}
        periciasEspecialistaAtuais={periciasEspecialistaAtuais}
        periciasProficientesDoPersonagem={[
          ...periciasProficientes(selecao),
          ...periciasSubclasseBonusAtuais,
          ...periciasTalentoGeralAtuais,
          ...periciasMulticlasseAtuais,
          ...(academicoPericiaEscolhida ? [academicoPericiaEscolhida] : []),
        ]}
        periciasSubclasseBonusAtuais={periciasSubclasseBonusAtuais}
        conhecimentoPrimordialPericiaAtual={conhecimentoPrimordialPericiaEscolhida}
        academicoPericiaAtual={academicoPericiaEscolhida}
        magiasDescobertasMagicasAtuais={magiasDescobertasMagicasAtuais}
        poolDescobertasMagicas={poolDescobertasMagicas(9)}
        atributosAtuais={selecao.atributos}
        atributosFinaisAtuais={atributosFinaisAtuais}
        talentosGeraisAtuais={talentosGeraisAtuais}
        escolhaMagiaTalentoGeralAtuais={escolhaMagiaTalentoGeral}
        talentosFavoritosAtuais={talentosFavoritos}
        onToggleFavoritoTalento={toggleFavoritoTalento}
      />
    );
  }

  if (completarAberto?.tipo === 'truques') {
    const entry = classesAtual.find((c) => c.classe === completarAberto.classeNome);
    const classeObj = catalogoClasses.find((c) => c.nome === completarAberto.classeNome);
    if (entry && classeObj) {
      const faltam = deficitTruques(classeObj, entry.nivel, truquesAtuais);
      return (
        <CompletarMagiasShell
          titulo={`Truques — ${classeObj.nome}`}
          atuais={nomesDeMagiasConhecidas(truquesAtuais.filter((m) => m.classe === classeObj.nome))}
          catalogo={magiasDaClasse(classeObj.nome, 0)}
          deficit={faltam}
          onFechar={() => setCompletarAberto(null)}
          onConfirmar={(novaLista) => {
            setTruquesAtuais(marcarClasseDasEscolhas(novaLista, truquesAtuais, classeObj.nome));
            setCompletarAberto(null);
          }}
        />
      );
    }
  }

  if (completarAberto?.tipo === 'magiasPreparadas') {
    const entry = classesAtual.find((c) => c.classe === completarAberto.classeNome);
    const classeObj = catalogoClasses.find((c) => c.nome === completarAberto.classeNome);
    if (entry && classeObj) {
      const faltam = deficitMagiasPreparadas(classeObj, entry.nivel, magiasPreparadasAtuais);
      const circuloMaximo = Math.max(0, ...espacosDeMagiaAtivos(classeObj, entry.nivel).map((e) => e.circulo));
      // Mago (e qualquer classe futura com Livro de Magias): só pode
      // preparar o que já está no grimório — restringe o catálogo antes
      // de mostrar. Sem Livro de Magias (Bardo/Bruxo), catálogo continua
      // a lista inteira da classe, igual sempre foi.
      const catalogoBase = magiasDisponiveisParaPreparar(classeObj, entry.nivel).filter((m) => m.circulo <= circuloMaximo);
      const catalogoMagiasPreparadas =
        livroDeMagiasAtuais.length > 0 ? catalogoBase.filter((m) => livroDeMagiasAtuais.includes(m.nome)) : catalogoBase;
      return (
        <CompletarMagiasShell
          titulo={`Magias Preparadas — ${classeObj.nome}`}
          atuais={nomesDeMagiasConhecidas(magiasPreparadasAtuais.filter((m) => m.classe === classeObj.nome))}
          catalogo={catalogoMagiasPreparadas}
          classeNome={classeObj.nome}
          deficit={faltam}
          onFechar={() => setCompletarAberto(null)}
          onConfirmar={(novaLista) => {
            setMagiasPreparadasAtuais(marcarClasseDasEscolhas(novaLista, magiasPreparadasAtuais, classeObj.nome));
            setCompletarAberto(null);
          }}
        />
      );
    }
  }

  if (livroDasSombrasAberto) {
    return (
      <LivroDasSombrasShell
        atuais={livroDasSombrasAtuais}
        truquesConhecidos={nomesDeMagiasConhecidas(truquesAtuais)}
        magiasPreparadasConhecidas={nomesDeMagiasConhecidas(magiasPreparadasAtuais)}
        onFechar={() => setLivroDasSombrasAberto(false)}
        onConfirmar={(novaLista) => {
          setLivroDasSombrasAtuais(novaLista);
          setLivroDasSombrasGasto(true);
          setLivroDasSombrasAberto(false);
        }}
      />
    );
  }

  if (memorizarMagiaAberto) {
    return (
      <MemorizarMagiaShell
        modo="unica"
        atuais={nomesDeMagiasConhecidas(magiasPreparadasAtuais.filter((m) => m.classe === 'Mago'))}
        catalogo={livroDeMagias}
        onFechar={() => setMemorizarMagiaAberto(false)}
        onConfirmar={(novaLista) => {
          // Memorizar Magia — só Mago (nível 5+), mesmo motivo de
          // `aoConfirmarRedefinicao` acima.
          setMagiasPreparadasAtuais(marcarClasseDasEscolhas(novaLista, magiasPreparadasAtuais, 'Mago'));
          setMemorizarMagiaGasta(true);
          setMemorizarMagiaAberto(false);
        }}
      />
    );
  }

  if (
    descansoEmAndamento?.fase === 'escolhendoMagias' &&
    descansoEmAndamento.filaPerguntas?.[0]?.tipo === 'trocarUma' &&
    classeComTrocaDeUmaMagia &&
    classeObjTrocaDeUmaMagia
  ) {
    const circuloMaximo = Math.max(
      0,
      ...espacosDeMagiaAtivos(classeObjTrocaDeUmaMagia, classeComTrocaDeUmaMagia.nivel).map((e) => e.circulo),
    );
    return (
      <MemorizarMagiaShell
        modo="unica"
        titulo="Trocar Magia Preparada"
        descricao={`Descanso Longo — substitua 1 das suas magias preparadas por outra de ${classeComTrocaDeUmaMagia.classe} de um círculo pro qual você tenha espaço. Desmarque uma e marque outra, ou cancele pra não trocar.`}
        atuais={nomesDeMagiasConhecidas(magiasPreparadasAtuais.filter((m) => m.classe === classeComTrocaDeUmaMagia.classe))}
        catalogo={magiasDisponiveisParaPreparar(classeObjTrocaDeUmaMagia, classeComTrocaDeUmaMagia.nivel).filter(
          (m) => m.circulo <= circuloMaximo,
        )}
        onFechar={() => aoResponderRedefinir(false)}
        onConfirmar={(novaLista) => aoConfirmarRedefinicao(novaLista, classeComTrocaDeUmaMagia.classe)}
      />
    );
  }

  if (descansoEmAndamento?.fase === 'escolhendoMagias') {
    return (
      <MemorizarMagiaShell
        modo="livre"
        atuais={nomesDeMagiasConhecidas(magiasPreparadasAtuais.filter((m) => m.classe === 'Mago'))}
        catalogo={livroDeMagias}
        onFechar={() => aoResponderRedefinir(false)}
        onConfirmar={aoConfirmarRedefinicao}
      />
    );
  }

  if (descansoEmAndamento?.fase === 'recuperandoEspacos') {
    // `classeComRecuperacaoArcana` nunca deveria estar ausente aqui (só
    // entra nesta fase quando `aoFadeInCompleto` já confirmou que
    // existe) — guarda mesmo assim pra nunca quebrar a tela se sumir.
    if (!classeComRecuperacaoArcana) return null;
    return (
      <RecuperacaoArcanaShell
        espacosGastosPorCirculo={espacosGastosPorClasseECirculo[classeComRecuperacaoArcana.classe] ?? {}}
        orcamento={orcamentoRecuperacaoArcana(classeComRecuperacaoArcana.nivel)}
        onFechar={() => aoResponderRecuperacaoArcana(false)}
        onConfirmar={aoConfirmarRecuperacaoArcana}
      />
    );
  }

  if (descansoEmAndamento?.fase === 'trocandoMaestria') {
    return (
      <MaestriaDeMagiasTrocaShell
        atuais={maestriaDeMagiasAtuais}
        livroDeMagias={livroDeMagias}
        onFechar={() => aoResponderMaestriaTroca(false)}
        onConfirmar={aoConfirmarMaestriaTroca}
      />
    );
  }

  if (ajustarPetAberto) {
    return (
      <AjustarPetShell
        onFechar={() => setAjustarPetAberto(false)}
        onConfirmar={(nome, criaturaId, ajustes) => {
          adicionarPet(nome, criaturaId, undefined, ajustes);
          setAjustarPetAberto(false);
        }}
      />
    );
  }

  return (
    <div className={styles.screen}>
      {curaEfeitoAtivo && (
        <div
          className={styles.curaVinheta}
          aria-hidden="true"
          style={{ ['--duracao-cura' as string]: `${DURACAO_CURA_MS}ms` }}
        >
          {PARTICULAS_CURA.map((p, i) => (
            <span
              key={i}
              className={styles.curaParticula}
              style={{
                left: p.left,
                animationDelay: p.delay,
                animationDuration: p.duration,
                ['--cp-dy' as string]: p.dy,
              }}
            >
              +
            </span>
          ))}
        </div>
      )}
      {descansoEmAndamento && (
        <DescansoOverlay
          tipo={descansoEmAndamento.tipo}
          fase={descansoEmAndamento.fase}
          onFadeInCompleto={aoFadeInCompleto}
          onResponderRedefinir={aoResponderRedefinir}
          onResponderRecuperacaoArcana={aoResponderRecuperacaoArcana}
          onResponderMaestriaTroca={aoResponderMaestriaTroca}
          onFimAnimacao={aoFimDaTransicaoDescanso}
        />
      )}
      {/* Só monta depois que o RollOverlay (rolagem de acerto/dano da
          própria magia) fechar — como o fundo dele é semitransparente
          (rgba(0,0,0,0.6)), esse modal "espiava" por trás enquanto os
          2 ficavam abertos ao mesmo tempo (achado pelo Osmar testando
          no celular). A ordem continua certa (Colheita Macabra é o
          próximo passo), só não pode ficar visível antes da vez dele. */}
      {colheitaMacabraPendente && rollEmAndamento === null && (
        <ColheitaMacabraModal
          cura={colheitaMacabraPendente.cura}
          petsElegiveis={petsMortoVivo(pets)}
          onCurar={(petId) => {
            alterarPvPet(petId, colheitaMacabraPendente.cura);
            setColheitaMacabraPendente(null);
          }}
          onFechar={() => setColheitaMacabraPendente(null)}
        />
      )}
      {/* Mesmo motivo do Colheita Macabra acima (E4c, Disciplinas Psiônicas pós-conjuração). */}
      {disciplinaPosConjuracaoPendente && rollEmAndamento === null && (
        <DisciplinaPosConjuracaoModal
          nome={disciplinaPosConjuracaoPendente.nome}
          descricao={disciplinaPosConjuracaoPendente.descricao}
          quantidadeDados={disciplinaPosConjuracaoPendente.quantidadeDados}
          dadosMaximo={dadosEnergiaMaximo}
          dadosRestantes={dadosEnergiaRestantes}
          dadosLados={dadosEnergiaLados}
          onUsar={usarDisciplinaPosConjuracao}
          onDispensar={dispensarDisciplinaPosConjuracao}
        />
      )}
      {disciplinaPosConjuracaoResultado && rollEmAndamento === null && (
        <AvisoModal
          titulo={disciplinaPosConjuracaoResultado.titulo}
          texto={disciplinaPosConjuracaoResultado.texto}
          onFechar={() => setDisciplinaPosConjuracaoResultado(null)}
        />
      )}
      {/* Mesmo motivo do Colheita Macabra acima (não "espiar" atrás do
          RollOverlay da própria rolagem de dano que zerou o PV, NEM da
          própria rolagem da Salvaguarda de Constituição que este modal
          dispara — ver `rolarFuriaImplacavel`). */}
      {furiaImplacavelPendente && rollEmAndamento === null && (
        <FuriaImplacavelModal
          fase={furiaImplacavelResultado === null ? 'oferta' : 'resultado'}
          cd={cdFuriaImplacavel(furiaImplacavelUsos)}
          mod={salvaguardaCon?.mod ?? 0}
          explicacaoMod={salvaguardaCon?.explicacao ?? { linhas: [], total: { label: '', valor: '' } }}
          passou={furiaImplacavelResultado ?? false}
          pvCura={pvFuriaImplacavel(nivelFuriaImplacavel)}
          onRolar={rolarFuriaImplacavel}
          onDispensar={fecharFuriaImplacavel}
          onCurar={curarFuriaImplacavel}
          onFechar={fecharFuriaImplacavel}
        />
      )}
      {xpPopupAberto && (
        <XpShell
          xpAtual={xpAtual}
          proximoMarco={proximoMarco}
          onAjustar={ajustarXp}
          onFechar={() => setXpPopupAberto(false)}
        />
      )}
      <div className={styles.header}>
        <span className="back" onClick={() => navigate('/lista')}>
          ←
        </span>
        <div>
          <div className={styles.name}>{selecao.nome || '(sem nome)'}</div>
          <div className={styles.meta}>
            {/* Quebrado em linhas próprias (pedido do Osmar, 2026-09):
                com 2+ classes o texto corrido ficava difícil de ler,
                virando um parágrafo só sem hierarquia nenhuma. */}
            <div>{selecao.especie ?? '—'}</div>
            <div>
              {classesAtual.length >= 3 ? (
                <>
                  Multiclasse (Nível {nivelTotalAtual})
                  <InfoTexto
                    titulo="Classes"
                    paragrafos={classesAtual.map((c) => `${c.classe} ${c.nivel}${c.subclasse ? ` (${c.subclasse})` : ''}`)}
                  />
                </>
              ) : classesAtual.length > 1 ? (
                classesAtual.map((c) => `${c.classe} ${c.nivel}${c.subclasse ? ` (${c.subclasse})` : ''}`).join(' / ')
              ) : (
                `${selecao.classe ?? '—'}${personagem.subclasse ? ` (${personagem.subclasse})` : ''}`
              )}
            </div>
            <div>
              Nível {nivelTotalAtual} · CA {ca ?? '—'}
            </div>
          </div>
        </div>
        <BotaoTema claro={temaApp === 'claro'} onAlternar={alternarTemaApp} />
        <AvatarMenu
          itensDetalhados={itensDetalhados}
          onToggleItensDetalhados={() => setItensDetalhados(!itensDetalhados)}
          houseRules={houseRules}
          onAlternarHouseRule={alternarHouseRule}
          preferenciasPillsMagia={preferenciasPillsMagia}
          onAlternarPillMagia={alternarPillMagia}
          // Nível de personagem máximo é 20 (soma de todas as classes) — a
          // ferramenta de teste não sobe além disso (nível 21 deixava a
          // tabela de espaços de multiclasse sem linha e o personagem sem espaços).
          onLevelUpRapido={classe && nivelTotalAtual < 20 ? levelUpRapido : undefined}
          niveisComSnapshot={Object.keys(snapshotsNivel)
            .map(Number)
            .sort((a, b) => a - b)}
          nivelAtualSnapshot={nivelTotalAtual}
          onRestaurarNivel={restaurarSnapshotNivel}
          temaClaro={temaApp === 'claro'}
          onAlternarTema={alternarTemaApp}
        />
      </div>

      <div className={styles.tabContent}>
        {tab === 'atributos' && (
          <AtributosTab
            nivel={nivelTotalAtual}
            pvMax={personagem.pvMax}
            pvAtual={pvAtual}
            ca={ca}
            iniciativa={iniciativa}
            percepcaoPassiva={percepcaoPassiva}
            bonusProficiencia={bonusProficienciaAtual}
            explicacaoPv={explicacaoPv}
            explicacaoCa={explicacaoCa}
            deslocamento={deslocamentoTexto}
            explicacaoDeslocamento={deslocamento.explicacao}
            explicacaoIniciativa={explicacaoIniciativa}
            explicacaoPercepcaoPassiva={explicacaoPercepcaoPassiva}
            atributos={atributos}
            pericias={pericias}
            salvaguardas={salvaguardas}
            temSentidoDePerigo={temSentidoDePerigo}
            defesaPsionicaAtiva={defesaPsionicaAtiva}
            temEvasao={temEvasao({
              monge: mongeEntry?.nivel ?? 0,
              ladino: nivelLadino,
            })}
            temElusivo={temElusivoLadino(nivelLadino)}
            desvantagemForcaDestreza={desvantagemForcaDestreza}
            desvantagemFurtividadeArmadura={desvantagemFurtividadeArmadura}
            proficienciasFerramenta={proficienciasFerramenta}
            reservaDadosDeVida={reservaDadosDeVida}
            onAbrirLevelUp={() => {
              const opcoes = opcoesLevelUp(classesAtual, atributosFinaisAtuais, catalogoClasses);
              if (deveEscolherClasseNoLevelUp(opcoes)) {
                setEscolhendoClasseLevelUp(true);
              } else {
                setClasseParaLevelUp(opcoes[0].classe);
                setLevelUpAberto(true);
              }
            }}
            xpAtual={xpAtual}
            proximoMarcoXp={proximoMarco}
            podeLevelUpPelaXp={podeLevelUpPelaXp}
            onAbrirXpPopup={() => setXpPopupAberto(true)}
            maestriaArma={maestriaArma}
            armasParaMaestria={classe ? listarArmasParaMaestria(classe) : []}
            onTrocarArmaMaestria={trocarArmaMaestria}
            maestriaArmaTrocaDisponivel={maestriaArmaTrocasFeitas < limiteTrocasMaestria}
            maestriaArmaTrocasPorDescanso={limiteTrocasMaestria}
            maestriaArmaExtra={maestriaArmaExtra}
            armasElegiveisMaestriaExtra={classe ? armasElegiveisParaMaestriaExtra(classe, talentosEfetivos) : []}
            onTrocarMaestriaArmaExtra={trocarMaestriaArmaExtra}
            maestriaArmaTalentoTrocaDisponivel={maestriaArmaTalentoTrocaDisponivel}
            onRolarIniciativa={aoRolarIniciativa}
            sentidos={sentidos}
            resistenciaInferaDisponivel={resistenciaInferaDisponivel}
            resistenciaInferaAtual={resistenciaInferaAtual}
            resistenciaInferaGasto={resistenciaInferaGasto}
            onTrocarResistenciaInfera={(tipo) => {
              setResistenciaInferaAtual(tipo);
              setResistenciaInferaGasto(true);
            }}
            temVigorImplacavel={temVigorImplacavel}
            vigorImplacavelGasto={vigorImplacavelGasto}
            inspiracaoHeroicaAtiva={inspiracaoHeroicaAtiva}
            onAlternarInspiracaoHeroica={alternarInspiracaoHeroica}
            testeBonificadoTalentoSelvagem={testeBonificadoSelvagemAtual}
            usosTesteBonificadoTalentoSelvagemRestantes={usosTesteBonificadoTalentoSelvagemRestantes}
            onUsarTesteBonificadoTalentoSelvagem={testeBonificadoTalentoSelvagemRecurso.usar}
          />
        )}
        {tab === 'perfil' && (
          <PerfilTab
            selecao={selecao}
            classesAtual={classesAtual}
            catalogoClasses={catalogoClasses}
            talentosGeraisAtuais={talentosGeraisAtuais}
            invocacoesMisticasAtuais={invocacoesMisticasAtuais}
            disciplinasPsionicasAtuais={disciplinasPsionicasAtuais}
            invocacoesTruqueVinculado={invocacoesTruqueVinculado}
            onAdicionarIdiomas={(novos) => setSelecao((prev) => ({ ...prev, linguas: [...prev.linguas, ...novos] }))}
            onRemoverIdioma={(idioma) =>
              setSelecao((prev) => ({ ...prev, linguas: prev.linguas.filter((l) => l !== idioma) }))
            }
          />
        )}
        {tab === 'mochila' && (
          <MochilaTab
            itens={itensMochila}
            itensDetalhados={itensDetalhados}
            pesoAtivo={pesoAtivo}
            moedas={moedas}
            onMudarMoedas={setMoedas}
            pesoMoedasAtivo={houseRules.pesoMoedas}
            capacidadeMaxima={capacidadeMaxima}
            explicacaoCapacidadeMaxima={explicacaoCapacidadeMaxima}
            onAlterarQuantidade={alterarQuantidadeItem}
            onRemoverItem={removerItemMochila}
            onAdicionarItem={adicionarItemMochila}
            onEquipar={equiparItem}
            onDesequipar={desequiparItem}
            onAlternarDuasMaos={alternarDuasMaos}
            onAlternarSintonizacao={alternarSintonizacaoItem}
          />
        )}
        {tab === 'magias' && (
          <MagiasTab
            classe={classe}
            nivel={personagem.nivel}
            nivelPersonagem={nivelTotalAtual}
            onAdicionarPet={adicionarPet}
            espacosGastosPorCirculo={espacosGastosParaConjurar}
            classeAtivaNome={chaveDoPoolDeMagia}
            ponte={ponte}
            onCuraDeMagiaAplicada={onCuraDeMagiaAplicada}
            onAlterarPv={alterarPv}
            espacosParaConjurar={espacosParaConjurar}
            onGastarSlotCirculo={gastarSlotCirculo}
            modAcertoConjuracao={modAcertoConjuracao}
            resumosPorClasse={resumosPorClasseComTalentos}
            explicacaoAcertoConjuracao={explicacaoAcertoConjuracao}
            explicacaoCdConjuracao={explicacaoCdConjuracao}
            truqueVinculadoAgonizante={invocacoesTruqueVinculado['explosao-agonizante']}
            modCarisma={carMod}
            truquePotenteAtivo={truquePotenteAtivo}
            evocacaoPotencializadaAtiva={evocacaoPotencializadaAtiva}
            sobrecargaAtiva={sobrecargaAtiva}
            sobrecargaUsosDesdeDescanso={sobrecargaUsosDesdeDescanso}
            onUsarSobrecarga={usarSobrecarga}
            esmagamentoAprimorado={esmagamentoAprimorado}
            telecineseIntensificada={telecineseIntensificada}
            modIntAtual={modIntAtual}
            desvantagemForcaDestreza={desvantagemForcaDestreza}
            conjura={conjura}
            truquesAtuais={truquesAtuais}
            magiasPreparadasAtuais={magiasPreparadasAtuais}
            livroDeMagiasAtuais={livroDeMagiasAtuais}
            moedas={moedas}
            onMudarMoedas={setMoedas}
            onAdicionarMagiaAoLivro={(nome) =>
              setLivroDeMagiasAtuais((atual) => (atual.includes(nome) ? atual : [...atual, nome]))
            }
            magiasDescobertasMagicasAtuais={magiasDescobertasMagicasAtuais}
            livroDasSombrasAtuais={livroDasSombrasAtuais}
            temPactoDoTomo={invocacoesMisticasAtuais.includes('pacto-do-tomo')}
            livroDasSombrasGasto={livroDasSombrasGasto}
            onReconjurarLivro={() => !livroDasSombrasGasto && setLivroDasSombrasAberto(true)}
            memorizarMagiaDisponivel={memorizarMagiaDisponivel}
            memorizarMagiaGasta={memorizarMagiaGasta}
            onMemorizarMagia={() => !memorizarMagiaGasta && setMemorizarMagiaAberto(true)}
            adeptoDeRitualDisponivel={adeptoDeRitualDisponivel}
            magiasRituaisDoLivro={magiasRituaisDoLivro}
            maestriaDeMagiasDisponivel={maestriaDeMagiasDisponivel}
            magiasMaestriaDoLivro={magiasMaestriaDoLivro}
            maestriaDeMagiasAtuais={maestriaDeMagiasAtuais}
            assinaturaMagicaDisponivel={assinaturaMagicaDisponivel}
            magiasAssinaturaDoLivro={magiasAssinaturaDoLivro}
            assinaturaMagicaAtuais={assinaturaMagicaAtuais}
            assinaturaMagicaGastas={assinaturaMagicaGastas}
            magiasFixasClasseAtuais={magiasFixasClasseAtuais}
            magiasFixasClasseGastas={magiasFixasClasseGastas}
            magiasFixasClassePreparadas={magiasFixasClassePreparadas}
            magiasFixasClasseNomeConcedente={magiasFixasClasseNomeConcedente}
            usosCanalizarMaximo={usosCanalizarMaximo}
            usosCanalizarRestantes={usosCanalizarRestantes}
            onUsarUsoCanalizar={usarUsoCanalizarDivindade}
            temRepudiarInimigos={temRepudiarInimigos}
            temSussurradorMentalAtivo={temSussurradorMentalAtivo}
            sussurradorMentalGasto={sussurradorMentalGasto}
            onUsarSussurradorMental={usarSussurradorMental}
            onUsarMagiaGratisDeClasse={usarMagiaGratis}
            astuciaMagicaDisponivel={astuciaMagicaDisponivel}
            astuciaMagicaGasta={astuciaMagicaGasta}
            astuciaMagicaRecupera={astuciaMagicaRecupera}
            onUsarAstuciaMagica={usarAstuciaMagica}
            contatarPatronoDisponivel={contatarPatronoDisponivel}
            contatoExtraplanar={contatoExtraplanar}
            contatarPatronoGasto={contatarPatronoGasto}
            onUsarContatarPatrono={usarContatarPatrono}
            arcanaMisticaEscolhidas={arcanaMisticaEscolhidas}
            arcanaMisticaGastos={arcanaMisticaGastos}
            onUsarArcanaMistica={usarArcanaMistica}
            magiasGratisConcedidas={magiasGratisConcedidas}
            magiasGratisGastas={magiasGratisGastas}
            onUsarMagiaGratis={usarMagiaGratisDeInvocacao}
            magiasGratisTalentoGeral={magiasGratisTalentoGeral}
            onUsarMagiaGratisTalentoGeral={usarMagiaGratisDeTalentoGeral}
            ritualRapidoDisponivel={ritualRapidoDisponivel}
            ritualRapidoGasto={ritualRapidoGasto}
            onUsarRitualRapido={usarRitualRapido}
            magiasPactoDoInferoAtuais={magiasPactoDoInferoAtuais}
            magiasJuramentoDaDevocaoAtuais={magiasJuramentoDaDevocaoAtuais}
            magiasPsicineticoAtuais={magiasPsicineticoAtuais}
            telecinesePoderosoDisponivel={temTelecinesePoderoso}
            magiasEspecieAtuais={magiasEspecieAtuais}
            magiasSubclasseAtuais={magiasSubclasseAtuais}
            magiasTalentoOrigemAtuais={magiasTalentoOrigemAtuais}
            magiasTalentoGeralAtuais={magiasTalentoGeralAtuais}
            temPactoDaLamina={invocacoesMisticasAtuais.includes('pacto-da-lamina')}
            armaDePactoAtual={armaDePactoAtual(itensMochila)}
            onVincularArmaDePacto={vincularArmaDePactoHandler}
            onDesvincularArmaDePacto={desvincularArmaDePactoHandler}
            deficitsTruques={deficitsTruques}
            deficitsMagiasPreparadas={deficitsMagiasPreparadas}
            onCompletarTruques={(classeNome) => setCompletarAberto({ tipo: 'truques', classeNome })}
            onCompletarMagiasPreparadas={(classeNome) => setCompletarAberto({ tipo: 'magiasPreparadas', classeNome })}
            colheitaMacabraDisponivel={colheitaMacabraDisponivel}
            onColheitaMacabraDisponivel={(cura) => setColheitaMacabraPendente({ cura })}
            disciplinasPsionicasConhecidas={disciplinasPsionicasAtuais}
            onDisciplinaPosConjuracaoDisponivel={setDisciplinaPosConjuracaoPendente}
            menteAgucadaAtiva={menteAgucadaAtiva}
            transeDestrutivoAtiva={transeDestrutivoAtivo}
            temBiocineseAtiva={temBiocineseAtivo}
            menteAgucadaAnotado={menteAgucadaAnotado}
            menteAgucadaUsadaNoTurno={menteAgucadaUsadaNoTurno}
            tipoDanoTrocaTalentoSelvagem={tipoDanoTrocaSelvagemAtual}
            trocaTipoDeDanoTalentoSelvagemUsadaTurno={trocaTipoDeDanoTalentoSelvagemUsadaTurno}
            preferenciasPillsMagia={preferenciasPillsMagia}
          />
        )}
        {tab === 'combat' && (
          <CombatTab
            desvantagemForcaDestreza={desvantagemForcaDestreza}
            pericias={pericias}
            desvantagemFurtividadeArmadura={desvantagemFurtividadeArmadura}
            temInstintosPrimitivos={temInstintosPrimitivos}
            acoesGenericasBonus={acoesGenericasBonus}
            pvAtual={pvAtual}
            pvMax={personagem.pvMax}
            pvTemporario={pvTemporario}
            recursosDeClasse={recursosDeClasse}
            onAdicionarPet={adicionarPet}
            bencaoDoTenebroso={{ disponivel: bencaoDoTenebrosoDisponivel, onAplicar: aplicarBencaoDoTenebroso }}
            lancarNoInferno={{
              disponivel: lancarNoInfernoDisponivel,
              gasto: lancarNoInfernoGasto,
              onUsar: usarLancarNoInferno,
              onRecuperarComEspacoDePacto: recuperarLancarNoInfernoComEspacoDePacto,
            }}
            onAlterarPv={alterarPv}
            onCuraDeMagiaAplicada={onCuraDeMagiaAplicada}
            turnState={turnState}
            onMarcarUsado={marcarUsado}
            onFimDoTurno={fimDoTurno}
            espacos={espacosParaConjurar}
            espacosGastosPorCirculo={espacosGastosParaConjurar}
            onGastarSlotCirculo={gastarSlotCirculo}
            classeAtivaNome={chaveDoPoolDeMagia}
            ponte={ponte}
            estiloDeLuta={estiloDeLuta}
            nivel={nivelTotalAtual}
            nivelRecuperarFolego={nivelRecuperarFolego}
            nivelIndomavel={nivelIndomavel}
            folego={{ maximo: usosFolegoMaximo, restantes: usosFolegoRestantes, onUsar: usarUsoFolego }}
            canalizarDivindade={{ maximo: usosCanalizarMaximo, restantes: usosCanalizarRestantes, onUsar: usarUsoCanalizarDivindade }}
            maosConsagradas={{
              maximo: maximoMaosConsagradas,
              restantes: restantesMaosConsagradas,
              condicoesDisponiveis: condicoesMaosConsagradas,
              onConfirmar: confirmarMaosConsagradas,
            }}
            conhecimentoDePedras={{
              maximo: usosConhecimentoDePedrasMaximo,
              restantes: usosConhecimentoDePedrasRestantes,
              onUsar: usarConhecimentoDePedras,
            }}
            conexaoTelepatica={conexaoTelepatica}
            tecnicasTelecineticasDisponivel={temTecnicasTelecineticas}
            picoDeAdrenalina={{
              maximo: usosPicoDeAdrenalinaMaximo,
              restantes: usosPicoDeAdrenalinaRestantes,
              onUsar: usarPicoDeAdrenalina,
            }}
            ataqueDeSopro={{
              disponivel: ataqueDeSoproDisponivel,
              maximo: usosAtaqueDeSoproMaximo,
              restantes: usosAtaqueDeSoproRestantes,
              cd: cdAtaqueDeSopro,
              explicacaoCd: explicacaoCdAtaqueDeSopro,
              numDados: numDadosAtaqueDeSopro,
              tipoDano: tipoDanoAtaqueDeSopro,
              onUsar: usarAtaqueDeSopro,
            }}
            vooDraconico={{ disponivel: vooDraconicoDisponivel, gasto: vooDraconicoGasto, onUsar: usarVooDraconico }}
            ancestralidadeGigante={{
              escolhida: ancestralidadeGiganteEscolhida,
              maximo: usosAncestralidadeGiganteMaximo,
              restantes: usosAncestralidadeGiganteRestantes,
              onUsar: usarAncestralidadeGigante,
            }}
            modConstituicaoAtual={modConstituicaoAtual}
            formaGrande={{
              disponivel: formaGrandeDisponivel,
              gasto: formaGrandeGasto,
              ativa: formaGrandeAtiva,
              onUsar: usarFormaGrande,
            }}
            furia={{
              disponivel: furiaDisponivel,
              maximo: furiaMaximo,
              restantes: furiaRestantes,
              ativa: furiaAtiva,
              bonusDano: furiaBonusDano,
              onUsar: usarFuria,
              persistenteDisponivel: furiaPersistenteDisponivel,
              onRecuperarPersistente: recuperarFuriaPersistente,
              vitalidadeDaArvoreDisponivel,
              forcaRevigoranteUsadaTurno,
              onMarcarForcaRevigoranteUsada: () => setForcaRevigoranteUsadaTurno(true),
            }}
            ataqueImprudente={{
              disponivel: temAtaqueImprudente,
              ativo: ataqueImprudenteAtivo,
              onAtivar: () => setAtaqueImprudenteAtivo(true),
            }}
            trocaTipoDeDanoTalentoSelvagem={{
              tipo: tipoDanoTrocaSelvagemAtual,
              usadoTurno: trocaTipoDeDanoTalentoSelvagemUsadaTurno,
              onUsar: () => setTrocaTipoDeDanoTalentoSelvagemUsadaTurno(true),
            }}
            vantagemTalentoSelvagem={{
              acao: acaoVantagemSelvagemAtual,
              maximo: usosVantagemTalentoSelvagemMaximo,
              restantes: usosVantagemTalentoSelvagemRestantes,
              onUsar: vantagemTalentoSelvagem.usar,
            }}
            testeBonificadoTalentoSelvagem={{
              atual: testeBonificadoSelvagemAtual,
              maximo: usosTesteBonificadoTalentoSelvagemMaximo,
              restantes: usosTesteBonificadoTalentoSelvagemRestantes,
              onUsar: testeBonificadoTalentoSelvagemRecurso.usar,
            }}
            temBiocineseAtiva={temBiocineseAtivo}
            golpeBrutal={{
              disponivel: temGolpeBrutal,
              dados: golpeBrutalDados,
              efeitosNivel13: golpeBrutalEfeitosNivel13,
              escolhas: golpeBrutalEscolhas,
              usadoTurno: golpeBrutalUsadoTurno,
              onUsar: () => setGolpeBrutalUsadoTurno(true),
            }}
            cortar={{
              disponivel: podeOferecerCortar,
              ataque: cortarAtaque,
              onConfirmarReduziuAZero: confirmarCortarPorReduzirAZero,
              onUsar: usarCortar,
            }}
            golpeDeEscudo={{
              disponivel: podeOferecerGolpeDeEscudo,
              cd: explicacaoCdGolpeDeEscudo ? Number(explicacaoCdGolpeDeEscudo.total.valor) : null,
              explicacaoCd: explicacaoCdGolpeDeEscudo,
              usadoTurno: golpeDeEscudoUsadoTurno,
              onUsar: () => setGolpeDeEscudoUsadoTurno(true),
            }}
            ramosDaArvore={{
              disponivel: podeOferecerRamosDaArvore,
              cd: explicacaoCdRamosDaArvore ? Number(explicacaoCdRamosDaArvore.total.valor) : null,
              explicacaoCd: explicacaoCdRamosDaArvore,
            }}
            raizesDevastadoras={{
              disponivel: podeOferecerRaizesDevastadoras,
              cd: explicacaoCdRaizesDevastadoras ? Number(explicacaoCdRaizesDevastadoras.total.valor) : null,
              explicacaoCd: explicacaoCdRaizesDevastadoras,
            }}
            percorrerArvore={{
              disponivel: podeOferecerPercorrerArvore,
              estendidaDisponivel: percorrerArvoreEstendida.disponivel,
              onUsarEstendida: usarPercorrerArvoreEstendida,
            }}
            golpeCondicional={{
              esmagadorDisponivel: podeOferecerEsmagador,
              talhadorDisponivel: podeOferecerTalhador,
              onAtivarEsmagador: () => setEsmagadorUsadoTurno(true),
              onAtivarTalhador: () => setTalhadorUsadoTurno(true),
            }}
            maosCurativas={{
              disponivel: maosCurativasDisponivel,
              gasto: maosCurativasGasto,
              dados: dadosMaosCurativas,
              onUsar: usarMaosCurativas,
            }}
            sussurradorMental={{
              disponivel: temSussurradorMentalAtivo,
              gasto: sussurradorMentalGasto,
              onUsar: usarSussurradorMental,
            }}
            temRepudiarInimigos={temRepudiarInimigos}
            temGolpesRadiantes={temGolpesRadiantes}
            ladino={{
              nivel: nivelLadino,
              ataqueFurtivoUsadoTurno,
              onUsarAtaqueFurtivo: () => setAtaqueFurtivoUsadoTurno(true),
              miraFirme: miraFirmeTurno,
              onMudarMiraFirme: setMiraFirmeTurno,
              explicacaoCdGolpeAstuto: explicarCdGolpeAstuto(desMod, bonusProficienciaAtual),
              temKitDeVeneno: itensMochila.some((it) => it.nome === NOME_KIT_DE_VENENO && it.quantidade > 0),
              deslocamentoM: deslocamento.totalM,
            }}
            apiceElemental={{
              disponivel: temApiceElemental(mongeEntry?.nivel ?? 0, mongeEntry?.subclasse),
              golpesUsadoTurno: apiceGolpesUsadoTurno,
              onUsarGolpes: () => setApiceGolpesUsadoTurno(true),
              passoDestrutivoAtivoTurno,
              onLigarPassoDestrutivo: () => setPassoDestrutivoAtivoTurno(true),
              resistencia: resistenciaApiceElemental,
              onEscolherResistencia: (tipo: string) => setResistenciaApiceElemental(resistenciaApiceValida(tipo)),
            }}
            sintoniaElemental={{
              disponivel: temSintoniaElemental(mongeEntry?.nivel ?? 0, mongeEntry?.subclasse),
              ativa: sintoniaElementalAtiva,
              onAlternar: usarSintoniaElemental,
            }}
            defesaSuperior={{
              disponivel: temDefesaSuperior(mongeEntry?.nivel ?? 0),
              ativa: defesaSuperiorAtiva,
              onAlternar: usarDefesaSuperior,
            }}
            defesaPsionica={{
              disponivel: temDefesaPsionica(disciplinasPsionicasAtuais),
              ativa: defesaPsionicaAtiva,
              dadosRestantes: dadosEnergiaRestantes,
              onAtivar: usarDefesaPsionica,
            }}
            menteAgucada={{
              disponivel: temMenteAgucada(disciplinasPsionicasAtuais),
              ativa: menteAgucadaAtiva,
              anotado: menteAgucadaAnotado,
              usadaNoTurno: menteAgucadaUsadaNoTurno,
              dadosRestantes: dadosEnergiaRestantes,
              onAtivar: ativarMenteAgucada,
              onEncerrar: encerrarMenteAgucada,
              onTrocado: () => setMenteAgucadaUsadaNoTurno(true),
            }}
            transeDestrutivo={{
              disponivel: temTranseDestrutivo,
              ativa: transeDestrutivoAtivo,
              dadosRestantes: dadosEnergiaRestantes,
              onAtivar: usarTranseDestrutivo,
              onEncerrar: encerrarTranseDestrutivo,
            }}
            retaliacaoPsiquica={retaliacaoPsiquica}
            campoDeRebatimento={campoDeRebatimento}
            onGanharPvTempCampoDeRebatimento={ganharPvTempCampoDeRebatimento}
            esmagamentoAprimorado={esmagamentoAprimorado}
            telecineseIntensificada={telecineseIntensificada}
            restauracaoPsionica={restauracaoPsionica}
            armaSagrada={{
              disponivel: armaSagradaDisponivel,
              elegivel: armaSagradaArmaElegivel,
              ativa: armaSagradaAtiva,
              bonus: bonusArmaSagradaAtual,
              nomeArma: ataque?.nome ?? '',
              onUsar: usarArmaSagrada,
            }}
            resplendorSagrado={{
              disponivel: resplendorSagradoDisponivel,
              ativa: resplendorSagradoAtiva,
              gasto: resplendorSagradoGasto,
              dano: danoResplendorSagradoAtual,
              onUsar: usarResplendorSagrado,
              onRecuperarComEspaco: recuperarResplendorSagradoComEspaco,
            }}
            revelacaoCelestial={{
              disponivel: revelacaoCelestialDisponivel,
              gasto: revelacaoCelestialGasto,
              formaAtiva: revelacaoCelestialFormaAtiva,
              opcoes: opcoesRevelacaoCelestial,
              danoBonus: danoBonusRevelacaoCelestial,
              cdManto: cdMantoNecrotico,
              onUsar: usarRevelacaoCelestial,
            }}
            falarComAnimaisGnomo={{
              disponivel: falarComAnimaisGnomoDisponivel,
              maximo: usosFalarComAnimaisGnomoMaximo,
              restantes: usosFalarComAnimaisGnomoRestantes,
              onUsar: usarFalarComAnimaisGnomo,
            }}
            conjura={conjura}
            truquesAcao={truquesAcao}
            truquesBonus={truquesBonus}
            magiasPreparadasAcao={magiasPreparadasAcao}
            magiasPreparadasBonus={magiasPreparadasBonus}
            maestriaDeMagiasAtuais={maestriaDeMagiasAtuais}
            assinaturaMagicaAtuais={assinaturaMagicaAtuais}
            assinaturaMagicaGastas={assinaturaMagicaGastas}
            magiasFixasClasseAtuais={magiasFixasClasseAtuais}
            magiasFixasClasseGastas={magiasFixasClasseGastas}
            onUsarMagiaGratisDeClasse={usarMagiaGratis}
            magiasPreparadasReacao={magiasPreparadasReacao}
            modAcertoConjuracao={modAcertoConjuracao}
            resumosPorClasse={resumosPorClasseComTalentos}
            explicacaoAcertoConjuracao={explicacaoAcertoConjuracao}
            explicacaoCdConjuracao={explicacaoCdConjuracao}
            truqueVinculadoAgonizante={invocacoesTruqueVinculado['explosao-agonizante']}
            modCarisma={carMod}
            truquePotenteAtivo={truquePotenteAtivo}
            evocacaoPotencializadaAtiva={evocacaoPotencializadaAtiva}
            sobrecargaAtiva={sobrecargaAtiva}
            sobrecargaUsosDesdeDescanso={sobrecargaUsosDesdeDescanso}
            onUsarSobrecarga={usarSobrecarga}
            numAtaques={numAtaques}
            indomavel={{ maximo: indomavelMaximo, restantes: indomavelRestantes, onUsar: usarIndomavel }}
            pontosDeSorte={{ maximo: pontosDeSorteMaximo, restantes: pontosDeSorteRestantes, onUsar: usarPontoDeSorte }}
            danoDesarmadoRerollDisponivel={danoDesarmadoRerollDisponivel}
            perfuradorDisponivel={perfuradorDisponivel}
            surto={{ maximo: surtoMaximo, restantes: surtoRestantes, usadoTurno: surtoUsadoTurno, onUsar: usarSurto }}
            mestreTatico={mestreTatico}
            ataquesEstudados={ataquesEstudados}
            ajusteTatico={ajusteTatico}
            ataqueAtual={ataque}
            ataqueBonus={ataqueBonus}
            ataqueTorrente={ataqueTorrente}
            ataqueOportunidade={ataqueOportunidade}
            pontosDeFoco={{ maximo: pontosDeFocoMaximo, restantes: pontosDeFocoRestantes, onUsar: gastarPontoDeFoco }}
            metabolismoIncomumDisponivel={metabolismoIncomumDisponivel}
            ladosArtesMarciaisMonge={ladosArtesMarciaisMonge}
            nivelMonge={mongeEntry?.nivel ?? 0}
            desModMonge={desMod}
            deslocamento={deslocamentoTexto}
            explicacaoDeslocamento={deslocamento.explicacao}
            onRecuperarPontosDeFoco={(qtd) => setPontosDeFocoGasto((v) => Math.max(0, v - qtd))}
            nivelPsionico={psionicoEntry?.nivel ?? 0}
            dadosEnergiaRestantes={dadosEnergiaRestantes}
            onRecuperarDadosEnergiaPsionica={(qtd) => setDadosEnergiaPsionicaGasto((v) => Math.max(0, v - qtd))}
            onGanharPvTemporario={(valor) => setPvTemporario((atual) => ganharPvTemporario(atual, valor))}
            golpeAtordoante={{
              explicacaoCd: explicarCdGolpeAtordoante(
                atributos.find((a) => a.atributo === 'SAB')?.mod ?? 0,
                bonusProficienciaAtual,
              ),
              usadoTurno: golpeAtordoanteUsadoTurno,
              onUsar: () => setGolpeAtordoanteUsadoTurno(true),
            }}
            onConfirmarMetabolismoIncomum={confirmarMetabolismoIncomum}
            inspiracao={{
              maximo: usosInspiracaoMax,
              restantes: usosInspiracaoRestantes,
              tamanhoDado: tamanhoDadoInspiracao,
              fonteDeInspiracao,
              onUsar: usarInspiracao,
              onRecuperarComEspaco: recuperarInspiracaoComEspaco,
              onDevolverUso: devolverUsoInspiracao,
            }}
            contraEncantamentoDisponivel={contraEncantamentoDisponivel}
            palavrasDeInterrupcaoDisponivel={palavrasDeInterrupcaoDisponivel}
            periciaInigualavelDisponivel={periciaInigualavelDisponivel}
            iniciativaMod={iniciativa}
            explicacaoIniciativa={explicacaoIniciativa}
            onRolarIniciativa={aoRolarIniciativa}
            colheitaMacabra={{
              disponivel: colheitaMacabraDisponivel,
              onDisponivel: (cura) => setColheitaMacabraPendente({ cura }),
            }}
            disciplinaPosConjuracao={{
              conhecidas: disciplinasPsionicasAtuais,
              bloqueadaNoTurno: algumaDisciplinaComumUsadaNoTurno({ usadas: disciplinasUsadasNoTurno }),
              onDisponivel: setDisciplinaPosConjuracaoPendente,
            }}
            colheitaDosMortos={{
              disponivel: colheitaDosMortosDisponivel,
              personagemEnsanguentado: personagemEstaEnsanguentado,
              opcoes: opcoesColheitaDosMortosAtuais,
              onEscolher: usarColheitaDosMortos,
            }}
            mestreDaMorte={{
              disponivel: mestreDaMorteDisponivel,
              pets: petsMortoVivoAtuais,
              pvTemp: pvTempMestreDaMorteAtual,
              onUsar: usarMestreDaMorte,
              explosaoLiberada: mestreDaMorteExplosaoLiberadaAtual,
            }}
            modIntAtual={modIntAtual}
            preferenciasPillsMagia={preferenciasPillsMagia}
          />
        )}
        {tab === 'pets' && (
          <PetsTab
            pets={pets}
            formasFamiliarElegiveis={formasFamiliarElegiveis}
            formasFamiliarMortoVivoElegiveis={formasFamiliarMortoVivoElegiveis}
            legiaoDosMortosDisponivel={legiaoDosMortosDisponivel}
            onAdicionarPet={adicionarPet}
            onRemoverPet={removerPet}
            onAlterarPvPet={alterarPvPet}
            onAlternarBonusLegiaoDosMortos={alternarBonusLegiaoDosMortos}
            onAbrirAjustarPet={() => setAjustarPetAberto(true)}
          />
        )}
      </div>

      <div className={styles.tabbarLayer}>
        <div className={styles.tabbar}>
          {TABS.map((t) => (
            <div
              key={t.id}
              className={`${styles.tabBtn} ${tab === t.id ? styles.tabBtnActive : ''}`}
              onClick={() => setTab(t.id)}
              title={t.label}
            >
              <span className={`${styles.tabIconWrap} ${t.img ? styles.tabIconWrapImg : ''}`}>
                {t.img ? (
                  <img src={t.img} alt={t.label} className={styles.tabIconImg} />
                ) : (
                  <span className={styles.tabIcon}>{t.icon}</span>
                )}
              </span>
              {!t.img && t.label}
            </div>
          ))}
        </div>
      </div>

      {dadosDeVidaAberto && (
        <DadosDeVidaModal
          reserva={reservaDadosDeVida}
          pvAtual={pvAtual}
          pvMax={personagem.pvMax}
          pvTemporario={pvTemporario}
          modConstituicao={modConstituicaoAtual}
          onGastar={gastarDadoDeVida}
          onTerminar={() => setDadosDeVidaAberto(false)}
        />
      )}
      {tab !== 'combat' && (
        <DescansoFab
          icone="😴"
          itens={[
            { label: '🌙 Descanso Longo', sufixo: '8 horas', onClick: () => iniciarDescanso('longo') },
            { label: '☕ Descanso Curto', sufixo: '1 hora', onClick: () => iniciarDescanso('curto') },
          ]}
        />
      )}
      <Dice3dFab />
      {restStatus && (
        <div className={styles.avisoDescanso} onClick={() => setRestStatus(null)}>
          {restStatus}
        </div>
      )}
    </div>
  );
}
