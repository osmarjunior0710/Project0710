import type { AtaqueResolvido } from '../../../core/ataque';
import { useState } from 'react';
import type { Magia } from '../../../data/rulesets/dnd2024/magias';
import type { Pet } from '../../../core/pets';
import { iconesMagia } from '../../../core/classificarMagia';
import { decidirConjuracao, type DisciplinaPosConjuracaoPendente } from '../../../core/conjurarMagia';
import {
  cdConjuracao,
  circulosDisponiveisParaConjurar,
  modAcertoConjuracaoPorClasse,
  type EspacoDeMagiaAtivo,
  type MagiaComClasseOpcional,
  type ResumoConjuracaoPorClasse,
} from '../../../core/magiasPersonagem';
import type { ExplicacaoCalculo } from '../../../core/calculoPersonagem';
import { danoComCritico } from '../../../core/danoCritico';
import { truqueElegivelTruquePotente, sobrecargaElegivel, danoMaximoSobrecarga, danoNecroticoSobrecarga } from '../../../core/evocador';
import { useRoll } from '../../roll/RollContext';
import { ofertaMenteAgucada } from '../../roll/ofertaMenteAgucada';
import { elegivelTrocaTipoDeDanoTalentoSelvagem } from '../../../core/talentosSelvagens';
import MagiaComDescricao from '../../components/MagiaComDescricao';
import type { PedidoEscolhaDeEfeito } from '../../components/EscolherEfeitoModal';
import PillsMagia from '../../components/PillsMagia';
import TickPips from '../../components/TickPips';
import { corDoRecursoDaClasse } from '../../../core/corRecursoClasse';
import type { PreferenciasPillsMagia } from '../../../core/preferenciasPillsMagia';
import styles from './PanelRows.module.css';
import GruposDoPainel, { type BlocoPainel } from './GruposDoPainel';

interface ReacaoPanelContentProps {
  /** `true` = Armadura equipada sem treinamento — bloqueia conjurar
   * magia de Reação (SDD "Penalidades por Falta de Proficiência", ver
   * `core/proficienciaArmadura.ts`). */
  desvantagemForcaDestreza: boolean;
  onEscolher: (nome: string, desc: string) => void;
  /** Ataque já resolvido (arma Corpo a Corpo ou Desarmado); `null` = sem classe definida. */
  ataqueOportunidade: AtaqueResolvido | null;
  armaPrincipalADistancia: boolean;
  onAtaqueDeOportunidade: () => void;
  /** Magia com `ataqueOuSalvaguarda` de tipo salvaguarda — abre o Modal
   * de Salvaguarda (CD + atributo + sucesso/falha), que vive em
   * CombatTab. Reação nunca faz upcast, então `circuloUsado` é sempre
   * `magia.circulo`. */
  onAbrirSalvaguarda: (magia: Magia, circuloUsado: number, avisoDisciplina?: string | null, classeDonaDaMagia?: string | null) => void;
  /** `classeNome` opcional — Reação sempre gasta da classe ATIVA (sem
   * ponte de Magia de Pacto ainda, ver PENDENCIAS.md "Painel de Reação
   * ainda usa a lista plana antiga"), então quem chama pode omitir. */
  gastarSlotCirculo: (circulo: number, classeNome?: string) => boolean;
  /** Espaços de Magia do pool que está conjurando agora e quantos já foram
   * gastos por círculo — decidem quais magias de Reação aparecem como
   * disponíveis (mesma regra do picker de "Usar Magia": precisa sobrar
   * espaço de um círculo >= o da magia). */
  espacos: EspacoDeMagiaAtivo[];
  espacosGastosPorCirculo: Record<number, number>;
  /** Aplica a cura de magia no PV E dispara o efeito visual de Cura
   * ("Me curar", ver `RollDadosOptions.confirmarAlvoCura` e
   * `FichaShell.tsx` `onCuraDeMagiaAplicada`). */
  onCuraDeMagiaAplicada: (total: number) => void;
  /** Nível do personagem — pro Aprimoramento de Truque (dano escala
   * nos níveis 5/11/17, ver `calcularDanoMagia`). */
  nivel: number;
  conjura: boolean;
  magiasReacao: MagiaComClasseOpcional[];
  modAcertoConjuracao: number | null;
  /** Resumo de conjuração por classe — ver `CombatTab.tsx`. */
  resumosPorClasse: ResumoConjuracaoPorClasse[];
  /** Quebra do `modAcertoConjuracao` pro popup de rolagem (B7) —
   * `null` nos mesmos casos que `modAcertoConjuracao`. */
  explicacaoAcertoConjuracao: ExplicacaoCalculo | null;
  /** NOME do truque vinculado a Explosão Agonizante + mod. de Carisma
   * — ver `MagiasTab.tsx`/`core/invocacoesMisticas.ts`. Nenhum truque
   * de ataque de Bruxo é Reação hoje, mas o parâmetro é obrigatório em
   * `decidirConjuracao` — mantém a assinatura igual nos 3 painéis. */
  truqueVinculadoAgonizante: string | undefined;
  modCarisma: number;
  truquePotenteAtivo: boolean;
  evocacaoPotencializadaAtiva: boolean;
  sobrecargaAtiva: boolean;
  sobrecargaUsosDesdeDescanso: number;
  onUsarSobrecarga: () => void;
  /** Aplica dano direto ao PV (delta negativo) — usado pelo dano
   * Necrótico auto-infligido de Sobrecarga. Mesma função pura de
   * `FichaShell.tsx` `alterarPv`. */
  onAlterarPv: (delta: number) => void;
  /** Abre a tela de escolha "Rolar Dano vs. Sobrecarga" — vive em
   * `CombatTab.tsx` (mesmo padrão de `onAbrirSalvaguarda`), NUNCA
   * renderizada aqui dentro (ver `useUsarMagiaPainel.tsx` pro motivo:
   * `SidePanel` usa `transform`, que quebra `position: fixed`). `null`
   * fecha a tela. */
  onAbrirEscolhaSobrecarga: (
    dados: { nomeMagia: string; danoMaximo: number; aoRolarNormal: () => void; aoUsarSobrecarga: () => void } | null,
  ) => void;
  detalhesAtivo: boolean;
  contraEncantamentoDisponivel: boolean;
  palavrasDeInterrupcaoDisponivel: boolean;
  usosInspiracaoMaximo: number;
  usosInspiracaoRestantes: number;
  tamanhoDadoInspiracao: number;
  onUsarInspiracao: () => boolean;
  /** Ancestralidade Gigante (Golias) — só aparece quando a opção
   * escolhida na criação for uma dessas 2 (reação). */
  resistenciaDaPedraDisponivel: boolean;
  trovaoDaTempestadeDisponivel: boolean;
  usosAncestralidadeGiganteMaximo: number;
  usosAncestralidadeGiganteRestantes: number;
  onUsarAncestralidadeGigante: () => boolean;
  modConstituicaoAtual: number;
  /** Colheita Macabra (Necromante, "Grimório de Necromancia") — `true` =
   * característica desbloqueada. Reação nunca faz upcast, então o
   * círculo do espaço gasto é sempre `m.circulo`. */
  colheitaMacabraDisponivel: boolean;
  onColheitaMacabraDisponivel: (cura: number) => void;
  /** Colheita dos Mortos (Necromante, nível 10) — `true` = personagem
   * tem a característica (independe de estar Ensanguentado agora). */
  colheitaDosMortosDisponivel: boolean;
  /** `true` = PV atual em metade ou menos do máximo — só assim a
   * Reação pode ser usada de verdade (ver `personagemEnsanguentado`
   * em `core/necromante.ts`). */
  personagemEnsanguentado: boolean;
  /** Pets Morto-Vivo elegíveis, cada um já com a cura calculada pro
   * ND dele (ver `opcoesColheitaDosMortos`). */
  opcoesColheitaDosMortos: { pet: Pet; cura: number }[];
  onColheitaDosMortos: (petId: string, cura: number) => void;
  /** Mestre da Morte (Necromante, nível 14) — metade Reação: `true` =
   * característica desbloqueada (independe de ter algum Morto-Vivo em
   * 0 PV agora). */
  mestreDaMorteExplosaoDisponivel: boolean;
  /** `true` = existe pelo menos 1 Morto-Vivo controlado em 0 PV agora
   * (ver `algumMortoVivoEm0PV` em `core/necromante.ts`) — só assim a
   * Reação pode ser usada de verdade, independente de como o pet
   * chegou a 0 (dano manual na aba Pets ou Colheita dos Mortos). */
  mestreDaMorteExplosaoLiberada: boolean;
  /** Modificador de Inteligência do personagem — dano da explosão
   * (2d10 + esse valor). */
  modIntAtual: number;
  /** Ramos da Árvore (Bárbaro, Trilha da Árvore do Mundo, nível 6) —
   * `true` = Fúria ativa + nível 6+. Sem dano/rolagem pro app: só abre
   * o popup de CD + Sucesso/Falha (`onAbrirRamosDaArvore`, vive em
   * `CombatTab.tsx`, mesmo padrão de Golpe de Escudo). */
  ramosDaArvoreDisponivel: boolean;
  onAbrirRamosDaArvore: () => void;
  /** Quais pills de info aparecem em cada linha de magia — preferência
   * do aparelho (ver `core/preferenciasPillsMagia.ts`). */
  preferenciasPillsMagia: PreferenciasPillsMagia;
  /** Nível de Monge (não o nível total do personagem) — Queda Lenta só
   * aparece a partir do nível 4, e a redução de dano é 5× esse valor
   * (sem rolagem, ver `DND-Regras.md`/planilha). `0` quando não é
   * Monge. */
  nivelMonge: number;
  /** Resultado informativo SEM rolagem (ex.: Queda Lenta) — abre
   * `AvisoModal.tsx` em vez de só deixar como `feedback` no corpo da
   * aba (fácil de não notar, ver `AvisoModal.tsx`). Também marca a
   * Reação como usada e fecha o painel, igual `onEscolher`. */
  onAbrirAvisoReacao: (titulo: string, texto: string) => void;
  /** Defletir Ataques (Monge nível 3) — ver `usarDefletirAtaques` em `CombatTab.tsx`. */
  onDefletirAtaques: () => void;
  /** Esquiva Sobrenatural (Ladino 5): abre a janela do dano, que vive em `CombatTab.tsx`. */
  esquivaSobrenaturalDisponivel: boolean;
  onEsquivaSobrenatural: () => void;
  /** Retaliação Psíquica (Psiônico UA, E4d-c) — ver `usarRetaliacaoPsiquica` em
   * `CombatTab.tsx`. `disponivel` já cobre ter a disciplina E >=1 Dado de Energia. */
  retaliacaoPsiquica: { disponivel: boolean; dadosRestantes: number };
  onRetaliacaoPsiquica: () => void;
  /** Campo de Rebatimento (Psiônico, subclasse Psicinético, nível 6, E6c-d) — mesmo formato de
   * `retaliacaoPsiquica` acima. */
  campoDeRebatimento: { disponivel: boolean; dadosRestantes: number };
  onCampoDeRebatimento: () => void;
  /** Linha de pips "Dados de Energia Psiônica" no topo do grupo Psiônico (pedido do Osmar,
   * E6c-d) — mesmo padrão da linha de Inspiração de Bardo acima, pra não precisar repetir o
   * número restante no texto de cada característica que gasta esse recurso. */
  dadosEnergiaPsionica: { maximo: number; restantes: number; lados: number };
  /** Disciplinas Psiônicas pós-conjuração (Psiônico UA, E4c) — mesmo
   * padrão de `useUsarMagiaPainel.tsx` (Reação também tem conceito de
   * turno, mesmo critério). */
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
  /** Biocinese (Talento Selvagem, E7) — "quando magia sua cura PV, pode
   * rolar 1d4 extra e somar" (ver `core/talentosSelvagens.ts`). */
  temBiocineseAtiva: boolean;
  /** Grupo A dos Talentos Selvagens (Atmocinese/Criocinese/Pirocinese,
   * E7 — ver `core/talentosSelvagens.ts`) — mesmo padrão de
   * `useUsarMagiaPainel.tsx` (Reação também tem conceito de turno). */
  tipoDanoTrocaTalentoSelvagem: string | null;
  trocaTipoDeDanoTalentoSelvagemUsadaTurno: boolean;
  onUsarTrocaTipoDeDanoTalentoSelvagem: () => void;
  /** Abre a escolha "Normal vs. Opção X" — vive em `CombatTab.tsx`
   * (mesmo padrão de `onAbrirEscolhaSobrecarga`), NUNCA renderizada
   * aqui dentro: este painel fica montado dentro de um `SidePanel` com
   * `transform`, que quebra `position: fixed` de um popup renderizado
   * aqui (ver `useUsarMagiaPainel.tsx`). */
  onAbrirEscolhaDeEfeito: (pedido: PedidoEscolhaDeEfeito) => void;
}

export default function ReacaoPanelContent({
  desvantagemForcaDestreza,
  onEscolher,
  ataqueOportunidade,
  armaPrincipalADistancia,
  onAtaqueDeOportunidade,
  onAbrirSalvaguarda,
  gastarSlotCirculo,
  espacos,
  espacosGastosPorCirculo,
  onCuraDeMagiaAplicada,
  nivel,
  conjura,
  magiasReacao,
  modAcertoConjuracao,
  resumosPorClasse,
  explicacaoAcertoConjuracao,
  truqueVinculadoAgonizante,
  modCarisma,
  truquePotenteAtivo,
  evocacaoPotencializadaAtiva,
  sobrecargaAtiva,
  sobrecargaUsosDesdeDescanso,
  onUsarSobrecarga,
  onAlterarPv,
  onAbrirEscolhaSobrecarga,
  detalhesAtivo,
  contraEncantamentoDisponivel,
  palavrasDeInterrupcaoDisponivel,
  usosInspiracaoMaximo,
  usosInspiracaoRestantes,
  tamanhoDadoInspiracao,
  onUsarInspiracao,
  resistenciaDaPedraDisponivel,
  trovaoDaTempestadeDisponivel,
  usosAncestralidadeGiganteMaximo,
  usosAncestralidadeGiganteRestantes,
  onUsarAncestralidadeGigante,
  modConstituicaoAtual,
  colheitaMacabraDisponivel,
  onColheitaMacabraDisponivel,
  colheitaDosMortosDisponivel,
  personagemEnsanguentado,
  opcoesColheitaDosMortos,
  onColheitaDosMortos,
  mestreDaMorteExplosaoDisponivel,
  mestreDaMorteExplosaoLiberada,
  modIntAtual,
  ramosDaArvoreDisponivel,
  onAbrirRamosDaArvore,
  preferenciasPillsMagia,
  nivelMonge,
  onAbrirAvisoReacao,
  onDefletirAtaques,
  esquivaSobrenaturalDisponivel,
  onEsquivaSobrenatural,
  retaliacaoPsiquica,
  onRetaliacaoPsiquica,
  campoDeRebatimento,
  onCampoDeRebatimento,
  dadosEnergiaPsionica,
  disciplinasPsionicasConhecidas,
  disciplinaPsionicaBloqueadaNoTurno,
  onDisciplinaPosConjuracaoDisponivel,
  menteAgucadaAtiva,
  transeDestrutivoAtiva,
  menteAgucadaAnotado,
  menteAgucadaUsadaNoTurno,
  onMenteAgucadaTrocada,
  temBiocineseAtiva,
  tipoDanoTrocaTalentoSelvagem,
  trocaTipoDeDanoTalentoSelvagemUsadaTurno,
  onUsarTrocaTipoDeDanoTalentoSelvagem,
  onAbrirEscolhaDeEfeito,
}: ReacaoPanelContentProps) {
  const [aviso, setAviso] = useState<string | null>(null);
  const [telaColheitaDosMortos, setTelaColheitaDosMortos] = useState(false);
  const { rolarD20, rolarDados } = useRoll();

  function usarColheitaDosMortos(petId: string, cura: number) {
    onColheitaDosMortos(petId, cura);
    setTelaColheitaDosMortos(false);
    onEscolher('💀 Colheita dos Mortos', `Morto-Vivo reduzido a 0 PV — você recupera ${cura} Pontos de Vida.`);
  }

  /** Grupo A Talento Selvagem — abre a escolha (se elegível) antes de
   * `continuar` conjurar de verdade, repassando o texto escolhido como
   * `avisoExtra` — mesmo padrão de `useUsarMagiaPainel.tsx`, via
   * `onAbrirEscolhaDeEfeito` (nunca um `EscolherEfeitoModal` guardado
   * aqui dentro — ver doc-comment da prop). */
  function conjurarComEscolhaDeTipo(m: Magia, continuar: (avisoExtra: string | null) => void) {
    if (!elegivelTrocaTipoDeDanoTalentoSelvagem(m.danoBaseTipo, tipoDanoTrocaTalentoSelvagem, trocaTipoDeDanoTalentoSelvagemUsadaTurno)) {
      continuar(null);
      return;
    }
    onAbrirEscolhaDeEfeito({
      titulo: '🎯 Qual tipo de dano foi dado?',
      opcoes: [
        { nome: 'Normal', texto: 'O tipo de dano normal da magia.' },
        { nome: tipoDanoTrocaTalentoSelvagem!, texto: 'Talento Selvagem: troca o tipo de dano (1x/turno) — efeito só narrativo.' },
      ],
      onEscolher: (nomes) => {
        const escolhido = nomes[0];
        if (escolhido === tipoDanoTrocaTalentoSelvagem) {
          onUsarTrocaTipoDeDanoTalentoSelvagem();
          continuar(`🎯 Tipo de dano: ${escolhido}.`);
        } else {
          continuar(null);
        }
      },
      onFechar: () => continuar(null),
    });
  }

  function conjurarMagia(m: Magia, classeDonaDaMagia: string | null, avisoExtra: string | null = null) {
    if (desvantagemForcaDestreza) return;
    // Reação não tem tela de escolha de círculo: gasta o MENOR espaço que
    // ainda sirva (>= círculo da magia) — regra normal de conjurar com
    // espaço maior quando o do círculo já acabou.
    const circuloUsado = m.circulo === 0 ? 0 : (circulosDisponiveisParaConjurar(m.circulo, espacos, espacosGastosPorCirculo)[0] ?? null);
    if (circuloUsado === null) {
      setAviso(`Sem Espaço de Magia disponível pra ${m.nome} (${m.circulo}º círculo ou maior). Veja a aba Magias pra saber quando recupera.`);
      return;
    }
    if (m.circulo > 0 && !gastarSlotCirculo(circuloUsado)) {
      setAviso(`Sem Espaço de Magia de ${circuloUsado}º círculo disponível. Veja a aba Magias pra saber quando recupera.`);
      return;
    }
    setAviso(null);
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
      m.circulo === 0 ? 0 : circuloUsado,
      nivel,
      modAcertoReal,
      colheitaMacabraDisponivel,
      m.circulo > 0,
      truqueVinculadoAgonizante,
      modCarisma,
      explicacaoReal,
      evocacaoPotencializadaAtiva,
      modIntAtual,
      disciplinasPsionicasConhecidas,
      disciplinaPsionicaBloqueadaNoTurno,
    );
    if (resultado.curaColheitaMacabra !== null) {
      onColheitaMacabraDisponivel(resultado.curaColheitaMacabra);
    }
    // Insinuação do Id/Pensamentos Destrutivos sempre vêm de magia com
    // salvaguarda — ver o mesmo comentário em `useUsarMagiaPainel.tsx`.
    if (resultado.disciplinaPosConjuracao) {
      // Reação — TEM conceito de turno (ver
      // `DisciplinaPosConjuracaoPendente.temContextoDeTurno`).
      if (resultado.mecanica === 'salvaguarda') {
        const circuloReal = m.circulo === 0 ? m.circulo : circuloUsado;
        onEscolher(`✨ ${m.nome}`, [resultado.textoFeedback, avisoExtra].filter(Boolean).join(' '));
        onDisciplinaPosConjuracaoDisponivel({
          ...resultado.disciplinaPosConjuracao,
          temContextoDeTurno: true,
          aoResolverSalvaguarda: (aviso) => onAbrirSalvaguarda(m, circuloReal, [aviso, avisoExtra].filter(Boolean).join('\n\n') || null, classeDonaDaMagia),
        });
        return;
      }
      onDisciplinaPosConjuracaoDisponivel({ ...resultado.disciplinaPosConjuracao, temContextoDeTurno: true });
    }
    if (resultado.rollAcerto) {
      const dano = resultado.danoPendente;
      rolarD20({
        ...resultado.rollAcerto,
        confirmarAcerto: {
          onAcertou: ({ critico }) => {
            if (!dano) return;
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
                // Reação — TEM conceito de turno.
                ofertaTrocaDeDado: ofertaMenteAgucada(
                  dano.tipo,
                  menteAgucadaAtiva,
                  menteAgucadaAnotado,
                  menteAgucadaUsadaNoTurno,
                  true,
                  onMenteAgucadaTrocada,
                ),
                // Transe Destrutivo (Psicinético nível 6, E6c-f) — mesmo par
                // `m.circulo > 0` já usado acima em `decidirConjuracao` pra excluir truque.
                transeDestrutivoElegivel: transeDestrutivoAtiva && m.circulo > 0,
              });
            };
            if (sobrecargaElegivel(m, circuloUsado, sobrecargaAtiva)) {
              onAbrirEscolhaSobrecarga({
                nomeMagia: m.nome,
                danoMaximo: danoMaximoSobrecarga(dano.quantidade, dano.lados, dano.mod, critico),
                aoRolarNormal: () => {
                  onAbrirEscolhaSobrecarga(null);
                  rolarNormal();
                },
                aoUsarSobrecarga: () => {
                  onAbrirEscolhaSobrecarga(null);
                  const max = danoMaximoSobrecarga(dano.quantidade, dano.lados, dano.mod, critico);
                  onEscolher(`✨ ${m.nome}`, `☠️ Sobrecarga — ${max} de dano máximo${critico ? ' (Crítico)' : ''}`);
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
                  onEscolher(`✨ ${m.nome}`, `Truque Potente — ${Math.floor(totalRolado / 2)} de dano (metade, sem efeitos adicionais)`),
              },
            });
          },
        },
      });
      onEscolher(`✨ ${m.nome}`, [resultado.textoFeedback, avisoExtra].filter(Boolean).join(' '));
      return;
    }
    if (resultado.mecanica === 'salvaguarda') {
      onEscolher(`✨ ${m.nome}`, [resultado.textoFeedback, avisoExtra].filter(Boolean).join(' '));
      onAbrirSalvaguarda(m, m.circulo === 0 ? m.circulo : circuloUsado, avisoExtra, classeDonaDaMagia);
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
      rolarDados({
        ...resultado.rollDano,
        confirmarFechamento: {},
        // Ataque-acerto na Reação — TEM conceito de turno.
        ofertaTrocaDeDado: ofertaMenteAgucada(
          resultado.rollDano.tipo,
          menteAgucadaAtiva,
          menteAgucadaAnotado,
          menteAgucadaUsadaNoTurno,
          true,
          onMenteAgucadaTrocada,
        ),
      });
    }
    onEscolher(`✨ ${m.nome}`, [resultado.textoFeedback, avisoExtra].filter(Boolean).join(' '));
  }

  function usarContraEncantamento() {
    rolarD20({
      label: 'Contra-Encantamento (nova salvaguarda)',
      formula: '1d20 com Vantagem + seu mod. de salvaguarda',
      mod: 0,
      vantagem: 'vantagem',
      categoria: 'atributoOuSalvaguarda',
    });
    onEscolher(
      '🎶 Contra-Encantamento',
      'Some seu modificador de salvaguarda (ou o de quem está sendo protegido, se não for você) ao resultado mostrado.',
    );
  }

  function usarResistenciaDaPedra() {
    if (!onUsarAncestralidadeGigante()) return;
    rolarDados({
      label: 'Resistência da Pedra — Redução de Dano',
      formula: `1d12 + ${modConstituicaoAtual}`,
      quantidade: 1,
      lados: 12,
      mod: modConstituicaoAtual,
    });
    onEscolher('🪨 Resistência da Pedra', 'Reduza o dano que você sofreu pelo total mostrado.');
  }

  function usarExplosaoMestreDaMorte() {
    rolarDados({
      label: 'Mestre da Morte — Explosão Necrótica',
      formula: `2d10 + ${modIntAtual}`,
      quantidade: 2,
      lados: 10,
      mod: modIntAtual,
    });
    const cd = modAcertoConjuracao !== null ? cdConjuracao(modAcertoConjuracao) : null;
    onEscolher(
      '💥 Mestre da Morte — Explosão',
      `Cada criatura à sua escolha a até 3m do Morto-Vivo sofre esse dano Necrótico${cd !== null ? ` (salvaguarda de Destreza, CD ${cd}, reduz à metade)` : ''}.`,
    );
  }

  function usarTrovaoDaTempestade() {
    if (!onUsarAncestralidadeGigante()) return;
    rolarDados({ label: 'Trovão da Tempestade — Dano', formula: '1d8', quantidade: 1, lados: 8, mod: 0 });
    onEscolher('⚡ Trovão da Tempestade', 'Causa esse dano Trovejante à criatura que te acertou (até 18m).');
  }

  /** Queda Lenta (Monge nível 4) — sem rolagem, a redução já é um
   * valor fixo (5 × nível de Monge); só avisa o jogador, que desconta
   * manualmente do dano de queda nos botões −5/−1/Manual já
   * existentes (mesmo padrão de "a ficha nunca calcula dano recebido
   * sozinha"). Abre popup (`AvisoModal.tsx`) em vez de só feedback no
   * corpo da aba — pedido do Osmar, 2026-10. */
  function usarQuedaLenta() {
    onAbrirAvisoReacao('🍃 Queda Lenta', `Reduza o dano da queda em ${nivelMonge * 5} (5 × seu nível de Monge).`);
  }

  function usarPalavrasDeInterrupcao() {
    if (!onUsarInspiracao()) return;
    rolarDados({
      label: 'Palavras de Interrupção',
      formula: `1d${tamanhoDadoInspiracao}`,
      quantidade: 1,
      lados: tamanhoDadoInspiracao,
      mod: 0,
    });
    onEscolher(
      '🗯 Palavras de Interrupção',
      'Subtraia o resultado mostrado do dano, ou do resultado do teste/ataque da criatura (pode virar fracasso).',
    );
  }

  const semUsosInspiracao = usosInspiracaoRestantes <= 0;

  if (telaColheitaDosMortos) {
    return (
      <>
        <div className="section-title">Colheita dos Mortos — escolha o Morto-Vivo</div>
        <div className="label" style={{ marginBottom: 8 }}>
          Ele é reduzido a 0 Pontos de Vida; você recupera PV igual ao seu nível de Mago.
        </div>
        {opcoesColheitaDosMortos.map(({ pet, cura }) => (
          <div key={pet.id} className={styles.row} onClick={() => usarColheitaDosMortos(pet.id, cura)}>
            <div className={styles.rowName}>💀 {pet.nome}</div>
            {detalhesAtivo && <div className={styles.rowDesc}>Recupera {cura} Pontos de Vida.</div>}
          </div>
        ))}
        <div className={styles.row} onClick={() => setTelaColheitaDosMortos(false)}>
          <div className={styles.rowName}>← Voltar</div>
        </div>
      </>
    );
  }

  const blocos: BlocoPainel[] = [
    { grupo: 'topo', no: (
      ataqueOportunidade && (
              <div className={styles.row} onClick={onAtaqueDeOportunidade}>
                <div className={styles.rowName}>⚔ Ataque de Oportunidade — {ataqueOportunidade.nome}</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    Um inimigo que você vê saiu do seu alcance: ataque antes que ele se afaste. {ataqueOportunidade.descricao}
                    {armaPrincipalADistancia && ' Sua arma é à distância e este ataque é só corpo a corpo, por isso vai desarmado.'}
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'Bardo', no: (
      usosInspiracaoMaximo > 0 && (
              <div className={styles.slotCounter}>
                <span>Inspiração de Bardo (d{tamanhoDadoInspiracao}):</span>
                <TickPips total={usosInspiracaoMaximo} usados={usosInspiracaoMaximo - usosInspiracaoRestantes} cor={corDoRecursoDaClasse('Bardo')} />
              </div>
            )
    ) },
    { grupo: 'Bardo', no: (
      palavrasDeInterrupcaoDisponivel && (
              <div
                className={styles.row}
                style={semUsosInspiracao ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                onClick={usarPalavrasDeInterrupcao}
              >
                <div className={styles.rowName}>🗯 Palavras de Interrupção</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    Criatura à vista a até 18m rolou dano ou foi bem-sucedida em teste/ataque — gasta 1 uso da sua
                    Inspiração de Bardo (d{tamanhoDadoInspiracao}), subtraia o resultado do dela ({usosInspiracaoRestantes}{' '}
                    uso{usosInspiracaoRestantes === 1 ? '' : 's'} restante{usosInspiracaoRestantes === 1 ? '' : 's'}).
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'Bardo', no: (
      contraEncantamentoDisponivel && (
              <div className={styles.row} onClick={usarContraEncantamento}>
                <div className={styles.rowName}>🎶 Contra-Encantamento</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    Você ou uma criatura a até 9m falhou salvaguarda contra Amedrontado/Enfeitiçado — role de novo, com
                    Vantagem. Sem custo de recurso.
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'Bárbaro', no: (
      ramosDaArvoreDisponivel && (
              <div className={styles.row} onClick={onAbrirRamosDaArvore}>
                <div className={styles.rowName}>🌳 Ramos da Árvore</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    Criatura à vista começa o turno a até 9m de você — o alvo faz salvaguarda de Força ou é teleportado pra
                    perto de você e pode ter o Deslocamento reduzido a 0 até o final do turno.
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'Ladino', no: (
      esquivaSobrenaturalDisponivel && (
        <div className={styles.row} onClick={onEsquivaSobrenatural}>
          <div className={styles.rowName}>🌀 Esquiva Sobrenatural</div>
          {detalhesAtivo && (
            <div className={styles.rowDesc}>
              Um inimigo que você vê acertou um ataque em você: sofra só metade do dano. Você digita o dano e o app desconta.
            </div>
          )}
        </div>
      )
    ) },
    { grupo: 'Monge', no: (
      nivelMonge >= 3 && (
        <div className={styles.row} onClick={onDefletirAtaques}>
          <div className={styles.rowName}>🛡 Defletir Ataques</div>
          {detalhesAtivo && (
            <div className={styles.rowDesc}>
              Você foi atingido por um ataque — reduz o dano total em 1d10 + mod. Destreza + nível de Monge. Só contra dano{' '}
              {nivelMonge >= 13 ? 'de qualquer tipo (Defletir Energia)' : 'Contundente, Cortante ou Perfurante'}. Se o dano zerar, dá pra gastar 1
              Ponto de Foco pra redirecionar o golpe.
            </div>
          )}
        </div>
      )
    ) },
    { grupo: 'Psiônico', no: (
      dadosEnergiaPsionica.maximo > 0 && (
        <div className={styles.slotCounter}>
          <span>Dados de Energia Psiônica (d{dadosEnergiaPsionica.lados}):</span>
          <TickPips
            total={dadosEnergiaPsionica.maximo}
            usados={dadosEnergiaPsionica.maximo - dadosEnergiaPsionica.restantes}
            cor={corDoRecursoDaClasse('Psiônico')}
          />
        </div>
      )
    ) },
    { grupo: 'Psiônico', no: (
      retaliacaoPsiquica.disponivel && (
        <div
          className={styles.row}
          style={retaliacaoPsiquica.dadosRestantes > 0 ? undefined : { opacity: 0.5, pointerEvents: 'none' }}
          onClick={onRetaliacaoPsiquica}
        >
          <div className={styles.rowName}>💫 Retaliação Psíquica</div>
          {detalhesAtivo && (
            <div className={styles.rowDesc}>
              Uma criatura à vista te atacou — gasta 1 Dado de Energia Psiônica, rola e reduz o dano recebido (2×
              resultado + mod. Inteligência, mínimo 2). O atacante ainda faz Salvaguarda de Sabedoria: se falhar, sofre
              esse mesmo valor em dano Psíquico.
            </div>
          )}
        </div>
      )
    ) },
    { grupo: 'Psiônico', no: (
      campoDeRebatimento.disponivel && (
        <div
          className={styles.row}
          style={campoDeRebatimento.dadosRestantes > 0 ? undefined : { opacity: 0.5, pointerEvents: 'none' }}
          onClick={onCampoDeRebatimento}
        >
          <div className={styles.rowName}>🛡 Campo de Rebatimento</div>
          {detalhesAtivo && (
            <div className={styles.rowDesc}>
              Você conjurou Escudo Arcano em resposta a um ataque e ele errou — gasta 1 Dado de Energia Psiônica, rola
              e lança a força de volta. O atacante faz Salvaguarda de Destreza: se falhar, sofre dano de Força igual ao
              resultado + mod. Inteligência; se passar, metade. Você ganha PV Temporário igual a esse dano.
            </div>
          )}
        </div>
      )
    ) },
    { grupo: 'Monge', no: (
      nivelMonge >= 4 && (
        <div className={styles.row} onClick={usarQuedaLenta}>
          <div className={styles.rowName}>🍃 Queda Lenta</div>
          {detalhesAtivo && (
            <div className={styles.rowDesc}>
              Você está caindo — reduz o dano recebido da queda em {nivelMonge * 5} (5 × seu nível de Monge).
            </div>
          )}
        </div>
      )
    ) },
    { grupo: 'Espécie', no: (
      resistenciaDaPedraDisponivel && (
              <div
                className={styles.row}
                style={usosAncestralidadeGiganteRestantes <= 0 ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                onClick={usarResistenciaDaPedra}
              >
                <div className={styles.rowName}>🪨 Resistência da Pedra</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    Você sofreu dano — gasta 1 uso da Ancestralidade Gigante ({usosAncestralidadeGiganteRestantes}/
                    {usosAncestralidadeGiganteMaximo} restantes) e reduz o dano pelo resultado de 1d12 + seu mod. de
                    Constituição.
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'Espécie', no: (
      trovaoDaTempestadeDisponivel && (
              <div
                className={styles.row}
                style={usosAncestralidadeGiganteRestantes <= 0 ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                onClick={usarTrovaoDaTempestade}
              >
                <div className={styles.rowName}>⚡ Trovão da Tempestade</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    Criatura a até 18m te acertou com ataque — gasta 1 uso da Ancestralidade Gigante (
                    {usosAncestralidadeGiganteRestantes}/{usosAncestralidadeGiganteMaximo} restantes) e causa 1d8 de dano
                    Trovejante nela.
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'Mago', no: (
      colheitaDosMortosDisponivel && (
              <div
                className={styles.row}
                style={!personagemEnsanguentado || opcoesColheitaDosMortos.length === 0 ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                onClick={() => setTelaColheitaDosMortos(true)}
              >
                <div className={styles.rowName}>💀 Colheita dos Mortos</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    {!personagemEnsanguentado
                      ? 'Só disponível quando você fica Ensanguentado (PV igual ou menor que a metade do máximo).'
                      : opcoesColheitaDosMortos.length === 0
                        ? 'Nenhum Morto-Vivo sob seu controle agora.'
                        : 'Reduz um Morto-Vivo sob seu controle a 0 PV e recupera PV igual ao seu nível de Mago.'}
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'Mago', no: (
      mestreDaMorteExplosaoDisponivel && (
              <div
                className={styles.row}
                style={!mestreDaMorteExplosaoLiberada ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
                onClick={usarExplosaoMestreDaMorte}
              >
                <div className={styles.rowName}>💥 Mestre da Morte — Explosão</div>
                {detalhesAtivo && (
                  <div className={styles.rowDesc}>
                    {!mestreDaMorteExplosaoLiberada
                      ? 'Só disponível quando um Morto-Vivo sob seu controle é reduzido a 0 PV.'
                      : 'Causa 2d10 + seu mod. de Inteligência de dano Necrótico em criaturas à sua escolha a até 3m do Morto-Vivo (salvaguarda de Destreza reduz à metade).'}
                  </div>
                )}
              </div>
            )
    ) },
    { grupo: 'topo', no: (
      conjura && magiasReacao.length > 0 && (
              <>
                {desvantagemForcaDestreza && (
                  <div className="label" style={{ color: 'var(--danger)', marginBottom: 8 }}>
                    Bloqueado — Armadura equipada sem treinamento impede conjurar magias.
                  </div>
                )}
                {magiasReacao.map(({ magia: m, classe }) => {
                  const semEspaco =
                    m.circulo > 0 && circulosDisponiveisParaConjurar(m.circulo, espacos, espacosGastosPorCirculo).length === 0;
                  const bloqueada = desvantagemForcaDestreza || semEspaco;
                  return (
                    <div
                      key={`${m.id}-${classe ?? 'x'}`}
                      className={styles.spellMiniRow}
                      style={bloqueada ? { opacity: semEspaco ? 0.45 : 0.5, pointerEvents: 'none' } : undefined}
                      onClick={() => conjurarComEscolhaDeTipo(m, (avisoExtra) => conjurarMagia(m, classe, avisoExtra))}
                    >
                      <span>
                        <MagiaComDescricao magia={m} /> {iconesMagia(m)}
                        {semEspaco && <span style={{ color: 'var(--text-faint)', fontSize: 11 }}> · sem espaço disponível</span>}
                      </span>
                      <span style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 4, maxWidth: '55%' }}>
                        <PillsMagia magia={m} classe={classe} resumosPorClasse={resumosPorClasse} preferencias={preferenciasPillsMagia} />
                      </span>
                    </div>
                  );
                })}
                {aviso && (
                  <div className="label" style={{ color: 'var(--danger)', marginBottom: 8, marginTop: 8 }}>
                    {aviso}
                  </div>
                )}
              </>
            )
    ) },
  ];

  return <GruposDoPainel blocos={blocos} />;
}
