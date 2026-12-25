# Talentos Selvagens (E7, Psiônico UA 2025 — não oficial)

> Foco fechado em 2026-12 (Entregas 1-6 completas; Entrega 7 — Psicinético
> (Talento) — fica em `PENDENCIAS.md`, bloqueada estruturalmente desde o
> início). Ver `sdd/sdd-talentos-selvagens.md` pra especificação completa
> da mecânica (continua valendo como referência).

## O que é

10 talentos do Unearthed Arcana 2025 ("Talento Selvagem") — qualquer
personagem pode pegar, mutuamente exclusivos entre si (só 1 por
personagem). Cada um: truque + magia(s) sempre preparada(s) grátis
1x/Descanso Longo (reaproveitando `core/magiaTalentoGeral.ts` direto,
sem mudança nenhuma), + 1 benefício único que varia por talento. O SDD
agrupou os 10 em 4 grupos por mecânica compartilhada (A/B/C/D) —
7 entregas em vez de 10.

## Ordem das entregas

1. **Infra comum** — mescla `talentosSelvagens` (array órfão, nunca
   lido por nada) pro array principal `talentos` (bug raiz de "nada
   aparece em lugar nenhum"); exclusão mútua entre Talentos Selvagens
   no Level Up; passo de escolha de atributo de conjuração (reaproveita
   a gaveta de `escolhaAtributoTalentoGeral`, mesma de Resiliente/
   Dádivas Épicas).
2. **Grupo A** (Atmocinese/Criocinese/Pirocinese) — "1x/turno, ao
   conjurar magia ou acertar ataque com dano Contundente/Cortante/
   Perfurante/Psíquico, pode mudar o tipo pra X". Lado de ataque
   plugou no sistema "Efeitos ao Acertar" já existente (reuso direto).
   Lado de magia precisou de 1ª tentativa descartada (ver bugs abaixo).
3. **Grupo B** (Clarividência/Empata) — "Vantagem na Ação Procurar/
   Influenciar", N usos = Bônus de Proficiência/Descanso Longo.
4. **Grupo C** (Modelador de Carne/Trapaceiro Psiônico) — "+mod.
   Inteligência (mín. +1) num teste de perícia específica", mesmo
   contador do Grupo B.
5. **Biocinese** — "+1d4 numa rolagem de cura", reaproveitou o
   `TranseDestrutivoProvider` do `RollContext.tsx` como molde (mesma
   forma, mas GASTA 1 uso de verdade em vez de ser grátis).
6. **Sussurrador Mental** — "Ação: conexão telepática com 1 criatura
   escolhida", 1 uso só, recupera no Descanso Curto OU Longo (único do
   foco que reseta nos dois, não só no Longo) — efeito puramente
   narrativo, virou card de uso único com feedback (mesmo padrão de
   Sentido Divino).
7. **Psicinético (Talento)** — truque/magia já ativos desde a Entrega 1;
   o bônus da Ação Correr ficou `[PH]`/bloqueado (app não modela a Ação
   Correr como estado) — ver `PENDENCIAS.md`.

## Bugs achados e corrigidos no caminho

- **Popup de escolha preso dentro do `SidePanel`** (2ª ocorrência do
  mesmo bug já documentado em `onAbrirEscolhaSobrecarga`/
  `CONVENCOES-UI.md`): o popup "Normal vs. Com Vantagem/Com bônus"
  (Grupo A lado de magia + Grupo B) tinha sido renderizado DENTRO de
  `AcaoPanelContent`/`BonusPanelContent`/`ReacaoPanelContent`/
  `useUsarMagiaPainel` — telas que vivem dentro de um `SidePanel` com
  `transform`, que prende `position: fixed`. Achado pelo Osmar com
  captura de tela (o popup aparecia cortado/sobreposto pela lista
  atrás). Corrigido subindo pra uma ponte genérica reaproveitável em
  `CombatTab.tsx` (`onAbrirEscolhaDeEfeito`/`escolhaEfeitoGenerica`,
  tipo `PedidoEscolhaDeEfeito` exportado de `EscolherEfeitoModal.tsx`)
  — qualquer escolha futura "Normal vs. Opção X" reaproveita essa ponte
  em vez de inventar estado próprio. `EscolherEfeitoModal` também
  ganhou z-index fixo 120 (documentado em `CONVENCOES-UI.md`, estava
  60). Registrado como lição em `LICOES-RAPIDAS.md`.
- **Ação não era consumida ao rolar perícia do painel de Combate**:
  depois de trocar 4 "Ações genéricas do Cap. 1" (Analisar/Esconder/
  Influenciar/Procurar) por rolagem de verdade (ver abaixo), o fluxo
  novo chamava `rolarD20` mas esquecia `onEscolher` — que é quem marca
  a Ação como usada e fecha o painel. Achado pelo Osmar testando.
- **Enganação/Persuasão em 2 telas** (CLAUDE.md §6.6, mesma regra de
  "conferir os 2 lugares" aplicada a perícia em vez de magia): o Grupo
  C bonifica essas 2 perícias, que são roladas tanto na aba Atributos
  quanto no card "Influenciar" do painel de Combate — os dois
  precisaram do mesmo tratamento.
- **6 nomes de magia divergentes** entre planilha/PDF e o catálogo já
  importado (Entrega 1) — ex.: "Névoa" → **Névoa Obscurecente**, "Raio
  Abrasador" → **Raio Ardente** — corrigidos cruzando a descrição
  mecânica, não só o nome.

## Achado maior, fora do escopo original (virou foco próprio)

Investigando a infra de atributo de conjuração do Talento Selvagem,
achei 8 talentos + as 12 Dádivas Épicas com mod./CD de conjuração
errado ou faltando — virou o foco `atributo-asi-proprio` (ver
`aprendizados/talentos/atributo-asi-proprio.md`), concluído antes de
voltar pra esse.

## Padrões técnicos que valem reaproveitar em focos futuros

- **Grupo compartilha 1 função parametrizada, nunca 1 função por
  talento repetida** (`core/talentosSelvagens.ts`) — mesmo quando o
  SDD originalmente listava 10 entregas separadas, replanejar em
  grupos por mecânica (seção 6.2.1/6.2.2 do CLAUDE.md) cortou pra 7.
- **"Oferecer dado extra pós-rolagem, mas GASTANDO recurso de
  verdade"** — copiar a forma do `TranseDestrutivoProvider` (que é
  grátis) mas trocar `disponivel: boolean` por `disponivel + restantes
  + onUsar(): boolean` resolve o mesmo padrão pra um recurso limitado,
  sem precisar generalizar o provider em si.
- **`forcarGrid: true`** já existia no `RollContext.tsx` (criado pro
  Dado de Energia Psiônica) e resolveu de graça o caso de Biocinese
  precisar aparecer mesmo em cura de 1 dado só (ex.: Palavra
  Curativa) — vale lembrar essa flag antes de cogitar mexer no motor
  de rolagem pra um caso parecido.
- **Resource com reset duplo (Curto E Longo)** é raro no projeto —
  Sussurrador Mental foi o 1º caso do foco; usa `recursoFlagUnica`
  (não `recursoContado`, já que é sempre 1 uso só) e precisa lembrar
  de resetar nas DUAS funções (`descansoCurto()` E `descansoLongo()`),
  não só na mais comum (Longo).

## O que ficou de propósito sem fazer

Ver `PENDENCIAS.md`, tópico "Talentos Selvagens" — Entrega 7
(Psicinético, bônus da Ação Correr) bloqueada estruturalmente.
