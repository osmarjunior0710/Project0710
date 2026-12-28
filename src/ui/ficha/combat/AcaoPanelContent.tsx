import { useState } from 'react';
import { acoesBase, type AcaoBase, type AtaqueInfo } from '../../../data/exampleCombat';
import type { ExplicacaoCalculo } from '../../../core/calculoPersonagem';
import type { Magia } from '../../../data/rulesets/dnd2024/magias';
import type { AtaqueResolvido } from '../../../core/ataque';
import type { EspacoDeMagiaAtivo, PoolDePonte, MagiaComClasseOpcional } from '../../../core/magiasPersonagem';
import type { PreferenciasPillsMagia } from '../../../core/preferenciasPillsMagia';
import type { MagiaFixaDeClasse } from '../../../core/magiasFixasDeClasse';
import { resolverVantagem, fmtMod, type PericiaFinal } from '../../../core/calculoPersonagem';
import type { ResumoConjuracaoPorClasse } from '../../../core/magiasPersonagem';
import { danoComCritico, dadoExtraPerfurador } from '../../../core/danoCritico';
import { rotuloDosExtras, type DadoExtraDano, type EfeitoAoAcertar } from '../../../core/efeitosAoAcertar';
import { useRoll } from '../../roll/RollContext';
import { useUsarMagiaPainel } from './useUsarMagiaPainel';
import TickPips from '../../components/TickPips';
import type { LadosDado } from '../../roll/RollContext';
import { CUSTO_FOCO_EXPLOSAO_ELEMENTAL } from '../../../core/explosaoElemental';
import type { DisciplinaPosConjuracaoPendente } from '../../../core/conjurarMagia';
import { corDoRecursoDaClasse } from '../../../core/corRecursoClasse';
import type { PedidoEscolhaDeEfeito } from '../../components/EscolherEfeitoModal';
import { bonusTesteTalentoSelvagem } from '../../../core/talentosSelvagens';
import styles from './PanelRows.module.css';
import GruposDoPainel, { type BlocoPainel } from './GruposDoPainel';

/** Pedido de "efeitos ao acertar" (lista + fila, ver `core/efeitosAoAcertar.ts`). `rolarDano` rola o dano
 * com os dados extras da fase 'dano' (ex.: Ápice) e chama `aoFecharDano` quando o popup de dano fecha. */
export interface PedidoEfeitosAoAcertar {
  efeitos: EfeitoAoAcertar[];
  critico: boolean;
  rolarDano: (extras: DadoExtraDano<LadosDado>[], aoFecharDano: () => void) => void;
  aoFinalizar?: () => void;
}

interface AcaoPanelContentProps {
  /** Efeitos "ao acertar" elegíveis pra esse ataque (lista antes do dano + fila depois). Vazio = fluxo
   * antigo (botões no popup de dano). `desarmado` libera os efeitos do Ataque Desarmado. */
  efeitosAoAcertar: (
    ataque: AtaqueInfo,
    desarmado: boolean,
    vantagem: 'vantagem' | 'desvantagem' | null,
  ) => EfeitoAoAcertar[];
  onPedirEfeitosAoAcertar: (pedido: PedidoEfeitosAoAcertar) => void;
  /** `SidePanel.open` do drawer — ver comentário em
   * `useUsarMagiaPainel.tsx` (reseta o picker de "Usar Magia" ao
   * fechar pela borda/backdrop, não só pelo "← Voltar" dele mesmo). */
  aberto: boolean;
  /** `true` = Armadura equipada sem treinamento — Desvantagem em
   * qualquer ataque com arma/desarmado (SDD "Penalidades por Falta de
   * Proficiência", ver `core/proficienciaArmadura.ts`). Ataque com
   * magia (`modAcertoConjuracao`) não é afetado — usa o atributo de
   * conjuração, não Força/Destreza. */
  desvantagemForcaDestreza: boolean;
  /** Mira Firme (Ladino): `true` = essa jogada de ataque tem Vantagem por ela; chamar já gasta. */
  consumirMiraFirme: () => boolean;
  /** Mesma lista da aba Atributos — usada pelas Ações genéricas do
   * Cap. 1 que têm `periciasTeste` (`data/exampleCombat.ts`), pra
   * rolar de verdade em vez de só mostrar texto. */
  pericias: PericiaFinal[];
  /** Mesmo campo de `AtributosTab.tsx` — Desvantagem de Furtividade
   * imposta pela armadura equipada, independente de treinamento. */
  desvantagemFurtividadeArmadura: string | null;
  onEscolher: (nome: string, desc: string) => void;
  /** Magia com `ataqueOuSalvaguarda` de tipo salvaguarda — abre o Modal
   * de Salvaguarda (CD + atributo + sucesso/falha), que vive em
   * CombatTab (persiste depois do painel fechar). `circuloUsado` é
   * pro upcast (igual `conjurarMagia` já calcula). */
  onAbrirSalvaguarda: (magia: Magia, circuloUsado: number, avisoDisciplina?: string | null, classeDonaDaMagia?: string | null) => void;
  gastarSlotCirculo: (circulo: number, classeNome: string) => boolean;
  /** Aplica cura direto no PV do personagem ("Me curar", ver
   * `RollDadosOptions.confirmarAlvoCura`) — usado só por Mãos
   * Curativas (Aasimar), sem o efeito visual de Cura (esse é só pra
   * magia, ver `onCuraDeMagiaAplicada` abaixo — pedido do Osmar). */
  onAlterarPv: (delta: number) => void;
  /** Abre a tela de escolha "Rolar Dano vs. Sobrecarga" — vive em
   * `CombatTab.tsx` (mesmo padrão de `onAbrirSalvaguarda`), NUNCA
   * renderizada aqui dentro (ver `useUsarMagiaPainel.tsx` pro motivo:
   * `SidePanel` usa `transform`, que quebra `position: fixed`). `null`
   * fecha a tela. */
  onAbrirEscolhaSobrecarga: (
    dados: { nomeMagia: string; danoMaximo: number; aoRolarNormal: () => void; aoUsarSobrecarga: () => void } | null,
  ) => void;
  /** Convocar Montaria (Paladino) — ver `useUsarMagiaPainel.tsx`. */
  onAbrirEscolhaDeMontaria: (circuloUsado: number) => void;
  /** Telecinese Intensificada (Psiônico, subclasse Psicinético, nível 14, E6c-g) — ver
   * `useUsarMagiaPainel.tsx`. */
  telecineseIntensificadaDisponivel: boolean;
  dadosEnergiaRestantes: number;
  onGastarTelecineseIntensificada: () => boolean;
  onAbrirEscolhaTelecineseIntensificada: (dados: { aoConjurarNormal: () => void; aoConjurarSemConcentracao: () => void } | null) => void;
  /** Ponte genérica pro mesmo motivo de `onAbrirEscolhaSobrecarga` acima —
   * qualquer escolha "Normal vs. Opção X" (Grupo A/B dos Talentos
   * Selvagens, ver `core/talentosSelvagens.ts`) passa por aqui em vez de
   * guardar estado/`EscolherEfeitoModal` próprio. */
  onAbrirEscolhaDeEfeito: (pedido: PedidoEscolhaDeEfeito) => void;
  /** Aplica a cura de MAGIA no PV E dispara o efeito visual de Cura
   * (ver `FichaShell.tsx` `onCuraDeMagiaAplicada`). */
  onCuraDeMagiaAplicada: (total: number) => void;
  /** Nível do personagem — pro Aprimoramento de Truque (dano escala
   * nos níveis 5/11/17, ver `calcularDanoMagia`). */
  nivel: number;
  espacos: EspacoDeMagiaAtivo[];
  espacosGastosPorCirculo: Record<number, number>;
  /** Nome da classe ATIVA — dona do pool acima. Ver `MagiasTab.tsx`. */
  classeAtivaNome: string;
  /** Ponte de Magia de Pacto (SDD Multiclasse seção 8.5) — `null` pra
   * quem não tem Bruxo + outra classe conjuradora ao mesmo tempo. */
  ponte: PoolDePonte | null;
  conjura: boolean;
  truques: MagiaComClasseOpcional[];
  magiasPreparadas: MagiaComClasseOpcional[];
  /** Maestria de Magias (Mago, nível 18) — ver `useUsarMagiaPainel.tsx`. */
  maestriaDeMagiasAtuais: Record<number, string>;
  /** Assinatura Mágica (Mago, nível 20) — ver `useUsarMagiaPainel.tsx`. */
  assinaturaMagicaAtuais: string[];
  assinaturaMagicaGastas: string[];
  /** Magia fixa de classe base (Destruição Divina do Paladino...) —
   * ver `useUsarMagiaPainel.tsx`/`core/magiasFixasDeClasse.ts`. */
  magiasFixasClasseAtuais: MagiaFixaDeClasse[];
  magiasFixasClasseGastas: Record<string, number>;
  onUsarMagiaGratisDeClasse: (nomeMagia: string) => void;
  modAcertoConjuracao: number | null;
  /** Resumo de conjuração por classe — ver `CombatTab.tsx`. */
  resumosPorClasse: ResumoConjuracaoPorClasse[];
  /** Quebra do `modAcertoConjuracao` pro popup de rolagem (B7) —
   * `null` nos mesmos casos que `modAcertoConjuracao`. */
  explicacaoAcertoConjuracao: ExplicacaoCalculo | null;
  /** NOME do truque vinculado a Explosão Agonizante + mod. de Carisma
   * — ver `MagiasTab.tsx`/`core/invocacoesMisticas.ts`. */
  truqueVinculadoAgonizante: string | undefined;
  modCarisma: number;
  truquePotenteAtivo: boolean;
  evocacaoPotencializadaAtiva: boolean;
  modIntAtual: number;
  sobrecargaAtiva: boolean;
  sobrecargaUsosDesdeDescanso: number;
  onUsarSobrecarga: () => void;
  numAtaques: number;
  ataquesFeitos: number;
  surtoMax: number;
  surtoRestantes: number;
  surtoUsadoTurno: boolean;
  onUsarSurto: () => void;
  ataqueAtual: AtaqueResolvido | null;
  /** Valentão de Taverna (Dano Garantido) — `true` = pode rerolar 1 no
   * dano do Ataque Desarmado. */
  danoDesarmadoRerollDisponivel: boolean;
  /** Perfurador — `true` = pode rerolar 1 dado à escolha quando o dano
   * causado for Perfurante (ver `core/rerollDanoTalento.ts`). */
  perfuradorDisponivel: boolean;
  /** Ataque Imprudente (Bárbaro, nível 2+) — `false` = não tem essa
   * característica. Só na 1ª jogada de ataque do turno
   * (`ataquesFeitos === 0`), tocar "Atacar" abre um mini-picker
   * "Ataque Normal"/"Ataque Imprudente" em vez de rolar direto; depois
   * disso `ataqueImprudenteAtivo` já decide sozinho pros ataques
   * seguintes do mesmo turno (Ataque Extra). */
  temAtaqueImprudente: boolean;
  ataqueImprudenteAtivo: boolean;
  onAtivarAtaqueImprudente: () => void;
  /** Golpe Brutal (Bárbaro nível 9+) — só aparece como linha própria
   * (ao lado de "🗡 Atacar") quando o Ataque Imprudente já está ativo
   * nesse turno e ainda não foi usado. `golpeBrutalDados` = 1 (nível
   * 9-16) ou 2 (17+, "2d10"). Fluxo Acerto/Erro (ver
   * `DECISOES-COMBATE.md`): o ataque pergunta "Acertou?" de verdade
   * (`confirmarAcerto`); se sim, rola dano + dado extra JUNTOS
   * (`gruposExtras`) e o popup de dano já oferece o botão "🔨 Golpe
   * Brutal" (`confirmarFechamento`) — tocar nele avisa o `CombatTab`
   * (`onGolpeBrutalDanoConfirmado`) pra abrir o modal de escolha do
   * efeito, que segue morando lá (tem a lista/nível). */
  temGolpeBrutal: boolean;
  golpeBrutalDados: number;
  golpeBrutalUsadoTurno: boolean;
  onUsarGolpeBrutal: () => void;
  /** Bookkeeping do turno (ataquesFeitos/marcar Ação usada) pra
   * qualquer ataque — Fluxo Acerto/Erro sempre (retrofit 2026-09, ver
   * `DECISOES-COMBATE.md`), nunca mais usa `DanoPendente`/os botões
   * antigos de dano. */
  onAtacouSemDanoPendente: (nome: string, desc: string) => void;
  detalhesAtivo: boolean;
  /** Mãos Curativas (Aasimar) — `false` = espécie não é Aasimar. */
  maosCurativasDisponivel: boolean;
  maosCurativasGasto: boolean;
  dadosMaosCurativas: number;
  onUsarMaosCurativas: () => boolean;
  /** Sussurrador Mental (Talento Selvagem, E7) — `false` = sem o talento. */
  sussurradorMentalDisponivel: boolean;
  sussurradorMentalGasto: boolean;
  onUsarSussurradorMental: () => boolean;
  /** Falar com Animais - Traço de Gnomo (Gnomo do Bosque) — `false` =
   * não é essa sub-escolha. Grátis, não gasta Espaço de Magia (por
   * isso fica fora da lista genérica de "Usar Magia"). */
  falarComAnimaisGnomoDisponivel: boolean;
  usosFalarComAnimaisGnomoMaximo: number;
  usosFalarComAnimaisGnomoRestantes: number;
  onUsarFalarComAnimaisGnomo: () => boolean;
  /** Colheita Macabra (Necromante, nível 3+) — `true` = personagem tem
   * a característica. Ver `core/necromante.ts`. */
  colheitaMacabraDisponivel: boolean;
  /** Chamado (além do fluxo normal de `onEscolher`) sempre
   * que uma magia de Necromancia é conjurada com espaço — o painel
   * fecha logo em seguida (mesmo `onEscolher`), então quem mostra o
   * banner de verdade é o `CombatTab` (que sobrevive ao fechamento). */
  onColheitaMacabraDisponivel: (cura: number) => void;
  /** Disciplinas Psiônicas pós-conjuração (Psiônico UA, E4c) — ver
   * `useUsarMagiaPainel.tsx`. */
  disciplinasPsionicasConhecidas: string[];
  disciplinaPsionicaBloqueadaNoTurno: boolean;
  onDisciplinaPosConjuracaoDisponivel: (d: DisciplinaPosConjuracaoPendente) => void;
  /** Mente Aguçada (Psiônico UA, E4d-b) — "Modo de Ataque". Ver
   * `useUsarMagiaPainel.tsx`. */
  menteAgucadaAtiva: boolean;
  /** Transe Destrutivo (Psiônico, Psicinético nível 6, E6c-f) — ver `core/transeDestrutivo.ts`. */
  transeDestrutivoAtiva: boolean;
  menteAgucadaAnotado: number | null;
  menteAgucadaUsadaNoTurno: boolean;
  onMenteAgucadaTrocada: () => void;
  /** Biocinese (Talento Selvagem, E7) — repassado pro `useUsarMagiaPainel`
   * (ver `core/talentosSelvagens.ts`). */
  temBiocineseAtiva: boolean;
  /** Cortar (Mestre em Armas Grandes) — `podeOferecerCortar` = talento
   * + arma Corpo a Corpo equipada, mostra o botão manual "Reduziu a 0
   * PV?" ao lado de Atacar (Crítico já é detectado sozinho pelo
   * `FichaShell.tsx`, sem precisar de UI aqui). */
  podeOferecerCortar: boolean;
  onConfirmarCortarReduzirAZero: () => void;
  /** Golpe de Escudo (Mestre em Escudos) — `temGolpeDeEscudo` = talento
   * + arma Corpo a Corpo + Escudo equipado. Toque abre o popup padrão
   * de "salvaguarda do alvo" (CD, Sucesso/Falha) — mesmo padrão de
   * Ataque de Sopro/Lançar no Inferno, ver `SalvaguardaDoAlvoModal` em
   * `CombatTab.tsx` — e já marca o uso (1x/turno). */
  temGolpeDeEscudo: boolean;
  golpeDeEscudoUsadoTurno: boolean;
  onUsarGolpeDeEscudo: () => void;
  /** Grupo A dos Talentos Selvagens, lado de MAGIA ("ao conjurar") —
   * repassado pro `useUsarMagiaPainel` (ver
   * `core/talentosSelvagens.ts`). */
  tipoDanoTrocaTalentoSelvagem: string | null;
  trocaTipoDeDanoTalentoSelvagemUsadaTurno: boolean;
  onUsarTrocaTipoDeDanoTalentoSelvagem: () => void;
  /** Grupo B dos Talentos Selvagens (Clarividência/Empata) — `acao` =
   * "Procurar" ou "Influenciar" (nome igual ao de `data/exampleCombat.ts`
   * `acoesBase`), ou `null` sem o talento. Ver `core/talentosSelvagens.ts`. */
  acaoVantagemTalentoSelvagem: string | null;
  usosVantagemTalentoSelvagemMaximo: number;
  usosVantagemTalentoSelvagemRestantes: number;
  onUsarVantagemTalentoSelvagem: () => boolean;
  /** Grupo C dos Talentos Selvagens (Modelador de Carne/Trapaceiro
   * Psiônico) — `pericias` afetadas inclui Enganação/Persuasão, que o
   * card "Influenciar" também rola (ver CLAUDE.md §6.6, mesma regra
   * de "conferir os 2 lugares"). `null` sem o talento. */
  testeBonificadoTalentoSelvagem: { nome: string; atributo: string; pericias: string[] } | null;
  usosTesteBonificadoTalentoSelvagemMaximo: number;
  usosTesteBonificadoTalentoSelvagemRestantes: number;
  onUsarTesteBonificadoTalentoSelvagem: () => boolean;
  /** Ataque Desarmado, opções Empurrar/Imobilizar (Glossário) — sem jogada de ataque: gasta um dos
   * ataques da ação Atacar e abre o popup de salvaguarda do alvo (`CombatTab.tsx`). */
  onEmpurrarImobilizar: (tipo: 'empurrar' | 'imobilizar', info: AtaqueInfo) => void;
  explosaoElementalDisponivel: boolean;
  onExplosaoElemental: () => void;
  /** Pontos de Foco (Monge) — contador no grupo Monge e trava da Explosão Elemental. */
  pontosDeFocoMaximo: number;
  pontosDeFocoRestantes: number;
  /** Golpes Radiantes (Paladino nível 11) — sempre ativa, sem toggle:
   * soma 1d8 Radiante automático no dano de qualquer ataque Corpo a
   * Corpo/Desarmado que acertar (`rolarAtaque`, via `ataque.corpoACorpo`).
   * Não entra em `rolarAtaqueGolpeBrutal` (Bárbaro) — combinação
   * Paladino+Bárbaro no mesmo turno é um caso raro de multiclasse,
   * fora do escopo desta entrega. */
  temGolpesRadiantes: boolean;
  /** Arma Sagrada (Paladino, Juramento da Devoção, nível 3) — toggle
   * sem contador de tempo, ver `CombatTab.tsx`. `elegivel` = a arma
   * atualmente equipada é Corpo a Corpo de verdade (não Desarmado) —
   * só entra na linha de ATIVAÇÃO aqui (o card "ATIVA"/"Encerrar" fica
   * no corpo do Combate, ver `CombatTab.tsx`). `bonus` já soma no
   * acerto dentro de `rolarAtaque` quando `ativa`. */
  armaSagradaDisponivel: boolean;
  armaSagradaElegivel: boolean;
  armaSagradaAtiva: boolean;
  armaSagradaBonus: number;
  onUsarArmaSagrada: () => void;
  /** Quais pills de info aparecem em cada linha de magia — preferência
   * do aparelho (ver `core/preferenciasPillsMagia.ts`). */
  preferenciasPillsMagia: PreferenciasPillsMagia;
  /** Repudiar Inimigos (Paladino nível 9) — gasta 1 uso do MESMO banco
   * de Canalizar Divindade que Sentido Divino (Ação Bônus, ver
   * `BonusPanelContent.tsx`), só que esse é tempo Ação. `temRepudiarInimigos`
   * = `false` antes do nível 9. CD mostrada é a mesma CD de magia da
   * Conjuração de Paladino (`cdConjuracao`, calculada no `CombatTab.tsx`). */
  temRepudiarInimigos: boolean;
  usosCanalizarMaximo: number;
  usosCanalizarRestantes: number;
  cdRepudiarInimigos: number | null;
  onUsarRepudiarInimigos: () => void;
}

export default function AcaoPanelContent({
  efeitosAoAcertar,
  onPedirEfeitosAoAcertar,
  aberto,
  desvantagemForcaDestreza,
  consumirMiraFirme,
  pericias,
  desvantagemFurtividadeArmadura,
  onEscolher,
  onAbrirSalvaguarda,
  gastarSlotCirculo,
  onAlterarPv,
  onAbrirEscolhaSobrecarga,
  onAbrirEscolhaDeMontaria,
  telecineseIntensificadaDisponivel,
  dadosEnergiaRestantes,
  onGastarTelecineseIntensificada,
  onAbrirEscolhaTelecineseIntensificada,
  onAbrirEscolhaDeEfeito,
  onCuraDeMagiaAplicada,
  nivel,
  espacos,
  espacosGastosPorCirculo,
  classeAtivaNome,
  ponte,
  conjura,
  truques,
  magiasPreparadas,
  maestriaDeMagiasAtuais,
  assinaturaMagicaAtuais,
  assinaturaMagicaGastas,
  magiasFixasClasseAtuais,
  magiasFixasClasseGastas,
  onUsarMagiaGratisDeClasse,
  modAcertoConjuracao,
  resumosPorClasse,
  explicacaoAcertoConjuracao,
  truqueVinculadoAgonizante,
  modCarisma,
  truquePotenteAtivo,
  evocacaoPotencializadaAtiva,
  modIntAtual,
  sobrecargaAtiva,
  sobrecargaUsosDesdeDescanso,
  onUsarSobrecarga,
  numAtaques,
  ataquesFeitos,
  surtoMax,
  surtoRestantes,
  surtoUsadoTurno,
  onUsarSurto,
  ataqueAtual,
  danoDesarmadoRerollDisponivel,
  perfuradorDisponivel,
  temAtaqueImprudente,
  ataqueImprudenteAtivo,
  onAtivarAtaqueImprudente,
  temGolpeBrutal,
  golpeBrutalDados,
  golpeBrutalUsadoTurno,
  onUsarGolpeBrutal,
  onAtacouSemDanoPendente,
  detalhesAtivo,
  maosCurativasDisponivel,
  maosCurativasGasto,
  dadosMaosCurativas,
  onUsarMaosCurativas,
  sussurradorMentalDisponivel,
  sussurradorMentalGasto,
  onUsarSussurradorMental,
  falarComAnimaisGnomoDisponivel,
  usosFalarComAnimaisGnomoMaximo,
  usosFalarComAnimaisGnomoRestantes,
  onUsarFalarComAnimaisGnomo,
  colheitaMacabraDisponivel,
  onColheitaMacabraDisponivel,
  disciplinasPsionicasConhecidas,
  disciplinaPsionicaBloqueadaNoTurno,
  onDisciplinaPosConjuracaoDisponivel,
  menteAgucadaAtiva,
  transeDestrutivoAtiva,
  menteAgucadaAnotado,
  menteAgucadaUsadaNoTurno,
  onMenteAgucadaTrocada,
  temBiocineseAtiva,
  podeOferecerCortar,
  onConfirmarCortarReduzirAZero,
  temGolpeDeEscudo,
  golpeDeEscudoUsadoTurno,
  onUsarGolpeDeEscudo,
  tipoDanoTrocaTalentoSelvagem,
  trocaTipoDeDanoTalentoSelvagemUsadaTurno,
  onUsarTrocaTipoDeDanoTalentoSelvagem,
  acaoVantagemTalentoSelvagem,
  usosVantagemTalentoSelvagemRestantes,
  onUsarVantagemTalentoSelvagem,
  testeBonificadoTalentoSelvagem,
  usosTesteBonificadoTalentoSelvagemRestantes,
  onUsarTesteBonificadoTalentoSelvagem,
  onEmpurrarImobilizar,
  explosaoElementalDisponivel,
  onExplosaoElemental,
  pontosDeFocoMaximo,
  pontosDeFocoRestantes,
  temGolpesRadiantes,
  armaSagradaDisponivel,
  armaSagradaElegivel,
  armaSagradaAtiva,
  armaSagradaBonus,
  onUsarArmaSagrada,
  preferenciasPillsMagia,
  temRepudiarInimigos,
  usosCanalizarMaximo,
  usosCanalizarRestantes,
  cdRepudiarInimigos,
  onUsarRepudiarInimigos,
}: AcaoPanelContentProps) {
  const { rolarD20, rolarDados } = useRoll();
  const { picker, abrirLista } = useUsarMagiaPainel({
    aberto,
    desvantagemForcaDestreza,
    consumirMiraFirme,
    onEscolher,
    onAbrirSalvaguarda,
    gastarSlotCirculo,
    onCuraDeMagiaAplicada,
    nivel,
    espacos,
    espacosGastosPorCirculo,
    classeAtivaNome,
    ponte,
    truques,
    magiasPreparadas,
    maestriaDeMagiasAtuais,
    assinaturaMagicaAtuais,
    assinaturaMagicaGastas,
    magiasFixasClasseAtuais,
    magiasFixasClasseGastas,
    onUsarMagiaGratisDeClasse,
    modAcertoConjuracao,
    resumosPorClasse,
    explicacaoAcertoConjuracao,
    truqueVinculadoAgonizante,
    modCarisma,
    truquePotenteAtivo,
    evocacaoPotencializadaAtiva,
    modIntAtual,
    sobrecargaAtiva,
    sobrecargaUsosDesdeDescanso,
    onUsarSobrecarga,
    onAlterarPv,
    tipoDanoTrocaTalentoSelvagem,
    trocaTipoDeDanoTalentoSelvagemUsadaTurno,
    onUsarTrocaTipoDeDanoTalentoSelvagem,
    onAbrirEscolhaDeEfeito,
    onAbrirEscolhaSobrecarga,
    onAbrirEscolhaDeMontaria,
    telecineseIntensificadaDisponivel,
    dadosEnergiaRestantes,
    onGastarTelecineseIntensificada,
    onAbrirEscolhaTelecineseIntensificada,
    colheitaMacabraDisponivel,
    onColheitaMacabraDisponivel,
    disciplinasPsionicasConhecidas,
    disciplinaPsionicaBloqueadaNoTurno,
    onDisciplinaPosConjuracaoDisponivel,
    menteAgucadaAtiva,
    transeDestrutivoAtiva,
    menteAgucadaAnotado,
    menteAgucadaUsadaNoTurno,
    onMenteAgucadaTrocada,
    temBiocineseAtiva,
    preferenciasPillsMagia,
  });

  /** Rola o teste de `p` de verdade (mesma conta/ⓘ de `AtributosTab.tsx`) a
   * partir de uma Ação genérica do Cap. 1 (`a.periciasTeste`) — `comVantagemTalento`/
   * `bonusTalentoExtra` já vêm resolvidos por `rolarComEscolhaDeTalento` abaixo
   * (Grupo B/C dos Talentos Selvagens, se elegível). Chama `onEscolher` igual a
   * ação sem teste próprio fazia — marca a Ação como usada e fecha o painel (bug
   * achado pelo Osmar: sem isso a Ação nunca era consumida). */
  function rolarPericiaDaAcao(nomeCompleto: string, p: PericiaFinal, comVantagemTalento: boolean, bonusTalentoExtra: number) {
    const desvantagemFurtividade = p.nome === 'Furtividade' && desvantagemFurtividadeArmadura !== null;
    const modFinal = p.mod + bonusTalentoExtra;
    let explicacaoFinal = desvantagemFurtividade
      ? { ...p.explicacao, linhas: [...p.explicacao.linhas, { label: 'Desvantagem', valor: `Armadura (${desvantagemFurtividadeArmadura})` }] }
      : p.explicacao;
    if (bonusTalentoExtra !== 0) {
      explicacaoFinal = {
        ...explicacaoFinal,
        linhas: [...explicacaoFinal.linhas, { label: 'Talento Selvagem (mod. Inteligência)', valor: fmtMod(bonusTalentoExtra) }],
      };
    }
    rolarD20({
      label: p.nome,
      formula: `1d20 ${modFinal >= 0 ? '+' : '-'} ${Math.abs(modFinal)}`,
      mod: modFinal,
      explicacaoMod: explicacaoFinal,
      categoria: 'atributoOuSalvaguarda',
      permiteForcaIndomavel: p.atributo === 'FOR',
      permiteTalentoConfiavel: p.proficiente,
      vantagem: resolverVantagem(
        comVantagemTalento,
        (desvantagemForcaDestreza && (p.atributo === 'FOR' || p.atributo === 'DES')) || desvantagemFurtividade,
      ),
    });
    const notaTalento = comVantagemTalento ? ' — Com Vantagem (Talento Selvagem)' : bonusTalentoExtra !== 0 ? ' — Com bônus (Talento Selvagem)' : '';
    onEscolher(nomeCompleto, `Teste de ${p.nome}${notaTalento}.`);
  }

  /** Decide se oferece a escolha "Normal vs. Com Vantagem/Com bônus" de um
   * Talento Selvagem antes de `rolarPericiaDaAcao` — Grupo B (Vantagem,
   * Ação inteira) e Grupo C (+mod. Inteligência, perícia específica) nunca
   * coexistem no mesmo personagem (só pode ter 1 Talento Selvagem), mas o
   * código checa os 2 por clareza. Sem nenhum dos dois elegível, rola
   * direto, sem popup. */
  function rolarComEscolhaDeTalento(nomeAcao: string, nomeCompleto: string, p: PericiaFinal) {
    if (nomeAcao === acaoVantagemTalentoSelvagem && usosVantagemTalentoSelvagemRestantes > 0) {
      onAbrirEscolhaDeEfeito({
        titulo: `${p.nome} — como?`,
        opcoes: [
          { nome: 'Normal', texto: `Teste de ${p.nome}.` },
          {
            nome: 'Com Vantagem',
            texto: `Talento Selvagem: Vantagem no teste (resta ${usosVantagemTalentoSelvagemRestantes} uso(s) até o Descanso Longo).`,
          },
        ],
        onEscolher: (nomes) => {
          const comVantagem = nomes[0] === 'Com Vantagem' && onUsarVantagemTalentoSelvagem();
          rolarPericiaDaAcao(nomeCompleto, p, comVantagem, 0);
        },
        onFechar: () => rolarPericiaDaAcao(nomeCompleto, p, false, 0),
      });
      return;
    }
    if (testeBonificadoTalentoSelvagem?.pericias.includes(p.nome) && usosTesteBonificadoTalentoSelvagemRestantes > 0) {
      onAbrirEscolhaDeEfeito({
        titulo: `${p.nome} — como?`,
        opcoes: [
          { nome: 'Normal', texto: `Teste de ${p.nome}.` },
          {
            nome: 'Com bônus',
            texto: `${testeBonificadoTalentoSelvagem.nome}: +mod. Inteligência no teste (resta ${usosTesteBonificadoTalentoSelvagemRestantes} uso(s) até o Descanso Longo).`,
          },
        ],
        onEscolher: (nomes) => {
          const comBonus = nomes[0] === 'Com bônus' && onUsarTesteBonificadoTalentoSelvagem();
          rolarPericiaDaAcao(nomeCompleto, p, false, comBonus ? bonusTesteTalentoSelvagem(modIntAtual) : 0);
        },
        onFechar: () => rolarPericiaDaAcao(nomeCompleto, p, false, 0),
      });
      return;
    }
    rolarPericiaDaAcao(nomeCompleto, p, false, 0);
  }

  /** Ponto de entrada do toque numa Ação genérica do Cap. 1
   * (`data/exampleCombat.ts`) — `a.periciasTeste` ausente/sem nenhuma
   * perícia encontrada = comportamento de sempre (só toast); 1 perícia
   * encontrada = rola direto; mais de 1 = escolhe qual rolar primeiro
   * (ex.: Procurar tem 4 perícias possíveis). */
  function tocarAcaoComTeste(a: AcaoBase) {
    const nomeCompleto = `${a.icone} ${a.nome}`;
    const candidatas = (a.periciasTeste ?? []).map((nome) => pericias.find((p) => p.nome === nome)).filter((p): p is PericiaFinal => !!p);
    if (candidatas.length === 0) {
      onEscolher(nomeCompleto, a.desc);
      return;
    }
    if (candidatas.length === 1) {
      rolarComEscolhaDeTalento(a.nome, nomeCompleto, candidatas[0]);
      return;
    }
    onAbrirEscolhaDeEfeito({
      titulo: `${nomeCompleto} — qual perícia?`,
      opcoes: candidatas.map((p) => ({ nome: p.nome, texto: `${p.atributo} ${fmtMod(p.mod)}` })),
      onEscolher: (nomes) => {
        const escolhida = candidatas.find((p) => p.nome === nomes[0]);
        if (escolhida) rolarComEscolhaDeTalento(a.nome, nomeCompleto, escolhida);
      },
    });
  }

  function usarMaosCurativas() {
    if (!onUsarMaosCurativas()) return;
    rolarDados({
      label: 'Mãos Curativas — Cura',
      formula: `${dadosMaosCurativas}d4`,
      quantidade: dadosMaosCurativas,
      lados: 4,
      mod: 0,
      confirmarAlvoCura: { onMeCurar: (total) => onAlterarPv(total) },
    });
    onEscolher('🙌 Mãos Curativas', 'Toque uma criatura — ela recupera o total mostrado em Pontos de Vida.');
  }

  function usarSussurradorMental() {
    if (!onUsarSussurradorMental()) return;
    onEscolher(
      '🧠 Telepatia Limitada',
      'Conexão telepática com 1 criatura vista a até 36m, por 1 hora enquanto ficarem a até 36m um do outro — precisa idioma em comum.',
    );
  }

  function usarFalarComAnimaisGnomo() {
    if (!onUsarFalarComAnimaisGnomo()) return;
    onEscolher(
      '🐾 Falar com Animais (Traço de Gnomo)',
      'Por 10 minutos, você compreende e conversa com Feras — grátis, sem gastar Espaço de Magia.',
    );
  }

  /** Golpe Brutal (Bárbaro nível 9+) segue o Fluxo Acerto/Erro
   * (`DECISOES-COMBATE.md`): renuncia à Vantagem NESSA jogada, popup
   * de ataque pergunta "Acertou?" de verdade — só rola dano (arma +
   * dado extra JUNTOS, `gruposExtras`) se "Acertei"; o popup de dano
   * já embute o botão "🔨 Golpe Brutal" pra abrir o modal de efeito
   * (`onGolpeBrutalDanoConfirmado`, o `CombatTab` decide o resto —
   * lista/nível). Bookkeeping do turno via `onAtacouSemDanoPendente`
   * (não usa mais `DanoPendente`). */
  function rolarAtaqueGolpeBrutal(nome: string, ataque: AtaqueInfo) {
    // Renuncia a qualquer Vantagem nessa jogada, mas ela ainda é "a próxima jogada de ataque" da Mira Firme.
    consumirMiraFirme();
    rolarD20({
      label: `${nome} — Ataque + Golpe Brutal`,
      formula: `1d20 + ${ataque.modAcerto}`,
      mod: ataque.modAcerto,
      explicacaoMod: ataque.explicacaoAcerto,
      confirmarAcerto: {
        onAcertou: ({ critico, vantagem: vantagemRolada }) => {
          // O dado extra é automático (o jogador já renunciou à Vantagem); o EFEITO do Golpe Brutal é
          // "pode causar" → linha opcional da lista, junto dos demais efeitos "ao acertar".
          const efeitos: EfeitoAoAcertar[] = [
            {
              id: 'golpe-brutal',
              nome: '🔨 Golpe Brutal — efeito',
              origem: 'Bárbaro',
              descricao: 'Golpe Debilitador (Deslocamento do alvo −4,5m) ou Golpe Poderoso (empurra o alvo 4,5m).',
              fase: 'depois',
            },
            ...efeitosAoAcertar(ataque, nome.endsWith('Ataque Desarmado'), vantagemRolada),
          ];
          onPedirEfeitosAoAcertar({
            efeitos,
            critico,
            rolarDano: (extras, aoFecharDano) => {
              const dano = danoComCritico(
                {
                  quantidade: ataque.danoQuantidade,
                  lados: ataque.danoLados,
                  mod: ataque.danoMod,
                  gruposExtras: [{ quantidade: golpeBrutalDados, lados: 10 as LadosDado }, ...extras],
                  gruposFixos: dadoExtraPerfurador(critico, ataque.danoTipo, perfuradorDisponivel, ataque.danoLados as LadosDado),
                },
                critico,
              );
              rolarDados({
                label: `${nome} — Dano + Golpe Brutal${rotuloDosExtras(extras)}${critico ? ' (Crítico)' : ''}`,
                formula: dano.formula,
                quantidade: dano.quantidade,
                lados: ataque.danoLados,
                mod: ataque.danoMod,
                gruposExtras: dano.gruposExtras as { quantidade: number; lados: LadosDado }[] | undefined,
                confirmarFechamento: { aoTocar: aoFecharDano },
              });
            },
          });
        },
        onErrou: () => {},
      },
    });
    onAtacouSemDanoPendente(
      `🗡 ${nome}`,
      'Rolagem de acerto feita — renunciou à Vantagem do Ataque Imprudente pro Golpe Brutal.',
    );
  }

  /** `imprudente` — Ataque Imprudente (Bárbaro) já decidido pra esse
   * ataque (e o turno inteiro, ver `escolherAtaque`); só vira Vantagem
   * de verdade quando o ataque específico usa Força
   * (`ataque.usouForca`). Se coincidir com a Desvantagem de Armadura
   * sem treino, as duas se cancelam (`resolverVantagem`).
   *
   * Fluxo Acerto/Erro SEMPRE (retrofit 2026-09, pedido do Osmar — ver
   * `DECISOES-COMBATE.md`) — antes só ativava com Esmagador/Talhador
   * disponíveis, senão caía no "atira e esquece" antigo
   * (`DanoPendente`/botão "Rolar Dano" manual). Sem talento aplicável,
   * `confirmarFechamento` fica sem `rotulo`/`aoTocar` — popup de dano
   * mostra só "OK". */
  function rolarAtaque(nome: string, ataque: AtaqueInfo, imprudente: boolean) {
    const vantagem = resolverVantagem(consumirMiraFirme() || (imprudente && ataque.usouForca), desvantagemForcaDestreza);
    // Ver `AcaoPanelContentProps.danoDesarmadoRerollDisponivel`/
    // `perfuradorDisponivel` — os 2 rerolls de dano do ataque comum
    // (checados aqui, não em `rerollDanoTalento.ts`, porque dependem
    // do `nome`/`danoTipo` DESSE ataque específico).
    const ehDanoDesarmado = nome.endsWith('Ataque Desarmado');
    const golpesRadiantesAtivo = temGolpesRadiantes && ataque.corpoACorpo;
    // Arma Sagrada (Paladino) — `armaSagradaBonus` já vem zerado (ver
    // `FichaShell.tsx`) quando a arma atual não é mais elegível, então
    // basta somar sem checar de novo aqui. Tipo de dano (Normal/
    // Radiante) é escolhido no fechamento do popup de dano (pedido do
    // Osmar: "a pessoa escolhe e fecha", mesmo momento da regra real
    // "a cada acerto") — é só rótulo informativo, o app não calcula
    // resistência/vulnerabilidade de inimigo (ver
    // `sdd/sdd-paladino-devocao.md` seção 2). Ganha prioridade sobre o
    // botão de Esmagador/Talhador/Raízes Devastadoras nesse ataque —
    // combinação com Arma Sagrada é rara o bastante pra não valer o
    // popup multi-efeito (mesmo espírito da exclusão de Golpes
    // Radiantes com Golpe Brutal).
    const modAcertoComArmaSagrada = ataque.modAcerto + armaSagradaBonus;
    const explicacaoAcertoComArmaSagrada =
      armaSagradaBonus > 0
        ? {
            linhas: [...ataque.explicacaoAcerto.linhas, { label: 'Arma Sagrada', valor: fmtMod(armaSagradaBonus) }],
            total: { label: ataque.explicacaoAcerto.total.label, valor: fmtMod(modAcertoComArmaSagrada) },
          }
        : ataque.explicacaoAcerto;
    rolarD20({
      label: `Ataque — ${nome}`,
      formula: `1d20 + ${modAcertoComArmaSagrada}`,
      mod: modAcertoComArmaSagrada,
      explicacaoMod: explicacaoAcertoComArmaSagrada,
      vantagem,
      confirmarAcerto: {
        onAcertou: ({ critico, vantagem: vantagemRolada }) => {
          // Efeitos "ao acertar" em lista + fila (ver `core/efeitosAoAcertar.ts`).
          const efeitos = efeitosAoAcertar(ataque, ehDanoDesarmado, vantagemRolada);
          const rolarDanoComExtras = (
            extras: DadoExtraDano<LadosDado>[],
            fechamentoPadrao: Parameters<typeof rolarDados>[0]['confirmarFechamento'],
          ) => {
            const dano = danoComCritico(
              {
                quantidade: ataque.danoQuantidade,
                lados: ataque.danoLados,
                mod: ataque.danoMod,
                gruposExtras: [...(golpesRadiantesAtivo ? [{ quantidade: 1, lados: 8 as LadosDado }] : []), ...extras],
                gruposFixos: dadoExtraPerfurador(critico, ataque.danoTipo, perfuradorDisponivel, ataque.danoLados as LadosDado),
              },
              critico,
            );
            rolarDados({
              label: `Dano — ${nome}${critico ? ' (Crítico)' : ''}${golpesRadiantesAtivo ? ' + Golpes Radiantes' : ''}${rotuloDosExtras(extras)}`,
              formula: dano.formula,
              quantidade: dano.quantidade,
              lados: ataque.danoLados,
              mod: ataque.danoMod,
              gruposExtras: dano.gruposExtras as { quantidade: number; lados: LadosDado }[] | undefined,
              rerollSe1: ehDanoDesarmado && danoDesarmadoRerollDisponivel ? { rotulo: 'Dano Garantido' } : undefined,
              rerollEscolhido: perfuradorDisponivel && ataque.danoTipo === 'Perfurante' ? { rotulo: 'Perfurador' } : undefined,
              confirmarFechamento: fechamentoPadrao,
            });
          };
          if (efeitos.length > 0) {
            onPedirEfeitosAoAcertar({
              efeitos,
              critico,
              rolarDano: (extras, aoFecharDano) => rolarDanoComExtras(extras, { aoTocar: aoFecharDano }),
            });
            return;
          }
          rolarDanoComExtras([], {});
        },
        onErrou: () => {},
      },
    });
    onAtacouSemDanoPendente(`🗡 ${nome}`, 'Rolagem de acerto feita.');
  }

  const surtoDesabilitado = surtoRestantes <= 0 || surtoUsadoTurno;

  /** `true` quando a 1ª jogada de ataque do turno ainda não decidiu
   * Normal/Imprudente — some depois de escolhido, pros ataques
   * seguintes do mesmo turno (Ataque Extra) rolarem direto. */
  const [escolhendoAtaque, setEscolhendoAtaque] = useState(false);
  /** Escolha Dano/Empurrar/Imobilizar do Ataque Desarmado. */
  const [escolhendoOpcaoDesarmado, setEscolhendoOpcaoDesarmado] = useState(false);

  function escolherOpcaoDesarmado(opcao: 'dano' | 'empurrar' | 'imobilizar') {
    if (!ataqueAtual) return;
    setEscolhendoOpcaoDesarmado(false);
    if (opcao === 'dano') iniciarAtaqueDeDano();
    else onEmpurrarImobilizar(opcao, ataqueAtual.info);
  }

  /** Toque em "Atacar" — só abre o mini-picker Normal/Imprudente na 1ª
   * jogada do turno de quem tem Ataque Imprudente; senão rola direto
   * usando o que já foi decidido esse turno (`ataqueImprudenteAtivo`). */
  function tocarAtacar() {
    if (!ataqueAtual) return;
    // Ataque Desarmado tem 3 opções (Glossário): Dano, Empurrar e Imobilizar.
    if (ataqueAtual.nome.endsWith('Ataque Desarmado')) {
      setEscolhendoOpcaoDesarmado(true);
      return;
    }
    iniciarAtaqueDeDano();
  }

  /** Opção "Dano" (o fluxo de sempre): Normal/Imprudente na 1ª jogada do turno, senão rola direto. */
  function iniciarAtaqueDeDano() {
    if (!ataqueAtual) return;
    if (temAtaqueImprudente && ataquesFeitos === 0) {
      setEscolhendoAtaque(true);
      return;
    }
    rolarAtaque(`🗡 ${ataqueAtual.nome}`, ataqueAtual.info, ataqueImprudenteAtivo);
  }

  function escolherAtaque(imprudente: boolean) {
    if (!ataqueAtual) return;
    setEscolhendoAtaque(false);
    if (imprudente) onAtivarAtaqueImprudente();
    rolarAtaque(`🗡 ${ataqueAtual.nome}`, ataqueAtual.info, imprudente);
  }

  /** Golpe Brutal (Bárbaro nível 9+) — linha própria, separada de
   * "Atacar" (o jogador escolhe qual das duas tocar em cada ataque do
   * turno, mesmo padrão de "Usar Magia" ao lado de "Atacar"). Só
   * aparece com o Ataque Imprudente já ativo nesse turno (regra real)
   * e ainda não usado — 1x por turno, reseta no Fim do Turno. */
  function usarGolpeBrutal() {
    if (!ataqueAtual) return;
    onUsarGolpeBrutal();
    rolarAtaqueGolpeBrutal(`🗡 ${ataqueAtual.nome}`, ataqueAtual.info);
  }

  if (picker) return picker;

  if (escolhendoOpcaoDesarmado && ataqueAtual) {
    return (
      <>
        <div className="section-title">Atacar — {ataqueAtual.nome}</div>
        <div className="opt-card" style={{ borderStyle: 'solid' }} onClick={() => escolherOpcaoDesarmado('dano')}>
          <div className="opt-card-name">👊 Dano</div>
          <div className="opt-card-desc">Jogada de ataque; se acertar, dano Contundente (o fluxo de sempre).</div>
        </div>
        <div className="opt-card" style={{ borderStyle: 'solid' }} onClick={() => escolherOpcaoDesarmado('empurrar')}>
          <div className="opt-card-name">🤼 Empurrar</div>
          <div className="opt-card-desc">
            Sem jogada de ataque: o alvo faz salvaguarda de Destreza ou Força. Falhou: você o empurra 1,5 m ou impõe Caído.
          </div>
        </div>
        <div className="opt-card" style={{ borderStyle: 'solid' }} onClick={() => escolherOpcaoDesarmado('imobilizar')}>
          <div className="opt-card-name">🤝 Imobilizar</div>
          <div className="opt-card-desc">
            Sem jogada de ataque: o alvo faz salvaguarda de Força ou Destreza. Falhou: fica Imobilizado. Precisa de uma mão livre.
          </div>
        </div>
        <div className="label" style={{ marginTop: 4 }}>
          Empurrar e Imobilizar gastam um dos seus ataques desta ação Atacar.
        </div>
      </>
    );
  }

  if (escolhendoAtaque && ataqueAtual) {
    return (
      <>
        <div className="section-title">Atacar — {ataqueAtual.nome}</div>
        <div className="opt-card" style={{ borderStyle: 'solid' }} onClick={() => escolherAtaque(false)}>
          <div className="opt-card-name">🗡 Ataque Normal</div>
        </div>
        <div className="opt-card" style={{ borderStyle: 'solid' }} onClick={() => escolherAtaque(true)}>
          <div className="opt-card-name">😤 Ataque Imprudente</div>
          <div className="opt-card-desc">
            Vantagem em jogadas de ataque baseadas em Força até o início do seu próximo turno — mas jogadas de ataque
            contra você também têm Vantagem nesse período (o app não simula ataques de inimigos). Vale pro turno
            inteiro, não só esse ataque.
          </div>
        </div>
      </>
    );
  }

  const blocos: BlocoPainel[] = [
    { grupo: 'topo', no: (
      ataqueAtual && (
              <div className={styles.row} onClick={tocarAtacar}>
                <div className={styles.rowName}>
                  🗡 Atacar — {ataqueAtual.nome}{' '}
                  {numAtaques > 1 ? `(ataque ${Math.min(ataquesFeitos + 1, numAtaques)}/${numAtaques})` : ''}
                  {ataqueImprudenteAtivo && ataquesFeitos > 0 ? ' · 😤 Imprudente' : ''}
                </div>
                <div className={styles.rowDesc}>
                  {ataqueAtual.descricao}
                  {detalhesAtivo && (
                    <>
                      {' '}
                      {numAtaques > 1
                        ? `Ataque Extra: você tem direito a ${numAtaques} ataques nesse turno — toque de novo depois de rolar o dano.`
                        : 'Equipe uma arma na Mochila pra trocar; sem nada na Mão Principal, é Ataque Desarmado.'}
                    </>
                  )}
                </div>
              </div>
            )
    ) },
    { grupo: 'Paladino', no: (
      armaSagradaDisponivel && armaSagradaElegivel && !armaSagradaAtiva && (
              <div
                className={styles.row}
                style={usosCanalizarRestantes <= 0 ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                onClick={onUsarArmaSagrada}
              >
                <div className={styles.rowName}>⚔️ Arma Sagrada</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    Imbui {ataqueAtual?.nome ?? 'a arma equipada'} com energia positiva: +{Math.max(1, modCarisma)} no
                    acerto com ela e dano Radiante à escolha, até você encerrar. Gasta 1 uso de Canalizar Divindade.
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'Bárbaro', no: (
      ataqueAtual && temGolpeBrutal && ataqueImprudenteAtivo && !golpeBrutalUsadoTurno && (
              <div className={styles.row} onClick={usarGolpeBrutal}>
                <div className={styles.rowName}>🔨 Golpe Brutal — {ataqueAtual.nome}</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    Renuncia à Vantagem do Ataque Imprudente NESSE ataque. Se acertar, +{golpeBrutalDados}d10 de dano e você
                    escolhe o efeito depois de rolar. 1x por turno.
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'Outras', no: (
      ataqueAtual && podeOferecerCortar && (
              <div className={styles.row} onClick={onConfirmarCortarReduzirAZero}>
                <div className={styles.rowName}>☠ Reduziu o alvo a 0 PV?</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    Confirma manualmente (o app não sabe o PV do inimigo) — libera "Cortar" na Ação Bônus: 1 ataque extra
                    com a mesma arma. Acerto Crítico já libera sozinho.
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'Outras', no: (
      ataqueAtual && temGolpeDeEscudo && !golpeDeEscudoUsadoTurno && (
              <div className={styles.row} onClick={onUsarGolpeDeEscudo}>
                <div className={styles.rowName}>🛡 Golpe de Escudo</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    Ao acertar com essa arma: Salv. Força do alvo — falha empurra 1,5m ou derruba (Caído), à sua escolha.
                    1x por turno.
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'Guerreiro', no: (
      surtoMax > 0 && (
              <div
                className={styles.row}
                style={surtoDesabilitado ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                onClick={onUsarSurto}
              >
                <div className={styles.rowName}>💥 Surto de Ação</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    Ganha uma ação extra nesse turno — não gasta sua Ação normal. {surtoRestantes}/{surtoMax} usos
                    {surtoUsadoTurno ? ' (já usado nesse turno)' : ''}.
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'topo', no: (
      conjura && (
              <div
                className={styles.row}
                style={desvantagemForcaDestreza ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                onClick={abrirLista}
              >
                <div className={styles.rowName}>✨ Usar Magia</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    {desvantagemForcaDestreza
                      ? 'Bloqueado — Armadura equipada sem treinamento impede conjurar magias.'
                      : 'Conjurar Truque ou Magia Preparada'}
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'Espécie', no: (
      maosCurativasDisponivel && (
              <>
                <div
                  className={styles.row}
                  style={maosCurativasGasto ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                  onClick={usarMaosCurativas}
                >
                  <div className={styles.rowName}>🙌 Mãos Curativas</div>
                  {detalhesAtivo && (
                    <div className={styles.rowDesc}>
                      Ação Usar Magia — toque uma criatura, jogue {dadosMaosCurativas}d4 e ela recupera esse total em
                      Pontos de Vida. 1x — recupera no Descanso Longo.
                    </div>
                  )}
                </div>
                {maosCurativasGasto && (
                  <div className="label" style={{ marginTop: 6 }}>
                    já usado — descanse pra recuperar.
                  </div>
                )}
              </>
            )
    ) },
    { grupo: 'Talento Selvagem', no: (
      sussurradorMentalDisponivel && (
              <>
                <div
                  className={styles.row}
                  style={sussurradorMentalGasto ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                  onClick={usarSussurradorMental}
                >
                  <div className={styles.rowName}>🧠 Telepatia Limitada</div>
                  {detalhesAtivo && (
                    <div className={styles.rowDesc}>
                      Escolha 1 criatura vista a até 36m e estabeleça conexão telepática por 1 hora, enquanto ficarem a
                      até 36m um do outro — precisa idioma em comum. 1x — recupera no Descanso Curto ou Longo.
                    </div>
                  )}
                </div>
                {sussurradorMentalGasto && (
                  <div className="label" style={{ marginTop: 6 }}>
                    já usado — descanse (curto ou longo) pra recuperar.
                  </div>
                )}
              </>
            )
    ) },
    { grupo: 'Espécie', no: (
      falarComAnimaisGnomoDisponivel && (
              <>
                <div className={styles.slotCounter}>
                  <span>Falar com Animais (Traço de Gnomo):</span>
                  <TickPips total={usosFalarComAnimaisGnomoMaximo} usados={usosFalarComAnimaisGnomoMaximo - usosFalarComAnimaisGnomoRestantes} />
                </div>
                <div
                  className={styles.row}
                  style={usosFalarComAnimaisGnomoRestantes <= 0 ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                  onClick={usarFalarComAnimaisGnomo}
                >
                  <div className={styles.rowName}>🐾 Falar com Animais (Traço de Gnomo)</div>
                  {detalhesAtivo && (
                    <div className={styles.rowDesc}>
                      Grátis (sem gastar Espaço de Magia) — compreende e conversa com Feras por 10 minutos. Gasta 1 uso,
                      todos voltam no Descanso Longo.
                    </div>
                  )}
                </div>
                {usosFalarComAnimaisGnomoRestantes <= 0 && (
                  <div className="label" style={{ marginTop: 6 }}>
                    sem usos grátis disponíveis — descanse pra recuperar.
                  </div>
                )}
              </>
            )
    ) },
    { grupo: 'Paladino', no: (
      temRepudiarInimigos && (
              <>
                <div className={styles.slotCounter}>
                  <span>Canalizar Divindade:</span>
                  <TickPips total={usosCanalizarMaximo} usados={usosCanalizarMaximo - usosCanalizarRestantes} cor={corDoRecursoDaClasse('Paladino')} />
                </div>
                <div
                  className={styles.row}
                  style={usosCanalizarRestantes <= 0 ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                  onClick={onUsarRepudiarInimigos}
                >
                  <div className={styles.rowName}>😱 Repudiar Inimigos</div>
                  {detalhesAtivo && (
                    <div className={styles.rowDesc}>
                      Escolha até {Math.max(1, modCarisma)} criatura(s) à vista, a até 18m — cada uma faz salvaguarda de
                      Sabedoria (CD {cdRepudiarInimigos ?? '—'}) ou fica Amedrontada por 1 minuto (ou até sofrer dano).
                      Enquanto Amedrontada assim, só pode fazer 1 das 3: mover-se, Ação ou Ação Bônus. Aplique
                      manualmente — o app não tem ficha dos inimigos. Gasta 1 uso de Canalizar Divindade.
                    </div>
                  )}
                </div>
                {usosCanalizarRestantes <= 0 && (
                  <div className="label" style={{ marginTop: 6 }}>
                    sem usos disponíveis — descanse pra recuperar.
                  </div>
                )}
              </>
            )
    ) },
    { grupo: 'Outras', no: (
      (
            <div
              className={styles.row}
              onClick={() =>
                onEscolher('💨 Desengajar', 'Seu movimento não provoca Ataques de Oportunidade pelo resto do turno.')
              }
            >
              <div className={styles.rowName}>💨 Desengajar</div>
              {detalhesAtivo && (
                <div className={styles.rowDesc}>Seu movimento não provoca Ataques de Oportunidade pelo resto do turno</div>
              )}
            </div>
            )
    ) },
    { grupo: 'Monge', no: (
      explosaoElementalDisponivel && (
              <>
                <div className={styles.slotCounter}>
                  <span>Pontos de Foco:</span>
                  <TickPips total={pontosDeFocoMaximo} usados={pontosDeFocoMaximo - pontosDeFocoRestantes} cor={corDoRecursoDaClasse('Monge')} quebrarACada={10} />
                </div>
                <div
                  className={styles.row}
                  style={pontosDeFocoRestantes < CUSTO_FOCO_EXPLOSAO_ELEMENTAL ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                  onClick={onExplosaoElemental}
                >
                  <div className={styles.rowName}>💥 Explosão Elemental</div>
                  {detalhesAtivo && (
                    <div className={styles.rowDesc}>
                      Gasta {CUSTO_FOCO_EXPLOSAO_ELEMENTAL} Pontos de Foco: Esfera de 6m de raio a até 36m. Salvaguarda de Destreza — falha: 3 dados
                      de Artes Marciais do tipo escolhido; sucesso: metade.
                    </div>
                  )}
                </div>
              </>
            )
    ) },
    { grupo: 'Outras', no: (
      acoesBase.map((a) => (
                <div key={a.nome} className={styles.row} onClick={() => tocarAcaoComTeste(a)}>
                  <div className={styles.rowName}>
                    {a.icone} {a.nome}
                  </div>
                  {detalhesAtivo && <div className={styles.rowDesc}>{a.desc}</div>}
                </div>
            ))
    ) },
  ];

  return <GruposDoPainel blocos={blocos} />;
}
