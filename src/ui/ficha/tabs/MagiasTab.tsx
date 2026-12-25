import { useState } from 'react';
import type { Classe } from '../../../data/rulesets/dnd2024/classes';
import { magiasDaClasse, type Magia } from '../../../data/rulesets/dnd2024/magias';
import { armas } from '../../../data/rulesets/dnd2024/armas';
import type { ItemMochila } from '../../../core/mochila';
import type { ExplicacaoCalculo } from '../../../core/calculoPersonagem';
import type { Moedas } from '../../../core/moedas';
import { corDoRecursoDaClasse } from '../../../core/corRecursoClasse';
import {
  espacosDeMagiaAtivos,
  magiasPreparadasDoPersonagem,
  magiasConhecidasComClasse,
  nomesDeMagiasConhecidas,
  opcoesGastoComPonte,
  type MagiaConhecida,
  type PoolDePonte,
  type EspacoDeMagiaAtivo,
} from '../../../core/magiasPersonagem';
import { iconesMagia, usarMagiaTemAcaoAutomatizada } from '../../../core/classificarMagia';
import { aplicarTelecinesePoderosoEmMagia } from '../../../core/telecinesePoderoso';
import { calcularDanoMagia, calcularDanoCondicionalMagia, atributoSalvaguarda, rotuloBotaoDanoMagia } from '../../../core/magiaDano';
import { decidirConjuracao, type DisciplinaPosConjuracaoPendente } from '../../../core/conjurarMagia';
import { cdConjuracao, modAcertoConjuracaoPorClasse, cdConjuracaoPorClasse, type ResumoConjuracao } from '../../../core/magiasPersonagem';
import { circuloGratisMaestria } from '../../../core/maestriaDeMagias';
import { circuloGratisAssinatura } from '../../../core/assinaturaMagica';
import { circuloGratisMagiaFixaDeClasse, type MagiaFixaDeClasse } from '../../../core/magiasFixasDeClasse';
import InfoValor from '../../components/InfoValor';
import type { MagiaGratisDeInvocacao } from '../../../core/invocacoesMagiaGratis';
import type { MagiaGratisDeTalentoGeral } from '../../../core/magiaTalentoGeral';
import { danoComCritico } from '../../../core/danoCritico';
import {
  truqueElegivelTruquePotente,
  aplicarEvocacaoPotencializadaAoDano,
  sobrecargaElegivel,
  danoMaximoSobrecarga,
  danoNecroticoSobrecarga,
} from '../../../core/evocador';
import MagiaComDescricao from '../../components/MagiaComDescricao';
import PillsMagia from '../../components/PillsMagia';
import type { PreferenciasPillsMagia } from '../../../core/preferenciasPillsMagia';
import TickPips from '../../components/TickPips';
import { useColapsavel } from '../../hooks/useColapsavel';
import { useRoll } from '../../roll/RollContext';
import { ofertaMenteAgucada } from '../../roll/ofertaMenteAgucada';
import { rolarDadoDeEnergiaPsionica } from '../../roll/rolarDadoDeEnergiaPsionica';
import { esmagamentoAprimoradoElegivel, AVISO_ESMAGAMENTO_APRIMORADO } from '../../../core/esmagamentoTelecineticoAprimorado';
import { circuloGratisTelecineseIntensificada, AVISO_TELECINESE_INTENSIFICADA_SEM_CONCENTRACAO } from '../../../core/telecineseIntensificada';
import EscolherCirculoShell from '../combat/EscolherCirculoShell';
import SalvaguardaDoAlvoModal from '../combat/SalvaguardaDoAlvoModal';
import SobrecargaEscolha from '../combat/SobrecargaEscolha';
import EsmagamentoAprimoradoEscolha from '../combat/EsmagamentoAprimoradoEscolha';
import TelecineseIntensificadaEscolha from '../combat/TelecineseIntensificadaEscolha';
import EscolherMontariaModal from '../combat/EscolherMontariaModal';
import EscolherEfeitoModal from '../../components/EscolherEfeitoModal';
import { elegivelTrocaTipoDeDanoTalentoSelvagem } from '../../../core/talentosSelvagens';
import CopiarMagiaShell from './CopiarMagiaShell';
import styles from './MagiasTab.module.css';

const armasSimples = armas.filter((a) => a.categoria.includes('Simples'));
const armasMarciais = armas.filter((a) => a.categoria.includes('Marciais'));

interface MagiasTabProps {
  classe: Classe | null;
  nivel: number;
  /** Nível TOTAL do personagem (soma das classes) — o dano/cura de truque e magia escala por ele (Livro, Cap. 2
   * Multiclasse), enquanto `nivel` acima é o da classe em foco (só serve pro pool de espaços dela). */
  nivelPersonagem: number;
  /** Cria um Pet a partir do catálogo de `Criatura` (ver `core/pets.ts`)
   * — usado por Convocar Montaria (Paladino, Montaria Fiel). */
  onAdicionarPet: (nome: string, criaturaId: string, origemInvocacaoId?: string, ajustes?: { ca: number; pvMax: number }) => void;
  espacosGastosPorCirculo: Record<number, number>;
  /** Nome da classe ATIVA — dono do pool `espacosGastosPorCirculo`
   * acima. Só importa pra rotular a opção certa quando `ponte` existe
   * (ver abaixo); em toda outra situação é só um rótulo. */
  classeAtivaNome: string;
  /** Pool de Magia de Pacto (Bruxo) em ponte com a Conjuração normal
   * (SDD Multiclasse seção 8.5) — `null` pra 100% dos personagens sem
   * essa combinação (ver `temPonteDeMagiaDePacto`, core/multiclasse.ts).
   * Quando presente, a tela de "em qual círculo" mostra as opções das
   * 2 classes juntas. */
  ponte: PoolDePonte | null;
  /** Aplica a cura de magia no PV do personagem E dispara o efeito
   * visual de Cura ("Me curar", ver `RollDadosOptions.confirmarAlvoCura`
   * e `FichaShell.tsx` `onCuraDeMagiaAplicada`). */
  onCuraDeMagiaAplicada: (total: number) => void;
  /** Aplica dano direto ao PV (delta negativo) — usado pelo dano
   * Necrótico auto-infligido de Sobrecarga (Mago/Evocador, ver
   * `core/evocador.ts` `danoNecroticoSobrecarga`). Mesma função pura
   * de `FichaShell.tsx` `alterarPv`, já usada por `CombatTab.tsx`. */
  onAlterarPv: (delta: number) => void;
  /** Override do pool de Espaços de Magia — presente (M4c) quando a
   * classe ativa é uma de 2+ classes conjuradoras normais combinadas
   * (SDD Multiclasse seção 8.2): mostra o pool COMBINADO em vez do da
   * classe isolada. `undefined` (imensa maioria dos personagens) = usa
   * `espacosDeMagiaAtivos(classe, nivel)` normal, como sempre. */
  espacosParaConjurar?: EspacoDeMagiaAtivo[];
  onGastarSlotCirculo: (circulo: number, classeNome: string) => boolean;
  modAcertoConjuracao: number | null;
  /** 1 entrada por fonte de conjuração do personagem — classe de
   * verdade OU talento com `usaAtributoProprioAsi`/Iniciado em Magia
   * (ver `sdd/sdd-atributo-talento.md`). O topo da aba mostra a
   * PRINCIPAL (classe ativa, ou a 1ª da lista sem classe ativa
   * conjuradora) sempre visível + as demais num grupo colapsável
   * "Outros atributos de conjuração". */
  resumosPorClasse: { classeNome: string; resumo: ResumoConjuracao; explicacaoAcerto: ExplicacaoCalculo | null; explicacaoCd: ExplicacaoCalculo | null }[];
  /** Quebra do `modAcertoConjuracao` pro popup de rolagem (B7) —
   * `null` nos mesmos casos que `modAcertoConjuracao`. */
  explicacaoAcertoConjuracao: ExplicacaoCalculo | null;
  /** Quebra da CD de magia (B8) — usada no popup de Salvaguarda de
   * Magia. `null` nos mesmos casos que `modAcertoConjuracao`. */
  explicacaoCdConjuracao: ExplicacaoCalculo | null;
  /** `true` = Armadura equipada sem treinamento — bloqueia qualquer
   * conjuração feita direto por aqui (SDD "Penalidades por Falta de
   * Proficiência", ver `core/proficienciaArmadura.ts`). O bloqueio de
   * verdade é no Combat (Ação/Reação); aqui é reforço + aviso, já que
   * esta aba também deixa conjurar truque/magia direto. */
  desvantagemForcaDestreza: boolean;
  conjura: boolean;
  /** Marcados com a classe que concedeu cada escolha (multiclasse,
   * ver `sdd/sdd-multiclasse-truques-magias.md`) — a lista já vem com
   * as magias de TODAS as classes do personagem juntas, cada item
   * com o selo (`PillClasse`) de qual classe é. */
  truquesAtuais: MagiaConhecida[];
  magiasPreparadasAtuais: MagiaConhecida[];
  /** Livro de Magias (grimório) do Mago — pool de magias CONHECIDAS,
   * maior que `magiasPreparadasAtuais` (ver DECISOES-CLASSES.md
   * "Casters", Padrão C). `[]` pra quem não tem essa característica
   * (hoje, todo mundo além do Mago) — a seção "Livro de Magias" só
   * aparece quando essa lista não está vazia. */
  livroDeMagiasAtuais: string[];
  /** Bolsa de moedas atual — só usada pelo custo de "Copiar Magia" (ver
   * `CopiarMagiaShell.tsx`); a seção só aparece quando `livroDeMagiasAtuais`
   * não está vazia (hoje, só Mago). */
  moedas: Moedas;
  onMudarMoedas: (m: Moedas) => void;
  /** Soma uma magia nova ao Livro de Magias — usado só pelo modo "Copiar
   * Magia (nova)" de `CopiarMagiaShell.tsx`. */
  onAdicionarMagiaAoLivro: (nome: string) => void;
  /** "Descobertas Mágicas" (Colégio do Conhecimento, nível 6) — 2
   * magias sempre preparadas, mostradas numa seção própria (não se
   * misturam com Magias Preparadas normais). */
  magiasDescobertasMagicasAtuais: string[];
  /** Magias de Pacto do Ínfero (Patrono Ínfero, Bruxo) — lista fixa,
   * sem escolha do jogador, que cresce por nível (3/5/7/9). Sempre
   * preparadas, mesmo tratamento de "Descobertas Mágicas" (seção
   * própria, fora do limite normal de Magias Preparadas). Vazio pra
   * quem não tem essa característica. */
  magiasPactoDoInferoAtuais: string[];
  /** Magias do Juramento da Devoção (Paladino) — mesmo padrão de
   * `magiasPactoDoInferoAtuais` (lista fixa por nível, sempre
   * preparada, fora do limite normal). Ver
   * `sdd/sdd-paladino-devocao.md` seção 1. */
  magiasJuramentoDaDevocaoAtuais: string[];
  /** Magias do Psicinético (Psiônico, homebrew UA 2025) — mesmo padrão
   * de `magiasJuramentoDaDevocaoAtuais` (lista fixa por nível, sempre
   * preparada, fora do limite normal). Ver `sdd/sdd-psionico.md`. */
  magiasPsicineticoAtuais: string[];
  /** Magias de Classe Sempre Preparadas (Destruição do Paladino,
   * Montaria Fiel...) — já resolvidas em `Magia[]` pelo hook (mesmo
   * padrão de `magiasPactoDoInferoAtuais`, mas o hook já traz pronto).
   * Ver `core/magiasFixasDeClasse.ts`. */
  magiasFixasClassePreparadas: Magia[];
  /** Nome da classe que concede (Paladino, hoje) — pra mostrar o pill
   * junto do nome, igual as magias preparadas normais. */
  magiasFixasClasseNomeConcedente: string | null;
  /** Canalizar Divindade (Paladino) — Sentido Divino/Repudiar Inimigos
   * usáveis também daqui (não só do Combate), mesmo banco de usos (ver
   * `CombatTab.tsx` "sempre conferir Magias E Combate juntos",
   * CLAUDE.md seção 6.6). `usosCanalizarMaximo` 0 = sem a
   * característica ainda. */
  usosCanalizarMaximo: number;
  usosCanalizarRestantes: number;
  onUsarUsoCanalizar: () => boolean;
  /** Repudiar Inimigos (nível 9) — `false` antes do nível 9; Sentido
   * Divino (nível 1) só depende de `usosCanalizarMaximo > 0`. */
  temRepudiarInimigos: boolean;
  /** Sussurrador Mental (Talento Selvagem, E7) — mesmo banco de 1 uso
   * do Combate (`AcaoPanelContent.tsx`), reaproveitado aqui (CLAUDE.md
   * §6.6). Ver `core/talentosSelvagens.ts`. */
  temSussurradorMentalAtivo: boolean;
  sussurradorMentalGasto: boolean;
  onUsarSussurradorMental: () => boolean;
  /** Truque + magias de nível 3/5 concedidos pela sub-escolha de
   * espécie (ex.: Linhagem Élfica do Elfo) — mesmo tratamento de
   * "sempre preparada, fora do limite normal" das outras listas fixas
   * acima. Vazio pra espécie sem essa sub-escolha, ou sem escolha
   * ainda feita. */
  magiasEspecieAtuais: string[];
  /** Truques concedidos por subclasse (ex.: Elementalismo do Monge/Elementos) — `core/magiasSubclasse.ts`. */
  magiasSubclasseAtuais: string[];
  /** Telecinese Poderoso (Psicinético, nível 3) — ajusta o alcance exibido de Mãos Mágicas
   * (truque de `magiasSubclasseAtuais`), sem tocar no catálogo global. `core/telecinesePoderoso.ts`. */
  telecinesePoderosoDisponivel: boolean;
  /** Truque(s) + magia de 1º círculo do talento de Origem "Iniciado em
   * Magia" (Acólito/Guia/Sábio) — fixo desde a criação, mesmo
   * tratamento de "sempre preparada" das outras listas fixas acima.
   * Vazio pra origem sem esse talento. */
  magiasTalentoOrigemAtuais: string[];
  /** Truque(s)/magia(s) FIXAS de Talento Geral sem escolha nenhuma
   * (Telecinético → Mãos Mágicas, Telepático → Detectar Pensamentos) —
   * ver `core/magiaTalentoGeral.ts`. Vazio sem nenhum desses talentos. */
  magiasTalentoGeralAtuais: string[];
  /** Magias de Talento Geral com "conjura grátis 1x/Descanso Longo"
   * (hoje só Telepático) — mesmo padrão de `magiasGratisConcedidas`. */
  magiasGratisTalentoGeral: MagiaGratisDeTalentoGeral[];
  onUsarMagiaGratisTalentoGeral: (item: MagiaGratisDeTalentoGeral) => void;
  /** `true` só quando o personagem tem Conjurador Ritualista — controla
   * se a seção "Ritual Rápido" aparece. */
  ritualRapidoDisponivel: boolean;
  /** `true` = já usado desde o último Descanso Longo — 1 uso ÚNICO
   * COMPARTILHADO entre TODAS as magias Rituais conhecidas (não 1 por
   * magia, diferente de `magiasGratisTalentoGeral`). */
  ritualRapidoGasto: boolean;
  onUsarRitualRapido: () => void;
  /** Livro das Sombras (Bruxo, Pacto do Tomo) — 3 truques + 2 magias
   * rituais sempre preparadas enquanto o livro existir, mesmo
   * tratamento de "Descobertas Mágicas" (seção própria, fora do
   * limite normal de Magias Preparadas). Vazio pra quem não tem
   * Pacto do Tomo. */
  livroDasSombrasAtuais: string[];
  /** `true` só quando o personagem tem a Invocação Mística Pacto do
   * Tomo — controla se o botão "Reconjurar o Livro" aparece. */
  temPactoDoTomo: boolean;
  /** NOME do truque vinculado a Explosão Agonizante (escolhido no
   * Level Up, ver `core/invocacoesMisticas.ts`) — `undefined` = sem a
   * invocação ou ainda não vinculada. `decidirConjuracao` compara com
   * `m.nome` e soma o mod. de Carisma só quando bate. */
  truqueVinculadoAgonizante: string | undefined;
  /** Mod. de Carisma atual — mesmo motivo do campo acima. */
  modCarisma: number;
  /** Truque Potente (Mago/Evocador, nível 3, regra oficial — ver
   * `core/evocador.ts`) — metade de dano no erro/salvaguarda de truque
   * com dano, sem efeitos adicionais. */
  truquePotenteAtivo: boolean;
  /** Evocação Potencializada (Mago/Evocador, nível 10, regra oficial —
   * ver `core/evocador.ts`) — soma o mod. de Inteligência ao dano de
   * magia de Evocação de Mago. */
  evocacaoPotencializadaAtiva: boolean;
  modIntAtual: number;
  /** Sobrecarga (Mago/Evocador, nível 14, regra oficial — ver
   * `core/evocador.ts`) — pode causar dano máximo em vez de rolar
   * (magia de Mago com dano, espaço de 1º a 5º círculo). */
  sobrecargaAtiva: boolean;
  sobrecargaUsosDesdeDescanso: number;
  onUsarSobrecarga: () => void;
  /** Esmagamento Telecinético Aprimorado (Psiônico/Psicinético, nível 10, E6c-e) — mesmo formato
   * do prop usado em `CombatTab.tsx`. */
  esmagamentoAprimorado: {
    disponivel: boolean;
    dadosRestantes: number;
    dadosLados: number;
    onGastarDado: () => boolean;
  };
  /** Telecinese Intensificada (Psiônico/Psicinético, nível 14, E6c-g) — mesmo formato do prop
   * usado em `CombatTab.tsx`. */
  telecineseIntensificada: {
    disponivel: boolean;
    dadosRestantes: number;
    dadosLados: number;
    onGastarDados: () => boolean;
  };
  /** `true` = já reconjurado desde o último Descanso Curto/Longo —
   * botão "Reconjurar" fica travado até o próximo descanso. */
  livroDasSombrasGasto: boolean;
  onReconjurarLivro: () => void;
  /** `true` só quando o personagem já tem Memorizar Magia (Mago,
   * nível 5+) — controla se o card aparece. */
  memorizarMagiaDisponivel: boolean;
  /** `true` = já usada desde o último Descanso Curto/Longo — card fica
   * travado até o próximo descanso. */
  memorizarMagiaGasta: boolean;
  onMemorizarMagia: () => void;
  /** `true` só quando o personagem já tem Adepto de Ritual (Mago,
   * nível 1+) — controla se a seção aparece. */
  adeptoDeRitualDisponivel: boolean;
  /** Magias do Livro de Magias com tag Ritual, ainda não preparadas
   * (as já preparadas conjuram normal, sem precisar desta
   * característica) — ver `core/adeptoDeRitual.ts`. Ilimitado de
   * verdade, sem contador/flag de "gasto". */
  magiasRituaisDoLivro: Magia[];
  /** `true` só quando o personagem já tem Maestria de Magias (Mago,
   * nível 18) — controla se a seção aparece. */
  maestriaDeMagiasDisponivel: boolean;
  /** As 2 magias escolhidas (1º e 2º círculo) — sempre preparadas, ver
   * `core/maestriaDeMagias.ts`. */
  magiasMaestriaDoLivro: Magia[];
  /** `{1: nomeMagia, 2: nomeMagia}` — usado pra marcar o círculo base
   * de cada escolhida como "Conjurar Grátis" na tela "Em qual
   * círculo?" (ver `EscolherCirculoShell`), em qualquer seção que
   * mostre essas magias, não só a de Maestria. */
  maestriaDeMagiasAtuais: Record<number, string>;
  /** `true` só quando o personagem já tem Assinatura Mágica (Mago,
   * nível 20) — controla se a seção aparece. */
  assinaturaMagicaDisponivel: boolean;
  /** As 2 magias escolhidas (3º círculo) — sempre preparadas, ver
   * `core/assinaturaMagica.ts`. */
  magiasAssinaturaDoLivro: Magia[];
  /** As 2 magias de Assinatura escolhidas (nomes) — usado junto de
   * `assinaturaMagicaGastas` pra marcar "Conjurar Grátis" (1x cada até
   * o próximo Descanso). */
  assinaturaMagicaAtuais: string[];
  assinaturaMagicaGastas: string[];
  /** Magia fixa de classe base (Destruição Divina do Paladino...) —
   * sempre preparada + N usos grátis por Descanso Longo. Ver
   * `core/magiasFixasDeClasse.ts`. */
  magiasFixasClasseAtuais: MagiaFixaDeClasse[];
  magiasFixasClasseGastas: Record<string, number>;
  /** Chamado sempre que uma magia conjura de graça via Maestria OU
   * Assinatura Mágica — quem chama decide se precisa marcar "gasta"
   * (nome distinto de `onUsarMagiaGratis` abaixo, que é das Invocações
   * Místicas — assinaturas incompatíveis, características diferentes). */
  onUsarMagiaGratisDeClasse: (nomeMagia: string) => void;
  /** `true` só quando o personagem já tem Astúcia Mágica (Bruxo,
   * nível 2+) — controla se o botão aparece. */
  astuciaMagicaDisponivel: boolean;
  /** `true` = já usada desde o último Descanso Longo. */
  astuciaMagicaGasta: boolean;
  /** Quantos espaços de Pacto o rito recupera agora (0 = nada gasto
   * pra recuperar, botão fica travado mesmo disponível). */
  astuciaMagicaRecupera: number;
  onUsarAstuciaMagica: () => void;
  /** `true` só quando o personagem já tem Contatar Patrono (Bruxo,
   * nível 9+) — controla se a seção aparece. */
  contatarPatronoDisponivel: boolean;
  /** Contato Extraplanar — `null` só se o catálogo não tiver a magia
   * (nunca deveria acontecer, mas evita quebrar a tela se sumir). */
  contatoExtraplanar: Magia | null;
  /** `true` = já usada desde o último Descanso Longo. */
  contatarPatronoGasto: boolean;
  onUsarContatarPatrono: () => void;
  /** Arcana Mística (Bruxo, níveis 11/13/15/17) — 1 entrada por
   * círculo já escolhido (6/7/8/9), cada uma com uso independente.
   * Vazio pra quem ainda não desbloqueou nenhum círculo. */
  arcanaMisticaEscolhidas: { circulo: number; magia: Magia }[];
  /** Círculos já usados de graça desde o último Descanso Longo. */
  arcanaMisticaGastos: number[];
  onUsarArcanaMistica: (circulo: number) => void;
  /** Invocações Místicas Fase 2 — magias concedidas "de graça" (ex:
   * Armadura de Sombras -> Armadura Arcana), derivadas das Invocações
   * atuais do personagem. Vazio pra quem não tem nenhuma desse tipo. */
  magiasGratisConcedidas: MagiaGratisDeInvocacao[];
  /** IDs de Invocações cuja magia de graça `'descansoLongo'` já foi
   * usada desde o último Descanso Longo (travadas até lá). */
  magiasGratisGastas: string[];
  onUsarMagiaGratis: (item: MagiaGratisDeInvocacao) => void;
  /** `true` só quando o personagem tem a Invocação Mística Pacto da
   * Lâmina — controla se a seção de vincular arma de pacto aparece. */
  temPactoDaLamina: boolean;
  armaDePactoAtual: ItemMochila | null;
  onVincularArmaDePacto: (nomeArma: string) => void;
  onDesvincularArmaDePacto: () => void;
  /** 1 entrada por classe com déficit (Entrega 5f, Multiclasse) — cada
   * classe tem sua PRÓPRIA cota de Truques Conhecidos/Magias
   * Preparadas, então o aviso "faltam X" precisa ser por classe, não
   * só da classe "em foco" (conceito que já não existe mais). Lista
   * vazia = ninguém com déficit. */
  deficitsTruques: { classeNome: string; faltam: number }[];
  deficitsMagiasPreparadas: { classeNome: string; faltam: number }[];
  onCompletarTruques: (classeNome: string) => void;
  onCompletarMagiasPreparadas: (classeNome: string) => void;
  /** `true` só quando o personagem tem "Grimório de Necromancia"
   * (Necromante, nível 3+) — controla se `onColheitaMacabraDisponivel`
   * dispara depois de conjurar magia de Necromancia com espaço. */
  colheitaMacabraDisponivel: boolean;
  /** Avisa o `FichaShell` (que mostra o modal de verdade — sobrevive à
   * troca de aba, ver `ColheitaMacabraModal.tsx`) que a conjuração se
   * qualificou pra Colheita Macabra, com a cura já calculada. */
  onColheitaMacabraDisponivel: (cura: number) => void;
  /** Ids das Disciplinas Psiônicas conhecidas (Psiônico UA, E4c) — conjurar
   * pela aba Magias é narrativo (sem conceito de turno), então nunca passa
   * "bloqueada" pro `decidirConjuracao` (mesmo critério de
   * `rolagemTemLimiteDeTurno`). `[]` pra quem não é Psiônico. */
  disciplinasPsionicasConhecidas: string[];
  /** Avisa o `FichaShell` (mesmo padrão de `onColheitaMacabraDisponivel`
   * acima) que a conjuração se qualificou pra uma Disciplina Psiônica
   * pós-conjuração — ver `DisciplinaPosConjuracaoModal.tsx`. */
  onDisciplinaPosConjuracaoDisponivel: (d: DisciplinaPosConjuracaoPendente) => void;
  /** Mente Aguçada (Psiônico UA, E4d-b) — "Modo de Ataque". Ver
   * `ui/roll/ofertaMenteAgucada.ts`. */
  menteAgucadaAtiva: boolean;
  /** Transe Destrutivo (Psiônico, Psicinético nível 6, E6c-f) — ver `core/transeDestrutivo.ts`. */
  transeDestrutivoAtiva: boolean;
  /** Biocinese (Talento Selvagem, E7) — "quando magia sua cura PV, pode
   * rolar 1d4 extra e somar" (ver `core/talentosSelvagens.ts`). */
  temBiocineseAtiva: boolean;
  menteAgucadaAnotado: number | null;
  /** Ainda recebido mas só tem efeito teórico aqui: a aba Magias não tem
   * conceito de turno, então o Modo de Ataque da Mente Aguçada nunca
   * trava por aqui (`ofertaMenteAgucada(..., false, ...)` em cada call
   * site) — mantido só porque `avaliarTrocaMenteAgucada` exige o campo. */
  menteAgucadaUsadaNoTurno: boolean;
  /** Grupo A dos Talentos Selvagens (Atmocinese/Criocinese/Pirocinese,
   * E7 — ver `core/talentosSelvagens.ts`) — "ao conjurar magia com dano
   * Contundente/Cortante/Perfurante/Psíquico, pode mudar o tipo pra X".
   * Mesmo tratamento de "sem conceito de turno" que
   * `menteAgucadaUsadaNoTurno` acima: lê o estado real (compartilhado
   * com o Combate) só pra elegibilidade, nunca marca "usado" a partir
   * daqui. */
  tipoDanoTrocaTalentoSelvagem: string | null;
  trocaTipoDeDanoTalentoSelvagemUsadaTurno: boolean;
  /** Quais pills de info aparecem em cada linha de magia/truque —
   * preferência do aparelho (ver `core/preferenciasPillsMagia.ts`). */
  preferenciasPillsMagia: PreferenciasPillsMagia;
}

export default function MagiasTab({
  classe,
  nivel,
  nivelPersonagem,
  onAdicionarPet,
  espacosGastosPorCirculo,
  classeAtivaNome,
  ponte,
  onCuraDeMagiaAplicada,
  onAlterarPv,
  espacosParaConjurar,
  onGastarSlotCirculo,
  modAcertoConjuracao,
  resumosPorClasse,
  explicacaoAcertoConjuracao,
  explicacaoCdConjuracao,
  truqueVinculadoAgonizante,
  modCarisma,
  truquePotenteAtivo,
  evocacaoPotencializadaAtiva,
  modIntAtual,
  sobrecargaAtiva,
  sobrecargaUsosDesdeDescanso,
  onUsarSobrecarga,
  esmagamentoAprimorado,
  telecineseIntensificada,
  desvantagemForcaDestreza,
  conjura,
  truquesAtuais,
  magiasPreparadasAtuais,
  livroDeMagiasAtuais,
  moedas,
  onMudarMoedas,
  onAdicionarMagiaAoLivro,
  magiasDescobertasMagicasAtuais,
  magiasPactoDoInferoAtuais,
  magiasJuramentoDaDevocaoAtuais,
  magiasPsicineticoAtuais,
  magiasEspecieAtuais,
  magiasSubclasseAtuais,
  telecinesePoderosoDisponivel,
  magiasTalentoOrigemAtuais,
  magiasTalentoGeralAtuais,
  livroDasSombrasAtuais,
  temPactoDoTomo,
  livroDasSombrasGasto,
  onReconjurarLivro,
  memorizarMagiaDisponivel,
  preferenciasPillsMagia,
  memorizarMagiaGasta,
  onMemorizarMagia,
  adeptoDeRitualDisponivel,
  magiasRituaisDoLivro,
  maestriaDeMagiasDisponivel,
  magiasMaestriaDoLivro,
  maestriaDeMagiasAtuais,
  assinaturaMagicaDisponivel,
  magiasAssinaturaDoLivro,
  assinaturaMagicaAtuais,
  assinaturaMagicaGastas,
  magiasFixasClasseAtuais,
  magiasFixasClasseGastas,
  magiasFixasClassePreparadas,
  magiasFixasClasseNomeConcedente,
  usosCanalizarMaximo,
  usosCanalizarRestantes,
  onUsarUsoCanalizar,
  temRepudiarInimigos,
  temSussurradorMentalAtivo,
  sussurradorMentalGasto,
  onUsarSussurradorMental,
  onUsarMagiaGratisDeClasse,
  astuciaMagicaDisponivel,
  astuciaMagicaGasta,
  astuciaMagicaRecupera,
  onUsarAstuciaMagica,
  contatarPatronoDisponivel,
  contatoExtraplanar,
  contatarPatronoGasto,
  onUsarContatarPatrono,
  arcanaMisticaEscolhidas,
  arcanaMisticaGastos,
  onUsarArcanaMistica,
  magiasGratisConcedidas,
  magiasGratisGastas,
  onUsarMagiaGratis,
  magiasGratisTalentoGeral,
  onUsarMagiaGratisTalentoGeral,
  ritualRapidoDisponivel,
  ritualRapidoGasto,
  onUsarRitualRapido,
  temPactoDaLamina,
  armaDePactoAtual,
  onVincularArmaDePacto,
  onDesvincularArmaDePacto,
  deficitsTruques,
  deficitsMagiasPreparadas,
  onCompletarTruques,
  onCompletarMagiasPreparadas,
  colheitaMacabraDisponivel,
  onColheitaMacabraDisponivel,
  disciplinasPsionicasConhecidas,
  onDisciplinaPosConjuracaoDisponivel,
  menteAgucadaAtiva,
  transeDestrutivoAtiva,
  temBiocineseAtiva,
  menteAgucadaAnotado,
  menteAgucadaUsadaNoTurno,
  tipoDanoTrocaTalentoSelvagem,
  trocaTipoDeDanoTalentoSelvagemUsadaTurno,
}: MagiasTabProps) {
  const { rolarD20, rolarDados } = useRoll();
  const [telaCirculo, setTelaCirculo] = useState<{ magia: Magia; classeDonaDaMagia: string | null } | null>(null);
  // Grupo A Talento Selvagem (ver prop acima) — mesmo padrão de
  // `useUsarMagiaPainel.tsx`: escolha aparece ao conjurar, nunca antes.
  const [trocaTipoDanoMagiaPendente, setTrocaTipoDanoMagiaPendente] = useState<{
    continuar: (avisoExtra: string | null) => void;
  } | null>(null);
  const [telaCopiarMagia, setTelaCopiarMagia] = useState(false);
  const [armaDePactoEscolhida, setArmaDePactoEscolhida] = useState('');
  // `danoRolado`/`upcastNaoAutomatico` — ver o mesmo padrão em
  // `CombatTab.tsx` `abrirSalvaguarda` (Fluxo Acerto/Erro estendido pra
  // Salvaguarda do Alvo, 2026-09, DECISOES-COMBATE.md).
  const [telaSalvaguarda, setTelaSalvaguarda] = useState<{
    magia: Magia;
    circuloUsado: number;
    danoRolado: number | null;
    upcastNaoAutomatico: boolean;
    /** Resultado de uma Disciplina Psiônica que exige salvaguarda (E4c)
     * — ver o mesmo campo em `CombatTab.tsx`. */
    avisoDisciplina: string | null;
    /** Classe (ou talento) DONA da magia — ver o mesmo campo em
     * `CombatTab.tsx` (`cdConjuracaoPorClasse`). */
    classeDonaDaMagia: string | null;
  } | null>(null);
  // Truque Potente (Mago/Evocador) no caso de ataque errado — aba
  // Magias não tem um banner de feedback como o Combate (`onEscolher`),
  // então usa esse estado local só pra esse aviso.
  const [feedbackAcaoMagica, setFeedbackAcaoMagica] = useState<string | null>(null);
  const [repudiarInimigosAberto, setRepudiarInimigosAberto] = useState(false);
  // Sobrecarga (Mago/Evocador) — escolha "rolar normal vs. dano
  // máximo", pausando o fluxo automático de rolagem só quando
  // `sobrecargaElegivel` é `true`. Os 2 callbacks já vêm prontos de
  // quem chamou (ataque ou salvaguarda têm rolagens diferentes por
  // trás) — o componente `SobrecargaEscolha` só precisa saber o nome/
  // dano máximo e disparar o callback certo.
  const [escolhaSobrecarga, setEscolhaSobrecarga] = useState<{
    nomeMagia: string;
    danoMaximo: number;
    aoRolarNormal: () => void;
    aoUsarSobrecarga: () => void;
  } | null>(null);
  // Esmagamento Telecinético Aprimorado (Psiônico/Psicinético, E6c-e) — mesmo padrão de
  // `escolhaSobrecarga` acima.
  const [escolhaEsmagamentoAprimorado, setEscolhaEsmagamentoAprimorado] = useState<{
    aoRolarNormal: () => void;
    aoUsarAprimorado: () => void;
  } | null>(null);
  // Telecinese Intensificada (Psiônico/Psicinético, E6c-g) — mesmo padrão de
  // `escolhaEsmagamentoAprimorado` acima.
  const [escolhaTelecineseIntensificada, setEscolhaTelecineseIntensificada] = useState<{
    aoConjurarNormal: () => void;
    aoConjurarSemConcentracao: () => void;
  } | null>(null);
  // Convocar Montaria (Paladino) — mesmo padrão de `escolhaSobrecarga`
  // acima, ver `useUsarMagiaPainel.tsx`/`EscolherMontariaModal.tsx`.
  const [escolhaMontaria, setEscolhaMontaria] = useState<{ circuloUsado: number } | null>(null);
  // Os 4 `useColapsavel` abaixo precisam vir ANTES do `if (!conjura)
  // return` — Regra dos Hooks: nº de hooks chamados não pode variar
  // entre renders do MESMO componente montado. Bug pego testando
  // multiclasse (Osmar, 2026-09-24): pill trocando de uma classe SEM
  // conjuração (Bárbaro) pra uma COM (Bardo) sem remontar a tela —
  // antes esses hooks só executavam na 2ª renderização, "Rendered
  // more hooks than during the previous render".
  const [espacosExpandido, setEspacosExpandido] = useColapsavel('espacos-de-magia', true);
  const [pontEspacosExpandido, setPontEspacosExpandido] = useColapsavel('espacos-de-magia-ponte', true);
  const [truquesExpandido, setTruquesExpandido] = useColapsavel('truques', true);
  const [magiasPreparadasExpandido, setMagiasPreparadasExpandido] = useColapsavel('magias-preparadas', true);
  const [livroDeMagiasExpandido, setLivroDeMagiasExpandido] = useColapsavel('livro-de-magias', true);
  // Bloco "Outros atributos de conjuração" (ver sdd/sdd-atributo-talento.md) — toda fonte de
  // conjuração ALÉM da principal (2ª classe real ou talento), agrupada e colapsável.
  const [outrosAtributosExpandido, setOutrosAtributosExpandido] = useColapsavel('magias-outros-atributos-conjuracao', true);

  if (!conjura) {
    return (
      <div className="box" style={{ padding: 14, color: 'var(--text-faint)', fontSize: 12, textAlign: 'center' }}>
        Esse personagem não tem nenhuma fonte de conjuração no momento (nem pela classe, nem por multiclasse).
      </div>
    );
  }

  const espacos = espacosParaConjurar ?? espacosDeMagiaAtivos(classe, nivel);
  // Truques/Magias Preparadas mostram as classes do personagem juntas
  // (2026-09, ver EmDev.md) — pareado com a classe pro selo
  // (`PillClasse`); `truquesDoPersonagem`/`magiasPreparadasDoPersonagem`
  // (nome só) continuam servindo pro resto do arquivo (Descobertas
  // Mágicas, Livro de Magias etc. — listas de 1 classe só, sem
  // ambiguidade).
  const truquesComClasse = magiasConhecidasComClasse(truquesAtuais);
  const preparadasComClasse = magiasConhecidasComClasse(magiasPreparadasAtuais);
  const nomesMagiasPreparadas = nomesDeMagiasConhecidas(magiasPreparadasAtuais);
  const livroDeMagias = magiasPreparadasDoPersonagem(livroDeMagiasAtuais);
  const descobertasMagicas = magiasPreparadasDoPersonagem(magiasDescobertasMagicasAtuais);
  const pactoDoInfero = magiasPreparadasDoPersonagem(magiasPactoDoInferoAtuais);
  const juramentoDaDevocao = magiasPreparadasDoPersonagem(magiasJuramentoDaDevocaoAtuais);
  const psicinetico = magiasPreparadasDoPersonagem(magiasPsicineticoAtuais);
  const magiasEspecie = magiasPreparadasDoPersonagem(magiasEspecieAtuais);
  const magiasSubclasse = magiasPreparadasDoPersonagem(magiasSubclasseAtuais).map((m) =>
    aplicarTelecinesePoderosoEmMagia(m, telecinesePoderosoDisponivel),
  );
  const magiasTalentoOrigem = magiasPreparadasDoPersonagem(magiasTalentoOrigemAtuais);
  const magiasTalentoGeral = magiasPreparadasDoPersonagem(magiasTalentoGeralAtuais);
  const livroDasSombras = magiasPreparadasDoPersonagem(livroDasSombrasAtuais);

  /** Abre `SalvaguardaDoAlvoModal` pra `m`/`circuloUsado` — `avisoDisciplina` (E4c, Insinuação do
   * Id/Pensamentos Destrutivos) vira linha extra no popup quando presente (ver `telaSalvaguarda`).
   * Mesmo fluxo de `CombatTab.tsx` `abrirSalvaguarda` (dano já rola sozinho ao abrir, sem botão
   * manual de "Rolar Dano" — ver DECISOES-COMBATE.md). */
  function abrirSalvaguardaComAviso(
    m: Magia,
    circuloUsado: number,
    avisoDisciplina: string | null,
    classeDonaDaMagia: string | null = null,
  ) {
    const danoBase = calcularDanoMagia(m, circuloUsado, nivelPersonagem);
    if (!danoBase) {
      setTelaSalvaguarda({ magia: m, circuloUsado, danoRolado: null, upcastNaoAutomatico: false, avisoDisciplina, classeDonaDaMagia });
      return;
    }
    const dano = aplicarEvocacaoPotencializadaAoDano(danoBase, m, evocacaoPotencializadaAtiva, modIntAtual);
    const rolarNormal = () => {
      let totalRolado = 0;
      rolarDados({
        label: `Dano — ✨ ${m.nome}`,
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
              magia: m,
              circuloUsado,
              danoRolado: totalRolado,
              upcastNaoAutomatico: dano.upcastNaoAutomatico,
              avisoDisciplina,
              classeDonaDaMagia,
            }),
        },
        // Aba Magias — SEM conceito de turno: não trava `usadaNoTurno`
        // (só atualiza `totalRolado`), senão um uso aqui travaria o
        // Modo de Ataque indevidamente na aba Combate depois.
        ofertaTrocaDeDado: ofertaMenteAgucada(dano.tipo, menteAgucadaAtiva, menteAgucadaAnotado, menteAgucadaUsadaNoTurno, false, (novoTotal) => {
          totalRolado = novoTotal;
        }),
        // Transe Destrutivo (Psicinético nível 6, E6c-f): o bônus é oferecido pelo motor direto —
        // só precisa confirmar Espaço de Magia de verdade (truque = `circuloUsado === 0`).
        transeDestrutivoElegivel: transeDestrutivoAtiva && circuloUsado > 0,
        onTranseDestrutivoAplicado: (novoTotal) => {
          totalRolado = novoTotal;
        },
      });
    };
    // Esmagamento Telecinético Aprimorado (Psiônico/Psicinético, E6c-e) — mesmo cuidado de
    // CombatTab.tsx (rola o Dado de Energia Psiônica PRIMEIRO, pelo funil). Aba Magias — SEM
    // conceito de turno, igual o resto desta função.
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
              label: `Dano — ✨ ${m.nome}`,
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
                    magia: m,
                    circuloUsado,
                    danoRolado: totalRolado,
                    upcastNaoAutomatico: dano.upcastNaoAutomatico,
                    avisoDisciplina: avisoCombinado,
                    classeDonaDaMagia,
                  }),
              },
              ofertaTrocaDeDado: ofertaMenteAgucada(dano.tipo, menteAgucadaAtiva, menteAgucadaAnotado, menteAgucadaUsadaNoTurno, false, (novoTotal) => {
                totalRolado = novoTotal;
              }),
              transeDestrutivoElegivel: transeDestrutivoAtiva && circuloUsado > 0,
              onTranseDestrutivoAplicado: (novoTotal) => {
                totalRolado = novoTotal;
              },
            });
          },
        },
      });
    };
    if (esmagamentoAprimoradoElegivel(m, esmagamentoAprimorado.disponivel, esmagamentoAprimorado.dadosRestantes)) {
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
    if (sobrecargaElegivel(m, circuloUsado, sobrecargaAtiva)) {
      setEscolhaSobrecarga({
        nomeMagia: m.nome,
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
          setTelaSalvaguarda({ magia: m, circuloUsado, danoRolado: max, upcastNaoAutomatico: dano.upcastNaoAutomatico, avisoDisciplina, classeDonaDaMagia });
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

  /** `gastouEspacoDeVerdade` — só true quando um Espaço de Magia real foi
   * gasto (não pra truque nem magia concedida de graça por Invocação
   * Mística) — controla se essa conjuração pode disparar a Colheita
   * Macabra (Necromante), ver `core/conjurarMagia.ts`. */
  function processarMagiaAoUsar(
    m: Magia,
    circuloUsado: number,
    gastouEspacoDeVerdade: boolean,
    classeDonaDaMagia: string | null = null,
    avisoExtra: string | null = null,
  ) {
    // Convocar Montaria não roda a mecânica normal — vira Pet (ver
    // EscolherMontariaModal.tsx, mesmo desvio de useUsarMagiaPainel.tsx).
    if (m.nome === 'Convocar Montaria') {
      setEscolhaMontaria({ circuloUsado });
      return;
    }
    // Resolve o mod. pela classe DONA da magia (multiclasse), não pela
    // classe ativa — ver PENDENCIAS.md "Multiclasse — acerto/CD de
    // magia...".
    const { mod: modAcertoReal, explicacao: explicacaoReal } = modAcertoConjuracaoPorClasse(
      resumosPorClasse,
      classeDonaDaMagia,
      modAcertoConjuracao,
      explicacaoAcertoConjuracao,
    );
    const resultado = decidirConjuracao(
      m,
      circuloUsado,
      nivelPersonagem,
      modAcertoReal,
      colheitaMacabraDisponivel,
      gastouEspacoDeVerdade,
      truqueVinculadoAgonizante,
      modCarisma,
      explicacaoReal,
      evocacaoPotencializadaAtiva,
      modIntAtual,
      disciplinasPsionicasConhecidas,
      false,
    );
    if (resultado.curaColheitaMacabra !== null) {
      onColheitaMacabraDisponivel(resultado.curaColheitaMacabra);
    }
    // Insinuação do Id/Pensamentos Destrutivos sempre vêm de magia com
    // salvaguarda — abrir os 2 popups juntos fazia o resultado da
    // Disciplina "sumir" atrás do de Salvaguarda (pedido do Osmar,
    // 2026-10). Em vez disso, SÓ abre a Salvaguarda depois que a
    // Disciplina resolver (usou ou dispensou), já com o texto pronto
    // pra virar linha extra (ver `abrirSalvaguardaComAviso` abaixo).
    if (resultado.disciplinaPosConjuracao) {
      // Aba Magias nunca tem conceito de turno (sem Ação/Bônus/Reação) —
      // ver `DisciplinaPosConjuracaoPendente.temContextoDeTurno`.
      if (resultado.mecanica === 'salvaguarda') {
        onDisciplinaPosConjuracaoDisponivel({
          ...resultado.disciplinaPosConjuracao,
          temContextoDeTurno: false,
          aoResolverSalvaguarda: (aviso) =>
            abrirSalvaguardaComAviso(m, circuloUsado, [aviso, avisoExtra].filter(Boolean).join('\n\n') || null, classeDonaDaMagia),
        });
        return;
      }
      onDisciplinaPosConjuracaoDisponivel({ ...resultado.disciplinaPosConjuracao, temContextoDeTurno: false });
    }
    if (resultado.rollAcerto) {
      const dano = resultado.danoPendente;
      rolarD20({
        ...resultado.rollAcerto,
        confirmarAcerto: {
          onAcertou: ({ critico }) => {
            if (!dano) return;
            // `avisoExtra` (ex.: Talento Selvagem trocou o tipo de dano) — aba Magias não tem o
            // toast central de `useUsarMagiaPainel.tsx`, então usa o mesmo banner de
            // `feedbackAcaoMagica` (Sobrecarga/Truque Potente).
            if (avisoExtra) setFeedbackAcaoMagica(avisoExtra);
            const rolarNormal = () => {
              const montado = danoComCritico({ quantidade: dano.quantidade, lados: dano.lados, mod: dano.mod }, critico);
              rolarDados({
                label: `${dano.label}${critico ? ' (Crítico)' : ''}`,
                formula: montado.formula,
                quantidade: montado.quantidade,
                lados: dano.lados,
                mod: dano.mod,
                explicacaoMod: dano.explicacaoMod,
                confirmarFechamento: {},
                // Aba Magias — SEM conceito de turno (ver comentário acima).
                ofertaTrocaDeDado: ofertaMenteAgucada(
                  dano.tipo,
                  menteAgucadaAtiva,
                  menteAgucadaAnotado,
                  menteAgucadaUsadaNoTurno,
                  false,
                  () => {},
                ),
                // Transe Destrutivo (Psicinético nível 6, E6c-f) — mesmo par já usado acima em
                // `decidirConjuracao`.
                transeDestrutivoElegivel: transeDestrutivoAtiva && gastouEspacoDeVerdade && circuloUsado > 0,
              });
            };
            if (sobrecargaElegivel(m, circuloUsado, sobrecargaAtiva)) {
              setEscolhaSobrecarga({
                nomeMagia: m.nome,
                danoMaximo: danoMaximoSobrecarga(dano.quantidade, dano.lados, dano.mod, critico),
                aoRolarNormal: () => {
                  setEscolhaSobrecarga(null);
                  rolarNormal();
                },
                aoUsarSobrecarga: () => {
                  setEscolhaSobrecarga(null);
                  const max = danoMaximoSobrecarga(dano.quantidade, dano.lados, dano.mod, critico);
                  setFeedbackAcaoMagica(`✨ ${m.nome} — ☠️ Sobrecarga: ${max} de dano máximo${critico ? ' (Crítico)' : ''}`);
                  const necrotico = danoNecroticoSobrecarga(sobrecargaUsosDesdeDescanso, circuloUsado);
                  onUsarSobrecarga();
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
          },
          onErrou: () => {
            if (!dano || !truquePotenteAtivo || !truqueElegivelTruquePotente(m)) return;
            let totalRolado = 0;
            rolarDados({
              label: dano.label,
              formula: `${dano.quantidade}d${dano.lados}${dano.mod ? ` + ${dano.mod}` : ''}`,
              quantidade: dano.quantidade,
              lados: dano.lados,
              mod: dano.mod,
              explicacaoMod: dano.explicacaoMod,
              onResultado: (total) => {
                totalRolado = total;
              },
              confirmarFechamento: {
                rotulo: 'Aplicar Truque Potente ✓',
                aoTocar: () =>
                  setFeedbackAcaoMagica(
                    `✨ ${m.nome} — Truque Potente — ${Math.floor(totalRolado / 2)} de dano (metade, sem efeitos adicionais)`,
                  ),
              },
            });
          },
        },
      });
      return;
    }
    if (resultado.mecanica === 'salvaguarda') {
      abrirSalvaguardaComAviso(m, circuloUsado, avisoExtra, classeDonaDaMagia);
      return;
    }
    if (resultado.rollCura) {
      rolarDados({
        ...resultado.rollCura,
        confirmarAlvoCura: { onMeCurar: (total) => onCuraDeMagiaAplicada(total) },
        biocineseElegivel: temBiocineseAtiva,
        forcarGrid: temBiocineseAtiva,
      });
    }
    if (resultado.rollDano) {
      if (avisoExtra) setFeedbackAcaoMagica(avisoExtra);
      rolarDados({
        ...resultado.rollDano,
        confirmarFechamento: {},
        // Aba Magias — SEM conceito de turno (ver comentário acima).
        ofertaTrocaDeDado: ofertaMenteAgucada(
          resultado.rollDano.tipo,
          menteAgucadaAtiva,
          menteAgucadaAnotado,
          menteAgucadaUsadaNoTurno,
          false,
          () => {},
        ),
        transeDestrutivoElegivel: transeDestrutivoAtiva && gastouEspacoDeVerdade && circuloUsado > 0,
      });
    }
  }

  /** Grupo A Talento Selvagem — abre a escolha (se elegível) antes de
   * `continuar` conjurar de verdade, repassando o texto escolhido como
   * `avisoExtra`. Sem callback de "usar": ver doc-comment da prop
   * `trocaTipoDeDanoTalentoSelvagemUsadaTurno` acima. */
  function conjurarComEscolhaDeTipo(m: Magia, continuar: (avisoExtra: string | null) => void) {
    if (!elegivelTrocaTipoDeDanoTalentoSelvagem(m.danoBaseTipo, tipoDanoTrocaTalentoSelvagem, trocaTipoDeDanoTalentoSelvagemUsadaTurno)) {
      continuar(null);
      return;
    }
    setTrocaTipoDanoMagiaPendente({ continuar });
  }

  // Ver `danoCondicionalDado` em magias.ts — só Badalar Fúnebre hoje
  // (dano diferente se o alvo já estiver ferido, algo que o app não
  // rastreia). Diferente do dano principal (dentro de
  // `processarMagiaAoUsar`), esse continua manual/à parte — fecha o
  // popup e rola direto, sem juntar no Falha/Sucesso.
  function rolarDanoCondicionalSalvaguarda() {
    if (!telaSalvaguarda) return;
    const dano = calcularDanoCondicionalMagia(telaSalvaguarda.magia, telaSalvaguarda.circuloUsado, nivelPersonagem);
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

  function usarMagiaGratis(item: MagiaGratisDeInvocacao) {
    if (desvantagemForcaDestreza) return;
    const jaGasta = item.recarga === 'descansoLongo' && magiasGratisGastas.includes(item.invocacaoId);
    if (jaGasta) return;
    onUsarMagiaGratis(item);
    // Invocações Místicas são sempre do Bruxo.
    conjurarComEscolhaDeTipo(item.magia, (avisoExtra) => processarMagiaAoUsar(item.magia, item.magia.circulo, false, 'Bruxo', avisoExtra));
  }

  /** Adepto de Ritual — ilimitado de verdade (RAW não tem contador), sem
   * gastar Espaço, sem popup de círculo, sem flag de "gasto". */
  function usarMagiaRitual(m: Magia) {
    if (desvantagemForcaDestreza) return;
    // Vem do Livro de Magias — sempre do Mago.
    conjurarComEscolhaDeTipo(m, (avisoExtra) => processarMagiaAoUsar(m, m.circulo, false, 'Mago', avisoExtra));
  }

  function usarMagia(m: Magia, classeDonaDaMagia: string | null = null) {
    if (desvantagemForcaDestreza) return;
    if (m.circulo === 0) {
      conjurarComEscolhaDeTipo(m, (avisoExtra) => processarMagiaAoUsar(m, 0, false, classeDonaDaMagia, avisoExtra));
      return;
    }
    const opcoes = opcoesGastoComPonte(
      m.circulo,
      classeAtivaNome,
      espacos,
      espacosGastosPorCirculo,
      ponte,
      circuloGratisMaestria(m.nome, maestriaDeMagiasAtuais) ??
        circuloGratisAssinatura(m.nome, assinaturaMagicaAtuais, assinaturaMagicaGastas) ??
        circuloGratisMagiaFixaDeClasse(m.nome, m.circulo, magiasFixasClasseAtuais, magiasFixasClasseGastas) ??
        circuloGratisTelecineseIntensificada(m.nome, m.circulo, telecineseIntensificada.disponivel, telecineseIntensificada.dadosRestantes),
    );
    if (opcoes.length === 0) return;
    setTelaCirculo({ magia: m, classeDonaDaMagia });
  }

  /** Sentido Divino/Repudiar Inimigos (Canalizar Divindade, Paladino) —
   * mesmo banco de usos do Combate (`CombatTab.tsx`
   * `usarSentidoDivino`/`usarRepudiarInimigos`), reaproveitado aqui pra
   * ficar usável das 2 telas (CLAUDE.md seção 6.6). Diferente do
   * Combate, a aba Magias não tem conceito de Ação/Ação Bônus do
   * turno — igual conjurar qualquer magia daqui, só gasta o recurso. */
  function usarSentidoDivino() {
    if (!onUsarUsoCanalizar()) return;
    setFeedbackAcaoMagica(
      '🙏 Sentido Divino — por 10 minutos (ou até ficar Incapacitado) você sabe a localização de Celestiais, Ínferos e Mortos-Vivos a até 18 m e detecta lugares/objetos consagrados ou profanados.',
    );
  }

  function usarRepudiarInimigos() {
    if (!onUsarUsoCanalizar()) return;
    setRepudiarInimigosAberto(true);
  }

  /** Sussurrador Mental (Talento Selvagem, E7) — mesmo padrão de reuso
   * de `usarSentidoDivino` acima (CLAUDE.md §6.6): mesmo banco de 1 uso
   * do Combate (`AcaoPanelContent.tsx`), sem conceito de turno aqui. */
  function usarSussurradorMental() {
    if (!onUsarSussurradorMental()) return;
    setFeedbackAcaoMagica(
      '🧠 Telepatia Limitada — conexão telepática com 1 criatura vista a até 36m, por 1 hora enquanto ficarem a até 36m um do outro. Precisa idioma em comum.',
    );
  }

  if (telaCirculo) {
    return (
      <EscolherCirculoShell
        magia={telaCirculo.magia}
        nivelPersonagem={nivelPersonagem}
        opcoes={opcoesGastoComPonte(
          telaCirculo.magia.circulo,
          classeAtivaNome,
          espacos,
          espacosGastosPorCirculo,
          ponte,
          circuloGratisMaestria(telaCirculo.magia.nome, maestriaDeMagiasAtuais) ??
            circuloGratisAssinatura(telaCirculo.magia.nome, assinaturaMagicaAtuais, assinaturaMagicaGastas) ??
            circuloGratisMagiaFixaDeClasse(telaCirculo.magia.nome, telaCirculo.magia.circulo, magiasFixasClasseAtuais, magiasFixasClasseGastas) ??
            circuloGratisTelecineseIntensificada(
              telaCirculo.magia.nome,
              telaCirculo.magia.circulo,
              telecineseIntensificada.disponivel,
              telecineseIntensificada.dadosRestantes,
            ),
        )}
        onVoltar={() => setTelaCirculo(null)}
        onConjurar={(circulo, classeNome, gratis) => {
          const magiaConjurada = telaCirculo.magia;
          const classeDonaDaMagia = telaCirculo.classeDonaDaMagia;
          // Telecinese Intensificada (E6c-g): a "opção grátis" de Telecinese só é a Intensificada
          // quando nenhuma outra fonte (Maestria/Assinatura/Magia Fixa) já cobre essa magia.
          const viaTelecineseIntensificada =
            gratis &&
            magiaConjurada.nome === 'Telecinese' &&
            circulo === magiaConjurada.circulo &&
            circuloGratisMaestria(magiaConjurada.nome, maestriaDeMagiasAtuais) === null &&
            circuloGratisAssinatura(magiaConjurada.nome, assinaturaMagicaAtuais, assinaturaMagicaGastas) === null &&
            circuloGratisMagiaFixaDeClasse(magiaConjurada.nome, magiaConjurada.circulo, magiasFixasClasseAtuais, magiasFixasClasseGastas) === null;
          if (viaTelecineseIntensificada) {
            setTelaCirculo(null);
            setEscolhaTelecineseIntensificada({
              aoConjurarNormal: () => {
                setEscolhaTelecineseIntensificada(null);
                if (!telecineseIntensificada.onGastarDados()) return;
                conjurarComEscolhaDeTipo(magiaConjurada, (avisoExtra) =>
                  processarMagiaAoUsar(magiaConjurada, circulo, false, classeDonaDaMagia, avisoExtra),
                );
              },
              aoConjurarSemConcentracao: () => {
                setEscolhaTelecineseIntensificada(null);
                if (!telecineseIntensificada.onGastarDados()) return;
                conjurarComEscolhaDeTipo(magiaConjurada, (avisoExtra) =>
                  processarMagiaAoUsar(
                    magiaConjurada,
                    circulo,
                    false,
                    classeDonaDaMagia,
                    [avisoExtra, AVISO_TELECINESE_INTENSIFICADA_SEM_CONCENTRACAO].filter(Boolean).join(' '),
                  ),
                );
              },
            });
            return;
          }
          const ok = gratis || onGastarSlotCirculo(circulo, classeNome);
          setTelaCirculo(null);
          if (!ok) return;
          if (gratis) onUsarMagiaGratisDeClasse(magiaConjurada.nome);
          conjurarComEscolhaDeTipo(magiaConjurada, (avisoExtra) =>
            processarMagiaAoUsar(magiaConjurada, circulo, !gratis, classeDonaDaMagia, avisoExtra),
          );
        }}
      />
    );
  }

  if (telaCopiarMagia) {
    return (
      <CopiarMagiaShell
        magiasDaClasse={classe ? magiasDaClasse(classe.nome) : []}
        circuloMaximo={Math.max(0, ...espacos.map((e) => e.circulo))}
        livroDeMagiasAtuais={livroDeMagiasAtuais}
        moedas={moedas}
        onMudarMoedas={onMudarMoedas}
        onAdicionarMagiaAoLivro={onAdicionarMagiaAoLivro}
        onFechar={() => setTelaCopiarMagia(false)}
      />
    );
  }

  // Descanso Longo sempre restaura tudo (ver FichaShell.tsx's
  // descansoLongo, reset incondicional) — `recuperaNoDescansoCurto`
  // só marca o extra: esse(s) círculo(s) TAMBÉM recuperam cedo, no
  // Curto. Por isso a mensagem é sempre binária, nunca "misto por
  // círculo": ou soma o Curto como opção extra, ou é só o Longo.
  const temCurto = espacos.some((e) => e.recuperaNoDescansoCurto);
  const avisoRecuperacao = temCurto ? 'Recupera no Descanso Curto ou Longo.' : 'Recupera no Descanso Longo.';

  const danoCondicionalSalvaguarda = telaSalvaguarda
    ? calcularDanoCondicionalMagia(telaSalvaguarda.magia, telaSalvaguarda.circuloUsado, nivelPersonagem)
    : null;
  const avisoUpcastSalvaguarda =
    telaSalvaguarda?.upcastNaoAutomatico && telaSalvaguarda?.magia.upcastTexto
      ? `Círculo usado é maior que o base — dano acima NÃO inclui o upcast. Efeito real: ${telaSalvaguarda.magia.upcastTexto}`
      : null;
  // Mesmo motivo de `CombatTab.tsx` — junta com o resultado da
  // Disciplina Psiônica (E4c), quando presente.
  const avisoSalvaguardaCompleto = [avisoUpcastSalvaguarda, telaSalvaguarda?.avisoDisciplina].filter(Boolean).join('\n\n') || null;
  // Ver o mesmo padrão em `CombatTab.tsx` (`textoFalhaSalvaguarda`) —
  // nunca reescreve/assume a estrutura do texto da planilha, só
  // prefixa o valor já rolado quando ele existe.
  const textoFalhaSalvaguarda = telaSalvaguarda
    ? telaSalvaguarda.danoRolado !== null
      ? `${telaSalvaguarda.danoRolado} — ${telaSalvaguarda.magia.salvaguardaFalha}`
      : telaSalvaguarda.magia.salvaguardaFalha
    : null;
  // Truque Potente — mesmo padrão de `CombatTab.tsx`
  // (`textoSucessoSalvaguarda`): truque com dano + salvaguarda
  // bem-sucedida vira metade do dano, sem efeitos adicionais.
  const textoSucessoSalvaguarda =
    telaSalvaguarda && truquePotenteAtivo && truqueElegivelTruquePotente(telaSalvaguarda.magia) && telaSalvaguarda.danoRolado !== null
      ? `${Math.floor(telaSalvaguarda.danoRolado / 2)} de dano (metade) — sem efeitos adicionais`
      : (telaSalvaguarda?.magia.salvaguardaSucesso ?? null);

  const fmt = (n: number) => (n >= 0 ? `+${n}` : `${n}`);
  // Mesma CD de Repudiar Inimigos no Combate (`cdConjuracaoClasseAtual`
  // em `CombatTab.tsx`) — fórmula idêntica, reaproveitada aqui.
  const cdConjuracaoClasseAtual = modAcertoConjuracao !== null ? cdConjuracao(modAcertoConjuracao) : null;
  // CD pela classe/talento DONO da magia (multiclasse) — mesma
  // correção feita em `CombatTab.tsx`, ver `sdd/sdd-atributo-talento.md`.
  const cdSalvaguardaPorClasse = cdConjuracaoPorClasse(
    resumosPorClasse,
    telaSalvaguarda?.classeDonaDaMagia ?? null,
    cdConjuracaoClasseAtual,
    explicacaoCdConjuracao,
  );
  // Bloco do topo (ver sdd/sdd-atributo-talento.md): a fonte PRINCIPAL é a classe ATIVA quando
  // ela conjura; sem isso (sem classe conjuradora ativa, ex.: só talento), usa a 1ª fonte da
  // lista. Qualquer fonte extra (2ª classe real OU talento) vai pro grupo colapsável — pedido
  // explícito do Osmar: tratar as 2 igual, sem dar prioridade pra classe de verdade.
  const resumoPrincipal = resumosPorClasse.find((r) => r.classeNome === classeAtivaNome) ?? resumosPorClasse[0] ?? null;
  const resumosOutrosAtributos = resumoPrincipal ? resumosPorClasse.filter((r) => r !== resumoPrincipal) : [];
  function renderStatGridConjuracao(r: ResumoConjuracao, explicacaoAcerto: ExplicacaoCalculo | null, explicacaoCd: ExplicacaoCalculo | null) {
    return (
      <div className="stat-grid">
        <div className="box stat-box" style={{ cursor: 'default' }}>
          <div className="stat-name">
            MOD. DE CONJ.{' '}
            <InfoValor
              titulo="Modificador de conjuração"
              descricao={`É o modificador do seu atributo de conjuração (${r.atributoNome}). Serve de base pra CD e pro ataque mágico.`}
              explicacao={{
                linhas: [{ label: `mod. ${r.atributo}`, valor: fmt(r.modAtributo) }],
                total: { label: 'Modificador de Conjuração', valor: fmt(r.modAtributo) },
              }}
            />
          </div>
          <div className="stat-mod">{fmt(r.modAtributo)}</div>
          <div className="stat-val">{r.atributo}</div>
        </div>
        <div className="box stat-box" style={{ cursor: 'default' }}>
          <div className="stat-name">
            CD DA MAGIA{' '}
            {explicacaoCd && (
              <InfoValor
                titulo="CD da magia"
                descricao="É a dificuldade que o alvo precisa igualar ou superar na salvaguarda pra evitar (ou reduzir) o efeito das suas magias que exigem salvaguarda."
                explicacao={explicacaoCd}
              />
            )}
          </div>
          <div className="stat-mod">{r.cd}</div>
          <div className="stat-val">salvaguarda</div>
        </div>
        <div className="box stat-box" style={{ cursor: 'default' }}>
          <div className="stat-name">
            ATAQUE MÁGICO{' '}
            {explicacaoAcerto && (
              <InfoValor
                titulo="Modificador de ataque mágico"
                descricao="É o bônus que você soma ao d20 quando faz uma jogada de ataque com uma magia (ex.: Raio de Fogo). O total tem que igualar ou superar a CA do alvo."
                explicacao={explicacaoAcerto}
              />
            )}
          </div>
          <div className="stat-mod">{fmt(r.modAtaque)}</div>
          <div className="stat-val">acerto</div>
        </div>
      </div>
    );
  }

  return (
    <>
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
      {trocaTipoDanoMagiaPendente && (
        <EscolherEfeitoModal
          titulo="🎯 Qual tipo de dano foi dado?"
          opcoes={[
            { nome: 'Normal', texto: 'O tipo de dano normal da magia.' },
            {
              nome: tipoDanoTrocaTalentoSelvagem!,
              texto: 'Talento Selvagem: troca o tipo de dano (1x/turno) — efeito só narrativo.',
            },
          ]}
          onEscolher={(nomes) => {
            const continuar = trocaTipoDanoMagiaPendente.continuar;
            setTrocaTipoDanoMagiaPendente(null);
            const escolhido = nomes[0];
            continuar(escolhido === tipoDanoTrocaTalentoSelvagem ? `🎯 Tipo de dano: ${escolhido}.` : null);
          }}
          onFechar={() => {
            const continuar = trocaTipoDanoMagiaPendente.continuar;
            setTrocaTipoDanoMagiaPendente(null);
            continuar(null);
          }}
        />
      )}
      {escolhaMontaria && (
        <EscolherMontariaModal
          circuloUsado={escolhaMontaria.circuloUsado}
          onConfirmar={(nome, criaturaId, ajustes) => onAdicionarPet(nome, criaturaId, 'paladino-montaria-fiel', ajustes)}
          onFechar={() => setEscolhaMontaria(null)}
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
      {feedbackAcaoMagica && (
        <div
          style={{
            border: '1px dashed var(--accent)',
            borderRadius: 8,
            padding: 8,
            marginBottom: 'var(--space-2)',
            fontSize: 13,
          }}
          onClick={() => setFeedbackAcaoMagica(null)}
        >
          {feedbackAcaoMagica}
        </div>
      )}
      {resumoPrincipal && (
        <div style={{ marginBottom: 'var(--space-2)' }}>
          <div className="label" style={{ marginBottom: 4 }}>
            {resumoPrincipal.classeNome}
          </div>
          {renderStatGridConjuracao(resumoPrincipal.resumo, resumoPrincipal.explicacaoAcerto, resumoPrincipal.explicacaoCd ?? null)}
        </div>
      )}
      {resumosOutrosAtributos.length > 0 && (
        <>
          <div className={styles.grupoHeader} onClick={() => setOutrosAtributosExpandido(!outrosAtributosExpandido)}>
            <span>Outros atributos de conjuração ({resumosOutrosAtributos.length})</span>
            <span>{outrosAtributosExpandido ? '▾' : '▸'}</span>
          </div>
          {outrosAtributosExpandido &&
            resumosOutrosAtributos.map(({ classeNome, resumo: r, explicacaoAcerto, explicacaoCd }) => (
              <div key={classeNome} style={{ marginBottom: 'var(--space-2)' }}>
                <div className="label" style={{ marginBottom: 4 }}>
                  {classeNome}
                </div>
                {renderStatGridConjuracao(r, explicacaoAcerto, explicacaoCd ?? null)}
              </div>
            ))}
        </>
      )}

      {desvantagemForcaDestreza && (
        <div className="label" style={{ color: 'var(--danger)', marginBottom: 10 }}>
          🚫 Armadura equipada sem treinamento — conjuração bloqueada até trocar ou tirar a armadura.
        </div>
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

      {espacos.length > 0 && (
        <>
          <div className={styles.grupoHeader} onClick={() => setEspacosExpandido(!espacosExpandido)}>
            <span>Espaços de Magia</span>
            <span>{espacosExpandido ? '▾' : '▸'}</span>
          </div>
          {espacosExpandido && (
            <>
              <div className="label" style={{ margin: '0 0 var(--space-2)' }}>
                {avisoRecuperacao}
              </div>
              {espacos.map((espaco, i) => {
                const gasto = espacosGastosPorCirculo[espaco.circulo] ?? 0;
                return (
                  <div key={espaco.circulo} className={styles.espacoRow} style={i === 0 ? { borderTop: 'none' } : undefined}>
                    <span>{espaco.circulo}º círculo</span>
                    <TickPips total={espaco.maximo} usados={gasto} tamanho="lg" cor={corDoRecursoDaClasse(classeAtivaNome)} />
                  </div>
                );
              })}
            </>
          )}
        </>
      )}

      {/* Ponte de Magia de Pacto (SDD Multiclasse) — o pool da OUTRA
          classe conjuradora, que já pode ser gasto pra qualquer magia
          preparada (ver EscolherCirculoShell). Mostrado junto do pool
          principal (não escondido atrás do pill) — Entrega 5b do foco
          de Multiclasse, confirmado no Livro do Jogador (Cap. 2,
          Multiclasse "Magia de Pacto"): os 2 pools coexistem de
          verdade, o jogador precisa ver os 2 pra decidir qual gastar. */}
      {ponte && ponte.espacos.length > 0 && (
        <>
          <div className={styles.grupoHeader} onClick={() => setPontEspacosExpandido(!pontEspacosExpandido)}>
            <span>Espaços de Magia — {ponte.classeNome}</span>
            <span>{pontEspacosExpandido ? '▾' : '▸'}</span>
          </div>
          {pontEspacosExpandido && (
            <>
              <div className="label" style={{ margin: '0 0 var(--space-2)' }}>
                {ponte.classeNome === 'Bruxo' ? 'Recupera no Descanso Curto ou Longo.' : 'Recupera no Descanso Longo.'}
              </div>
              {ponte.espacos.map((espaco, i) => {
                const gasto = ponte.espacosGastosPorCirculo[espaco.circulo] ?? 0;
                return (
                  <div key={espaco.circulo} className={styles.espacoRow} style={i === 0 ? { borderTop: 'none' } : undefined}>
                    <span>{espaco.circulo}º círculo</span>
                    <TickPips total={espaco.maximo} usados={gasto} tamanho="lg" cor={corDoRecursoDaClasse(ponte.classeNome)} />
                  </div>
                );
              })}
            </>
          )}
        </>
      )}

      {astuciaMagicaDisponivel && (
        <div
          className={`${styles.reconjurarBtn} ${astuciaMagicaGasta || astuciaMagicaRecupera <= 0 ? styles.reconjurarBtnGasto : ''}`}
          onClick={onUsarAstuciaMagica}
        >
          🔮{' '}
          {astuciaMagicaGasta
            ? 'Astúcia Mágica já usada — disponível de novo após Descanso Longo'
            : astuciaMagicaRecupera > 0
              ? `Astúcia Mágica — rito de 1 minuto, recupera ${astuciaMagicaRecupera} espaço${astuciaMagicaRecupera > 1 ? 's' : ''} de Pacto`
              : 'Astúcia Mágica — nenhum espaço de Pacto gasto pra recuperar agora'}
        </div>
      )}

      {contatarPatronoDisponivel && contatoExtraplanar && (
        <>
          <div className="section-title">Contatar Patrono</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Sempre preparada — conjurável de graça 1x por Descanso Longo, com sucesso automático na salvaguarda.
          </div>
          <div className={styles.spellRowComPill}>
            <div className={styles.spellRowComPillLinha1}>
              <div className={styles.spellName}>
                <MagiaComDescricao magia={contatoExtraplanar} /> {iconesMagia(contatoExtraplanar)}
              </div>
              <div
                className={`${styles.usarBtn} ${contatarPatronoGasto ? styles.usarBtnDesabilitado : ''}`}
                onClick={onUsarContatarPatrono}
              >
                {contatarPatronoGasto ? 'Usada' : 'Usar de graça'}
              </div>
            </div>
            <div className={styles.spellRowComPillLinha2}>
              <PillsMagia magia={contatoExtraplanar} preferencias={preferenciasPillsMagia} />
            </div>
          </div>
        </>
      )}

      {arcanaMisticaEscolhidas.length > 0 && (
        <>
          <div className="section-title">Arcana Mística</div>
          <div className="label" style={{ marginBottom: 4 }}>
            1 magia por círculo, cada uma conjurável de graça 1x por Descanso Longo (usos independentes entre si).
          </div>
          {arcanaMisticaEscolhidas.map(({ circulo, magia }) => {
            const gasta = arcanaMisticaGastos.includes(circulo);
            return (
              <div key={circulo} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={magia} /> {iconesMagia(magia)}
                  </div>
                  <div
                    className={`${styles.usarBtn} ${gasta ? styles.usarBtnDesabilitado : ''}`}
                    onClick={() => onUsarArcanaMistica(circulo)}
                  >
                    {gasta ? 'Usada' : 'Usar de graça'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={magia} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {magiasGratisConcedidas.length > 0 && (
        <>
          <div className="section-title">Magias das Invocações</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Concedidas de graça pelas Invocações Místicas — não gastam Espaço de Pacto.
          </div>
          {magiasGratisConcedidas.map((item) => {
            const jaGasta = item.recarga === 'descansoLongo' && magiasGratisGastas.includes(item.invocacaoId);
            return (
              <div key={item.invocacaoId} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={item.magia} /> {iconesMagia(item.magia)}
                    <div style={{ color: 'var(--text-faint)', fontSize: 11 }}>
                      {item.invocacaoNome}
                      {item.pvTemporarioConcedido !== null && ` · +${item.pvTemporarioConcedido} PV Temp`}
                    </div>
                  </div>
                  {item.recarga === 'ilimitado' && item.pvTemporarioConcedido === null ? (
                    <span className="tag">sem custo</span>
                  ) : (
                    <div
                      className={`${styles.usarBtn} ${jaGasta ? styles.usarBtnDesabilitado : ''}`}
                      onClick={() => usarMagiaGratis(item)}
                    >
                      {jaGasta ? 'Usada' : 'Usar de graça'}
                    </div>
                  )}
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={item.magia} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {temPactoDaLamina && (
        <>
          <div className="section-title">Pacto da Lâmina</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Como Ação Bônus, vincula uma arma Simples ou Marcial — o ataque com ela usa Carisma, não Força/Destreza.
            Aparece automaticamente na Mão Principal (aba Mochila) e no "Atacar" do Combat.
          </div>
          {armaDePactoAtual ? (
            <div className={styles.reconjurarBtn} onClick={onDesvincularArmaDePacto}>
              🗡️ Arma de Pacto: {armaDePactoAtual.nome} — toque pra desvincular
            </div>
          ) : (
            <>
              <select
                className={styles.selectArma}
                value={armaDePactoEscolhida}
                onChange={(e) => setArmaDePactoEscolhida(e.target.value)}
              >
                <option value="">Escolha a arma...</option>
                <optgroup label="Armas Simples">
                  {armasSimples.map((a) => (
                    <option key={a.id} value={a.nome}>
                      {a.nome} ({a.dano})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Armas Marciais">
                  {armasMarciais.map((a) => (
                    <option key={a.id} value={a.nome}>
                      {a.nome} ({a.dano})
                    </option>
                  ))}
                </optgroup>
              </select>
              <div
                className={`${styles.reconjurarBtn} ${!armaDePactoEscolhida ? styles.reconjurarBtnGasto : ''}`}
                onClick={() => {
                  if (!armaDePactoEscolhida) return;
                  onVincularArmaDePacto(armaDePactoEscolhida);
                  setArmaDePactoEscolhida('');
                }}
              >
                🗡️ Vincular arma de pacto
              </div>
            </>
          )}
        </>
      )}

      {(truquesComClasse.length > 0 || deficitsTruques.length > 0) && (
        <>
          <div className={styles.grupoHeader} onClick={() => setTruquesExpandido(!truquesExpandido)}>
            <span>Truques</span>
            <span>{truquesExpandido ? '▾' : '▸'}</span>
          </div>
          {truquesExpandido && (
            <>
              {deficitsTruques.map(({ classeNome, faltam }) => (
                <div key={classeNome} className={styles.avisoFaltando} onClick={() => onCompletarTruques(classeNome)}>
                  ⚠️ Faltam {faltam} truque{faltam > 1 ? 's' : ''} de {classeNome} pro nível dela — toque pra escolher
                </div>
              ))}
              {truquesComClasse.map(({ magia: m, classe: classeDoItem }) => {
                const temAcao = usarMagiaTemAcaoAutomatizada(m);
                return (
                  <div key={`${m.id}-${classeDoItem}`} className={styles.spellRowComPill}>
                    <div className={styles.spellRowComPillLinha1}>
                      <div className={styles.spellName}>
                        <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                      </div>
                      <div
                        className={`${styles.usarBtn} ${temAcao ? '' : styles.usarBtnPendencia}`}
                        onClick={() => temAcao && usarMagia(m, classeDoItem)}
                      >
                        {temAcao ? 'Usar' : 'Usar (pendência)'}
                      </div>
                    </div>
                    <div className={styles.spellRowComPillLinha2}>
                      <PillsMagia magia={m} classe={classeDoItem} resumosPorClasse={resumosPorClasse} preferencias={preferenciasPillsMagia} />
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </>
      )}

      {descobertasMagicas.length > 0 && (
        <>
          <div className="section-title">Descobertas Mágicas</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Colégio do Conhecimento — sempre preparadas, não contam na conta de Magias Preparadas.
          </div>
          {descobertasMagicas.map((m) => {
            const semEspaco = m.circulo > 0 && opcoesGastoComPonte(m.circulo, classeAtivaNome, espacos, espacosGastosPorCirculo, ponte).length === 0;
            const temAcao = usarMagiaTemAcaoAutomatizada(m);
            return (
              <div key={m.id} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                  </div>
                  <div
                    className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : semEspaco ? styles.usarBtnDesabilitado : ''}`}
                    onClick={() => temAcao && usarMagia(m, 'Bardo')}
                  >
                    {temAcao ? 'Usar' : 'Usar (pendência)'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {pactoDoInfero.length > 0 && (
        <>
          <div className="section-title">Magias de Pacto do Ínfero</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Patrono Ínfero — sempre preparadas, não contam na conta de Magias Preparadas.
          </div>
          {pactoDoInfero.map((m) => {
            const semEspaco = m.circulo > 0 && opcoesGastoComPonte(m.circulo, classeAtivaNome, espacos, espacosGastosPorCirculo, ponte).length === 0;
            const temAcao = usarMagiaTemAcaoAutomatizada(m);
            return (
              <div key={m.id} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                  </div>
                  <div
                    className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : semEspaco ? styles.usarBtnDesabilitado : ''}`}
                    onClick={() => temAcao && usarMagia(m, 'Bruxo')}
                  >
                    {temAcao ? 'Usar' : 'Usar (pendência)'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {juramentoDaDevocao.length > 0 && (
        <>
          <div className="section-title">Magias do Juramento da Devoção</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Juramento da Devoção — sempre preparadas, não contam na conta de Magias Preparadas.
          </div>
          {juramentoDaDevocao.map((m) => {
            const semEspaco = m.circulo > 0 && opcoesGastoComPonte(m.circulo, classeAtivaNome, espacos, espacosGastosPorCirculo, ponte).length === 0;
            const temAcao = usarMagiaTemAcaoAutomatizada(m);
            return (
              <div key={m.id} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                  </div>
                  <div
                    className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : semEspaco ? styles.usarBtnDesabilitado : ''}`}
                    onClick={() => temAcao && usarMagia(m, 'Paladino')}
                  >
                    {temAcao ? 'Usar' : 'Usar (pendência)'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {psicinetico.length > 0 && (
        <>
          <div className="section-title">Magias do Psicinético</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Psicinético — sempre preparadas, não contam na conta de Magias Preparadas.
          </div>
          {psicinetico.map((m) => {
            const semEspaco = m.circulo > 0 && opcoesGastoComPonte(m.circulo, classeAtivaNome, espacos, espacosGastosPorCirculo, ponte).length === 0;
            const temAcao = usarMagiaTemAcaoAutomatizada(m);
            return (
              <div key={m.id} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                  </div>
                  <div
                    className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : semEspaco ? styles.usarBtnDesabilitado : ''}`}
                    onClick={() => temAcao && usarMagia(m, 'Psiônico')}
                  >
                    {temAcao ? 'Usar' : 'Usar (pendência)'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {magiasFixasClassePreparadas.length > 0 && (
        <>
          <div className="section-title">Magias de Classe Sempre Preparadas</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Concedidas por característica de classe — não contam na conta de Magias Preparadas. Cada uma tem um
            número limitado de conjurações grátis (sem gastar espaço) por Descanso Longo; ao escolher o círculo, a
            opção grátis aparece separada das opções de espaço normal.
          </div>
          {magiasFixasClassePreparadas.map((m) => {
            const semEspaco =
              m.circulo > 0 &&
              opcoesGastoComPonte(
                m.circulo,
                classeAtivaNome,
                espacos,
                espacosGastosPorCirculo,
                ponte,
                circuloGratisMagiaFixaDeClasse(m.nome, m.circulo, magiasFixasClasseAtuais, magiasFixasClasseGastas),
              ).length === 0;
            const temAcao = usarMagiaTemAcaoAutomatizada(m);
            return (
              <div key={m.id} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                  </div>
                  <div
                    className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : semEspaco ? styles.usarBtnDesabilitado : ''}`}
                    onClick={() => temAcao && usarMagia(m, magiasFixasClasseNomeConcedente)}
                  >
                    {temAcao ? 'Usar' : 'Usar (pendência)'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={m} classe={magiasFixasClasseNomeConcedente} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {usosCanalizarMaximo > 0 && (
        <>
          <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>Canalizar Divindade</span>
            <TickPips total={usosCanalizarMaximo} usados={usosCanalizarMaximo - usosCanalizarRestantes} />
          </div>
          <div className="label" style={{ marginBottom: 4 }}>
            Usável daqui ou do Combate — mesmo banco de usos, recupera 1 no Descanso Curto, todos no Longo.
          </div>
          <div className={styles.spellRowComPill}>
            <div className={styles.spellRowComPillLinha1}>
              <div className={styles.spellName}>🙏 Sentido Divino</div>
              <div
                className={`${styles.usarBtn} ${usosCanalizarRestantes <= 0 ? styles.usarBtnDesabilitado : ''}`}
                onClick={() => usosCanalizarRestantes > 0 && usarSentidoDivino()}
              >
                Usar
              </div>
            </div>
          </div>
          {temRepudiarInimigos && (
            <div className={styles.spellRowComPill}>
              <div className={styles.spellRowComPillLinha1}>
                <div className={styles.spellName}>😱 Repudiar Inimigos</div>
                <div
                  className={`${styles.usarBtn} ${usosCanalizarRestantes <= 0 ? styles.usarBtnDesabilitado : ''}`}
                  onClick={() => usosCanalizarRestantes > 0 && usarRepudiarInimigos()}
                >
                  Usar
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {temSussurradorMentalAtivo && (
        <>
          <div className="section-title">Sussurrador Mental</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Usável daqui ou do Combate — mesmo banco de usos, recupera no Descanso Curto ou Longo.
          </div>
          <div className={styles.spellRowComPill}>
            <div className={styles.spellRowComPillLinha1}>
              <div className={styles.spellName}>🧠 Telepatia Limitada</div>
              <div
                className={`${styles.usarBtn} ${sussurradorMentalGasto ? styles.usarBtnDesabilitado : ''}`}
                onClick={() => !sussurradorMentalGasto && usarSussurradorMental()}
              >
                Usar
              </div>
            </div>
          </div>
        </>
      )}

      {magiasEspecie.length > 0 && (
        <>
          <div className="section-title">Magias da Espécie</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Concedidas pela espécie — sempre preparadas, não contam na conta de Magias Preparadas.
          </div>
          {magiasEspecie.map((m) => {
            const semEspaco = m.circulo > 0 && opcoesGastoComPonte(m.circulo, classeAtivaNome, espacos, espacosGastosPorCirculo, ponte).length === 0;
            const temAcao = usarMagiaTemAcaoAutomatizada(m);
            return (
              <div key={m.id} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                  </div>
                  <div
                    className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : semEspaco ? styles.usarBtnDesabilitado : ''}`}
                    onClick={() => temAcao && usarMagia(m)}
                  >
                    {temAcao ? 'Usar' : 'Usar (pendência)'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {magiasSubclasse.length > 0 && (
        <>
          <div className="section-title">Magias de Classe e Subclasse</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Concedidas pela classe ou pela subclasse — sempre disponíveis, não contam na conta de Magias Preparadas.
          </div>
          {magiasSubclasse.map((m) => {
            const semEspaco =
              m.circulo > 0 &&
              opcoesGastoComPonte(
                m.circulo,
                classeAtivaNome,
                espacos,
                espacosGastosPorCirculo,
                ponte,
                circuloGratisTelecineseIntensificada(m.nome, m.circulo, telecineseIntensificada.disponivel, telecineseIntensificada.dadosRestantes),
              ).length === 0;
            const temAcao = usarMagiaTemAcaoAutomatizada(m);
            return (
              <div key={m.id} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                  </div>
                  <div
                    className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : semEspaco ? styles.usarBtnDesabilitado : ''}`}
                    onClick={() => temAcao && usarMagia(m)}
                  >
                    {temAcao ? 'Usar' : 'Usar (pendência)'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {magiasTalentoOrigem.length > 0 && (
        <>
          <div className="section-title">Magias do Talento de Origem</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Iniciado em Magia — sempre preparadas, não contam na conta de Magias Preparadas.
          </div>
          {magiasTalentoOrigem.map((m) => {
            const semEspaco = m.circulo > 0 && opcoesGastoComPonte(m.circulo, classeAtivaNome, espacos, espacosGastosPorCirculo, ponte).length === 0;
            const temAcao = usarMagiaTemAcaoAutomatizada(m);
            return (
              <div key={m.id} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                  </div>
                  <div
                    className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : semEspaco ? styles.usarBtnDesabilitado : ''}`}
                    onClick={() => temAcao && usarMagia(m)}
                  >
                    {temAcao ? 'Usar' : 'Usar (pendência)'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {magiasTalentoGeral.length > 0 && (
        <>
          <div className="section-title">Magias de Talentos Gerais</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Sempre preparadas, não contam na conta de Magias Preparadas.
            {ritualRapidoDisponivel &&
              ' Botão roxo "Grátis" = usa o Ritual Rápido (1 uso compartilhado); "Usar" continua gastando Espaço normal.'}
          </div>
          {magiasTalentoGeral.map((m) => {
            const semEspaco = m.circulo > 0 && opcoesGastoComPonte(m.circulo, classeAtivaNome, espacos, espacosGastosPorCirculo, ponte).length === 0;
            const temAcao = usarMagiaTemAcaoAutomatizada(m);
            // Elegível pro pool do Ritual Rápido (Conjurador Ritualista) —
            // só as magias com tag Ritual, e só quando o personagem tem
            // o talento. Mostra os DOIS botões lado a lado: "Grátis"
            // ativa o Ritual Rápido (1 uso compartilhado, ver
            // `onUsarRitualRapido`); "Usar" continua conjurando normal
            // gastando Espaço — quem tem Espaço sobrando (ex.: um
            // conjurador de verdade com esse talento, não só um
            // Guerreiro) não fica travado depois de gastar o grátis.
            const elegivelRitualRapido = ritualRapidoDisponivel && m.tempoConjuracao?.includes('Ritual');
            return (
              <div key={m.id} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                  </div>
                  {elegivelRitualRapido ? (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <div
                        className={`${styles.usarBtn} ${styles.usarBtnRitual} ${ritualRapidoGasto ? styles.usarBtnDesabilitado : ''}`}
                        style={{ minWidth: 0, padding: '0 var(--space-2)' }}
                        onClick={() => !ritualRapidoGasto && onUsarRitualRapido()}
                      >
                        {ritualRapidoGasto ? 'Usada' : 'Grátis'}
                      </div>
                      <div
                        className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : semEspaco ? styles.usarBtnDesabilitado : ''}`}
                        style={{ minWidth: 0, padding: '0 var(--space-2)' }}
                        onClick={() => temAcao && usarMagia(m)}
                      >
                        {temAcao ? 'Usar' : 'Pendência'}
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : semEspaco ? styles.usarBtnDesabilitado : ''}`}
                      onClick={() => temAcao && usarMagia(m)}
                    >
                      {temAcao ? 'Usar' : 'Usar (pendência)'}
                    </div>
                  )}
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {ritualRapidoDisponivel && (
        <>
          <div className="section-title">Ritual Rápido</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Conjure 1 das suas Magias Rituais no tempo normal (não o de Ritual), sem gastar Espaço — 1 uso
            COMPARTILHADO entre todas elas, 1x por Descanso Longo.
          </div>
          <div
            className={`${styles.reconjurarBtn} ${ritualRapidoGasto ? styles.reconjurarBtnGasto : ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}
            onClick={onUsarRitualRapido}
          >
            <span>🔮 {ritualRapidoGasto ? 'Ritual Rápido já usado — disponível de novo após Descanso Longo' : 'Usar Ritual Rápido'}</span>
            <TickPips total={1} usados={ritualRapidoGasto ? 1 : 0} tamanho="sm" variante="especial" />
          </div>
        </>
      )}

      {magiasGratisTalentoGeral.length > 0 && (
        <>
          <div className="section-title">Magias Grátis de Talentos Gerais</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Conjuráveis sem gastar Espaço de Magia, 1x por Descanso Longo (ou com espaço depois disso).
          </div>
          {magiasGratisTalentoGeral.map((item) => {
            const jaGasta = item.recarga === 'descansoLongo' && magiasGratisGastas.includes(`talento:${item.talentoId}:${item.magia.nome}`);
            return (
              <div key={`${item.talentoId}-${item.magia.nome}`} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={item.magia} /> {iconesMagia(item.magia)}
                    <div style={{ color: 'var(--text-faint)', fontSize: 11 }}>{item.talentoNome}</div>
                  </div>
                  <div
                    className={`${styles.usarBtn} ${jaGasta ? styles.usarBtnDesabilitado : ''}`}
                    onClick={() => onUsarMagiaGratisTalentoGeral(item)}
                  >
                    {jaGasta ? 'Usada' : 'Usar de graça'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={item.magia} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {temPactoDoTomo && (
        <>
          <div className="section-title">Livro das Sombras</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Pacto do Tomo — sempre preparadas enquanto o livro existir, não contam na conta de Magias Preparadas. A
            escolha pode ser refeita a cada Descanso Curto ou Longo.
          </div>
          <div
            className={`${styles.reconjurarBtn} ${livroDasSombrasGasto ? styles.reconjurarBtnGasto : ''}`}
            onClick={onReconjurarLivro}
          >
            🔮{' '}
            {livroDasSombrasGasto
              ? 'Livro já reconjurado — disponível de novo após Descanso Curto ou Longo'
              : 'Reconjurar o Livro das Sombras — toque pra escolher'}
          </div>
          {livroDasSombras.map((m) => {
            const semEspaco = m.circulo > 0 && opcoesGastoComPonte(m.circulo, classeAtivaNome, espacos, espacosGastosPorCirculo, ponte).length === 0;
            const temAcao = usarMagiaTemAcaoAutomatizada(m);
            return (
              <div key={m.id} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                  </div>
                  <div
                    className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : semEspaco ? styles.usarBtnDesabilitado : ''}`}
                    onClick={() => temAcao && usarMagia(m, 'Bruxo')}
                  >
                    {temAcao ? 'Usar' : 'Usar (pendência)'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {memorizarMagiaDisponivel && (
        <div
          className={`${styles.reconjurarBtn} ${memorizarMagiaGasta ? styles.reconjurarBtnGasto : ''}`}
          onClick={() => !memorizarMagiaGasta && onMemorizarMagia()}
        >
          🧠{' '}
          {memorizarMagiaGasta
            ? 'Memorizar Magia já usada — disponível de novo após Descanso Curto ou Longo'
            : 'Memorizar Magia — trocar 1 magia preparada por outra do Livro de Magias'}
        </div>
      )}

      {(preparadasComClasse.length > 0 || deficitsMagiasPreparadas.length > 0) && (
        <>
          <div className={styles.grupoHeader} onClick={() => setMagiasPreparadasExpandido(!magiasPreparadasExpandido)}>
            <span>Magias Preparadas</span>
            <span>{magiasPreparadasExpandido ? '▾' : '▸'}</span>
          </div>
          {magiasPreparadasExpandido && (
            <>
              {deficitsMagiasPreparadas.map(({ classeNome, faltam }) => (
                <div key={classeNome} className={styles.avisoFaltando} onClick={() => onCompletarMagiasPreparadas(classeNome)}>
                  ⚠️ Faltam {faltam} magia{faltam > 1 ? 's' : ''} preparada{faltam > 1 ? 's' : ''} de {classeNome} — toque pra escolher
                </div>
              ))}
              {preparadasComClasse.map(({ magia: m, classe: classeDoItem }) => {
                const semEspaco =
                  opcoesGastoComPonte(
                    m.circulo,
                    classeAtivaNome,
                    espacos,
                    espacosGastosPorCirculo,
                    ponte,
                    circuloGratisMaestria(m.nome, maestriaDeMagiasAtuais) ??
                      circuloGratisAssinatura(m.nome, assinaturaMagicaAtuais, assinaturaMagicaGastas) ??
                      circuloGratisMagiaFixaDeClasse(m.nome, m.circulo, magiasFixasClasseAtuais, magiasFixasClasseGastas),
                  ).length === 0;
                return (
                  <div key={`${m.id}-${classeDoItem}`} className={styles.spellRowComPill}>
                    <div className={styles.spellRowComPillLinha1}>
                      <div className={styles.spellName}>
                        <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                      </div>
                      <div
                        className={`${styles.usarBtn} ${semEspaco ? styles.usarBtnDesabilitado : ''}`}
                        onClick={() => usarMagia(m, classeDoItem)}
                      >
                        Usar
                      </div>
                    </div>
                    <div className={styles.spellRowComPillLinha2}>
                      <PillsMagia magia={m} classe={classeDoItem} resumosPorClasse={resumosPorClasse} preferencias={preferenciasPillsMagia} />
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </>
      )}

      {livroDeMagias.length > 0 && (
        <>
          <div className={styles.grupoHeader} onClick={() => setLivroDeMagiasExpandido(!livroDeMagiasExpandido)}>
            <span>Livro de Magias</span>
            <span>{livroDeMagiasExpandido ? '▾' : '▸'}</span>
          </div>
          {livroDeMagiasExpandido && (
            <>
              <div className="label" style={{ marginBottom: 4 }}>
                Todas as magias do seu grimório — só as marcadas "preparada" podem ser conjuradas agora (aba Magias
                Preparadas, acima). Muda a lista de preparadas ao completar um Descanso Longo.
              </div>
              {livroDeMagias.map((m) => {
                const preparada = nomesMagiasPreparadas.includes(m.nome);
                return (
                  <div key={m.id} className={styles.spellRowComPill}>
                    <div className={styles.spellRowComPillLinha1}>
                      <div className={styles.spellName}>
                        <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                      </div>
                      {preparada ? (
                        <span className="tag">preparada</span>
                      ) : (
                        <span style={{ color: 'var(--text-faint)', fontSize: 11 }}>não preparada</span>
                      )}
                    </div>
                    <div className={styles.spellRowComPillLinha2}>
                      <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
                    </div>
                  </div>
                );
              })}
            </>
          )}
          <div
            className="btn"
            style={{ marginTop: 6, textAlign: 'center' }}
            onClick={() => setTelaCopiarMagia(true)}
          >
            📜 Copiar Magia
          </div>
        </>
      )}

      {adeptoDeRitualDisponivel && magiasRituaisDoLivro.length > 0 && (
        <>
          <div className="section-title">Adepto de Ritual</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Magias do seu Livro de Magias com marcador Ritual — conjure sem gastar Espaço de Magia e sem precisar
            delas preparadas. Ilimitado (só o custo narrativo de +10min de Ritual).
          </div>
          {magiasRituaisDoLivro.map((m) => (
            <div key={m.id} className={styles.spellRowComPill}>
              <div className={styles.spellRowComPillLinha1}>
                <div className={styles.spellName}>
                  <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                </div>
                <div className={`${styles.usarBtn} ${styles.usarBtnRitual}`} onClick={() => usarMagiaRitual(m)}>
                  🔮 Ritual
                </div>
              </div>
              <div className={styles.spellRowComPillLinha2}>
                <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
              </div>
            </div>
          ))}
        </>
      )}

      {maestriaDeMagiasDisponivel && magiasMaestriaDoLivro.length > 0 && (
        <>
          <div className="section-title">Maestria de Magias</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Sempre preparadas, não contam na conta de Magias Preparadas — conjuram no círculo delas sem gastar
            Espaço ("Conjurar Grátis" na tela de círculo); num círculo maior, gasta Espaço normal.
          </div>
          {magiasMaestriaDoLivro.map((m) => {
            const temAcao = usarMagiaTemAcaoAutomatizada(m);
            return (
              <div key={m.id} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                  </div>
                  <div
                    className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : ''}`}
                    onClick={() => temAcao && usarMagia(m, 'Mago')}
                  >
                    {temAcao ? 'Usar' : 'Usar (pendência)'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {assinaturaMagicaDisponivel && magiasAssinaturaDoLivro.length > 0 && (
        <>
          <div className="section-title">Assinatura Mágica</div>
          <div className="label" style={{ marginBottom: 4 }}>
            Sempre preparadas, não contam na conta de Magias Preparadas — cada uma conjura no 3º círculo sem gastar
            Espaço 1x até o próximo Descanso Curto ou Longo ("Conjurar Grátis" na tela de círculo); depois disso, ou
            num círculo maior, gasta Espaço normal.
          </div>
          {magiasAssinaturaDoLivro.map((m) => {
            const temAcao = usarMagiaTemAcaoAutomatizada(m);
            const gasta = assinaturaMagicaGastas.includes(m.nome);
            return (
              <div key={m.id} className={styles.spellRowComPill}>
                <div className={styles.spellRowComPillLinha1}>
                  <div className={styles.spellName}>
                    <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                    {gasta && <span style={{ color: 'var(--text-faint)', fontSize: 11 }}> · já usada de graça</span>}
                  </div>
                  <div
                    className={`${styles.usarBtn} ${!temAcao ? styles.usarBtnPendencia : ''}`}
                    onClick={() => temAcao && usarMagia(m, 'Mago')}
                  >
                    {temAcao ? 'Usar' : 'Usar (pendência)'}
                  </div>
                </div>
                <div className={styles.spellRowComPillLinha2}>
                  <PillsMagia magia={m} preferencias={preferenciasPillsMagia} />
                </div>
              </div>
            );
          })}
        </>
      )}

      <div className="label" style={{ marginTop: 8 }}>
        Usar aqui gasta o espaço de magia de verdade (com upcast, igual a aba Combat) — útil pra conjurar fora do
        seu turno, no meio da campanha.
      </div>
    </>
  );
}
