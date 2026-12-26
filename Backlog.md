# Backlog

> Regra de atualização em CLAUDE.md, seção 17.

Melhoria conhecida e tecnicamente possível, mas que a gente decidiu
**não fazer agora** por prioridade — diferente de `PENDENCIAS.md`
(que é coisa que trava estruturalmente, sem outra opção). Aqui é
"dá pra fazer, só não é a hora".

## Auditoria de cor de botão por classe (2026-10-20)

Corrigido agora só pro Psiônico (`EsmagamentoAprimoradoEscolha.tsx`, `ImpulsoTelecineticoModal.tsx`,
`DisciplinaPosConjuracaoModal.tsx` — ver `CONVENCOES-UI.md` "Cores de botão", novo `.btn-psionico`/
`.opt-card-psionico` em `index.css`, roxo `#b36bd6`). O Osmar pediu pra marcar pra revisar TODAS as
classes contra essa convenção depois — cada classe que tem uma escolha "gasta recurso de classe vs.
ação comum" num popup de 2 botões deveria ganhar o par de classes CSS equivalente (cor da classe ou a
mais próxima legível), em vez de 1 botão azul/negrito vs. 1 cinza parecendo desativado.

**Já identificado (mesmo padrão exato do Psiônico, mesma correção que falta):**
- **Mago/Evocador — `SobrecargaEscolha.tsx`** (nível 14, "Rolar Dano" azul vs. "Sobrecarga" cinza) —
  o 2º botão deveria ficar na cor do Mago (ou a mais próxima legível), mesma lógica do Psiônico.

**Ainda não auditado:** todas as outras classes/subclasses com popup de escolha (Bárbaro, Bardo,
Bruxo, Clérigo, Druida, Guerreiro, Ladino, Monge, Paladino, Ranger). Também vale revisitar os painéis
Ação/Ação Bônus/Reação (`AcaoPanelContent`/`BonusPanelContent`/`ReacaoPanelContent`) — hoje toda linha
usa o mesmo cinza neutro (`styles.row`) pra qualquer classe, sem diferenciar visualmente recurso de
classe; não entra nessa rodada (escopo maior, muda o padrão de TODAS as linhas desses painéis, não só
Psiônico) — decidir com o Osmar se vale estender pra lá também quando a auditoria completa acontecer.

**Ideia relacionada (tentativa, ainda não decidida):** nomear funções/arquivos/classes CSS específicos
de uma classe já incluindo o nome da classe (ex.: prefixo ou pasta por classe) pra facilitar achar
"tudo que é dessa classe" numa auditoria futura como essa, sem precisar grep manual. Vale considerar
quando a auditoria completa for puxada como foco, não decidir isoladamente agora.

## Remover 100% das referências ao dado 2D do app (2026-10-12)

Pedido do Osmar: o dado de verdade é o 3D (física); toda aparição do dado "desenhado" 2D no popup de rolagem deve sumir do app. Aconteceu de novo
com o Dado de Energia Psiônica (aparecia o 2D verde em vez de cair no 3D) — corrigido nesse caso (v202610_1118: entra na cena 3D via `add()`), mas o
2D continua existindo como caminho padrão/alternativo em outros lugares.

Onde o 2D vive hoje (levantamento de 2026-10-12): `DadoVisual` e as classes `dieGrid`/`dieBonusExtra`/`dieDescartado` em
`src/ui/roll/RollOverlay.tsx` + `RollOverlay.module.css`; os caminhos "sem 3D" de cada rolagem em `src/ui/roll/RollContext.tsx` (`rolar2D`, `Math.random`
com `DURACAO_ANIMACAO_MS`: d20, dados avulsos, Vantagem pós-rolagem, Sorte, Inspiração Heroica, confirmação de crítico, Bônus Extra tipo Sorte do Tenebroso);
o interruptor "Dado 3D" e o **Modo de Teste** em `src/ui/ficha/AvatarMenu.tsx` (hoje o Modo de Teste DESLIGA o 3D pra devolver d20 fixos 1/10/20).

Antes de puxar, decidir com o Osmar: (1) o que fazer quando o aparelho não consegue carregar o 3D (WebGL/offline) — hoje cai no 2D; (2) como o Modo de
Teste (d20 fixo) funciona sem 2D — dá pra forçar o resultado no 3D? (a lib de física precisa aceitar valor predeterminado); (3) se o interruptor "Dado 3D"
some junto. Sem essas 3 respostas, remover o 2D quebra o teste manual do Osmar e os testes de tela.

## Popup de confirmação pra toda linha dos painéis Ação/Bônus/Reação (2026-10-09)

Pedido do Osmar: hoje tocar numa linha dentro do painel de Ação/Ação
Bônus/Reação já EXECUTA a ação na hora (marca usado, às vezes gasta
recurso/rola dado) — não dá pra só olhar o texto completo e decidir
depois, sem querer mexeu já comprometeu o turno. Proposta dele:
generalizar o padrão já usado nas 3 técnicas do Monge (popup central —
título, corpo com o texto completo, botão Cancelar | Usar) pra
qualquer linha desses 3 painéis, não só casos pontuais.

Decidido (2026-10-09): guardado aqui, não vira foco agora — termina o
Monge primeiro. Quando for puxado, falta decidir com o Osmar se o
escopo inclui magias (hoje já gastam Espaço de Magia na hora do
toque, sem upcast) ou só características/talentos — pergunta feita e
adiada junto com o resto. Reaproveitar `AvisoModal.tsx`/
`TecnicaMongeModal.tsx` como ponto de partida de padrão visual.
Cuidado: algumas linhas já abrem tela própria antes de confirmar
(upcast de magia, Golpe de Escudo com CD, Colheita dos Mortos
escolhendo pet) — não duplicar confirmação pra essas.

## Auditoria de padding em botões/caixas do app inteiro (2026-09-25)

Pedido do Osmar: qualquer botão/caixa clicável deveria ter padding
visível baixo (4px em qualquer lado — testou 1/2/3/4px lado a lado
antes de decidir) — a caixa acompanha o tamanho do conteúdo, sem
sobra artificial de touch target inflado por `min-width`/`min-height`/
`padding` generosos. **Aplicado em toda a aba Perfil** (`.opt-card`/
`.box` escopados a `.perfilRoot`, `.removerBtn`/`.removerBtnConfirm`
de Idiomas — ver `PerfilTab.module.css`), mas o resto do app (Combate,
Magias, Mochila, Atributos, Pets, wizard, Level Up...) ainda usa o
padding padrão de `.opt-card`/`.box`/`.btn` em `index.css`. Quando for
puxado como foco: decidir se o valor final vale pro app inteiro
(mudar as classes globais de vez) ou se cada aba ganha seu próprio
escopo como Perfil — percorrer tela por tela, com prints antes/depois
pro Osmar aprovar.

## Combate lendo direto da aba Magias — 1 registro só de fonte extra (2026-09-25)

Achado do Osmar, depois do bug "Maestria de Magias/Assinatura Mágica
não apareciam no Combate" (corrigido em `v202609_1108`): hoje cada
característica "sempre preparada" (Descobertas Mágicas, Livro das
Sombras, Pacto do Ínfero, magia de Espécie/Talento de Origem/Talento
Geral, Maestria de Magias, Assinatura Mágica — ~8 fontes) tem seu
próprio array pra desenhar a seção própria na aba Magias E precisa ser
somada à mão em `magiasConjuraveis` (`useMagiasEConjuracao.ts`) pra
também aparecer no picker "Usar Magia" do Combate — são 2 pontos de
manutenção por característica nova, fácil esquecer o 2º (foi
exatamente o que causou o bug).

**Ideia:** um registro único de "fontes extras de magia sempre
conjurável" (nome da fonte + lista de magias), que tanto a aba Magias
(pra desenhar cada seção) quanto o Combate (pra montar
`magiasConjuraveis`) leem do MESMO lugar — uma característica nova
entra 1 vez só. O roteamento por Ação/Ação Bônus/Reação/upcast já é
automático hoje (lê `tempoConjuracao`/círculo direto da magia, não é
hardcoded por característica) — não precisa mexer nisso, só na parte
de "de onde vêm as magias extras".

**Por que ficou pra depois:** o Osmar está no meio de uma rodada de
caça a bugs (não fechar nenhum foco até ele mandar) — isso aqui é
refatoração de um arquivo central usado por ~8 características já
implementadas, risco de regressão maior que um ajuste pontual. Vira
foco próprio (com SDD, chapéu de Engenheiro olhando cada fonte antes
de mexer) assim que a rodada de bugs terminar.

## Contatar Patrono (Bruxo) — migrar pro mecanismo genérico de "magia fixa + grátis" (2026-09)

No foco de Destruição do Paladino, criamos um mecanismo genérico pra
"característica de classe base concede 1 magia sempre preparada + N
usos grátis (sem espaço) por Descanso Longo" (`magiaFixaConcedida` em
`CaracteristicaClasse` + `magiasFixasDaClasseBase()` em `core/`) — usado
por Destruição do Paladino e Montaria Fiel. O Bruxo já tinha essa
MESMA receita implementada antes, do jeito avulso: "Contatar Patrono"
(sempre tem Contato Extraplanar preparada, conjura sem espaço 1x,
recarrega no Descanso Longo) usa uma flag booleana dedicada
(`contatarPatronoGasto`) direto no `FichaShell.tsx`.

**Por que não migrou já:** já funciona, já foi testado — trocar
código funcionando por outro que também vai funcionar é risco sem
ganho imediato nessa entrega. Migrar quando o Bruxo for reaberto como
foco (ou se `contatarPatronoGasto` der algum bug que force tocar
nele de qualquer jeito).

## Recursos visíveis (área abaixo do HP) — o que ficou de fora de propósito (2026-09)

Pedido do Osmar: a 1ª versão mostra só Fúria, Inspiração de Bardo, Magia de
Pacto e Recuperar Fôlego. Já existem no app, com contador, e podem entrar
depois em `core/recursosVisiveis.ts` se ele quiser: **Surto de Ação** e
**Indomável** (Guerreiro); **Astúcia Mágica**, **Contatar Patrono** e
**Arcana Mística** (Bruxo); e os de espécie/talento — Conhecimento de
Pedras, Pico de Adrenalina, Ataque de Sopro, Ancestralidade Gigante, Falar
com Animais e Pontos de Sorte. Mago não tem recurso com contador hoje.

## Ancestralidade Gigante só no ataque principal (2026-09)

Ao migrar Ancestralidade Gigante (Golias) do card avulso "toque ao
acertar" pra dentro do popup de dano do ataque principal (Fluxo
Acerto/Erro, retrofit completo — ver `DECISOES-COMBATE.md`), o talento
deixou de estar disponível depois de Ataque Bônus, Cortar, ataque de
magia ou ataques de Reação — só funciona mais depois do "Atacar"
principal (`AcaoPanelContent.tsx`). Antes (card avulso manual) valia
pra qualquer acerto, mesmo os que o app nem rastreava rolagem própria.
Dá pra estender pros outros pontos de ataque se algum jogador Golias
sentir falta — cada um precisaria receber os mesmos props
(`ancestralidadeGiganteEscolhida`/`usosAncestralidadeGiganteRestantes`/
`onAtivarAncestralidadeGigante`) e a mesma lógica de prioridade que
`AcaoPanelContent.tsx` já tem.

## Ferramenta genérica de tracking de status/efeitos ativos (2026-09)

Sugestão do Osmar ao planejar Ataque Imprudente (Bárbaro, B4.1): em vez
de cada característica nova inventar seu próprio par de estado/UI
ad-hoc (Fúria, Forma Grande, Ataque Imprudente hoje já são 3 versões
parecidas-mas-não-iguais de "liga/desliga, afeta X"), construir uma
ferramenta central que rastreie "status ativos" na Ficha (nome,
duração/gatilho de fim, o que cada um afeta — Vantagem em tal coisa,
Resistência a tal dano, bônus de dano condicional, etc.) e aplique
esses efeitos automaticamente em qualquer rolagem/cálculo relevante.

Decidido (com o Osmar) NÃO fazer agora, em cima só do Ataque
Imprudente — vale a pena como foco próprio depois, com PM+SDD direito:
precisa decidir o modelo de duração (turno/minutos/até condição X),
como N status simultâneos aparecem na tela sem virar bagunça, e olhar
pra frente pros próximos casos conhecidos que ela precisaria cobrir
(Golpe Brutal, as 4 Trilhas do Bárbaro, futuro Ataque Furtivo do
Ladino) antes de fixar a forma genérica.

## Magias — dano condicional/à escolha não coberto pelo motor padrão (2026-09)

Achado durante a auditoria do dado alternativo de Badalar Fúnebre (ver
`DECISOES-DADOS.md` "Dano alternativo condicional") — 3 padrões
DIFERENTES do dele, cada um precisaria do próprio campo/UI se algum dia
virar prioridade:
- **Destruição Divina**: soma um dado EXTRA (1d8, não substitui) se o
  alvo for Ínfero/Morto-vivo — hoje só rola o dano base, sem esse
  extra.
- **Golpe Certeiro / Bordão Místico**: o TIPO do dano (não a
  quantidade) é à escolha do jogador entre Radiante/Energético ou o
  tipo normal da arma — hoje só mostra 1 tipo fixo.
- **Palavra de Poder: Matar**: só rola 12d12 se o alvo tiver mais de
  100 PV; com 100 ou menos, o alvo simplesmente morre, sem rolagem —
  hoje sempre mostraria o botão de dano, mesmo quando a regra real é
  "morte instantânea".

## Explosão Repulsiva — empurrão de 3m não automatizado (2026-09)

O vínculo (qual truque) e a tag no Perfil já funcionam de verdade —
só o efeito em si (empurrar 3m um alvo Grande ou menor acertado pelo
truque vinculado) continua manual/narrativo, sem botão no Combat.
Baixa prioridade: efeito situacional, sem número pra calcular (é só
posição na mesa).

## `FichaShell.tsx` — registro genérico de recursos "gastos" (2026-09)

Achado durante o foco de saúde do projeto (G3, ver `EmDevB.md`): cada
recurso de subclasse/espécie que "gasta e recupera" (Conhecimento de
Pedras, Ancestralidade Gigante, Ataque de Sopro, etc. — hoje ~20)
precisa de 3 lugares concordando por nome de campo: o `useState`
próprio, uma linha em `descansoCurto`/`descansoLongo` resetando ESSE
campo (cada um com sua regra própria — só Longo, Curto+Longo,
decrementa em vez de zerar), e o payload do autosave. Isso é o que
faz cada classe/espécie nova custar mais que a anterior.

**A versão que resolveria de vez:** trocar os ~20 campos soltos em
`PersonagemSalvo` por 1 `Record<string, EstadoRecurso>` genérico, com
metadado de recuperação (`recuperaEm: 'curto' | 'longo' | 'ambos'`,
`tipo: 'contador' | 'booleano'`) que `descansoCurto`/`descansoLongo`
percorrem em loop (sem listar campo por campo) e o autosave salva de
uma vez (sem listar campo por campo). Isso muda o FORMATO salvo —
precisa de migração pra personagem já salvo (mesmo padrão já usado
outras vezes no projeto, ex: migração de `espacosGastos` no Multiclasse).

**Por que não foi feito agora:** é bem maior e mais arriscado que
"extrair um hook" (a G3.2 rescopeada só embrulha os `useState`
existentes, sem tocar no formato salvo nem em `descansoCurto`/`Longo`)
— merece seu próprio foco com SDD (chapéu de Game Designer, seção
6.2 do CLAUDE.md) descrevendo a migração, não ser feito de passagem
dentro de uma leva de limpeza.

## Inspiração Heroica

- **Reroll não cobre dano/outras rolagens fora do D20** — a regra real
  ("Qualquer dado") permite rerolar QUALQUER rolagem, incluindo dano.
  Implementado por enquanto só pro RollOverlay de D20 (ataque, teste,
  salvaguarda, iniciativa). Rolagens de dano (`rolarDados`) não têm o
  botão de Inspiração Heroica ainda.
- **Sem contexto de grupo/mesa** — a regra permite transferir a
  Inspiração Heroica pra outro personagem do grupo quando você já tem
  e ganharia de novo. Como o app é uma ficha por personagem, sem noção
  de "outros personagens da mesa", essa transferência não foi
  implementada — hoje o jogador só liga/desliga a própria caixa.
- **Canção Encorajadora (talento Músico)** e **Combatente Heroico**
  (Guerreiro Campeão, nível 10) — as outras 2 fontes que concedem
  Inspiração Heroica automaticamente (além do traço Eficiente do
  Humano) ainda não têm gatilho no app; hoje só dá pra ligar a caixa
  manualmente representando qualquer concessão (Mestre, talento,
  subclasse).

## Talentos de Origem — pedaços implementáveis (auditoria 2026-09, foco Origens Grupo C)

Auditoria dos 6 Talentos de Origem que ainda não têm `efeitoMecanico`
(depois de Alerta/Habilidoso/Iniciado em Magia/Vigoroso já resolvidos).
Cada um tem um pedaço que dá pra fazer hoje (ver `EmDev.md` — Grupo D
já plugado, E ainda em aberto) e um pedaço travado por peça que o app
não tem — registrado aqui pra não redescobrir do zero.

- **Artifista** (Artesão) — proficiência com 3 Ferramentas de Artesão
  já implementada. Faltam: 20% de desconto em item não-mágico na Loja
  (a Loja não tem conceito de desconto por personagem) e fabricar 1
  item da tabela Fabricação Rápida por Descanso Longo (não existe
  tabela nem sistema de "item fabricado" no app — mais perto de um
  sistema de downtime/crafting do que de um cálculo de ficha).
- **Músico** (Artista) — proficiência com 3 Instrumentos Musicais já
  implementada. Falta dar Inspiração Heroica a ALIADOS ao completar
  Descanso Curto/Longo — mesmo bloqueio já registrado acima (sem
  conceito de "outros personagens da mesa" no app).
- **Curandeiro** — ação com Kit de Curandeiro (curar OUTRO personagem
  usando um Dado de Vida DELE) é mecânica nova inteira, trava pelo
  mesmo motivo dos itens acima (sem outros personagens na tela). O
  motor de reroll de 1 já existe (`RollContext.usarRerollSe1`, feito
  pro Valentão de Taverna — ver abaixo) — quando a ação de cura em si
  existir, é só passar `rerollSe1: { rotulo: 'Cura Garantida' }` na
  chamada de `rolarDados`, sem mecanismo novo.
- **Atacante Selvagem** — rolar o dano da arma 2x e usar o melhor
  resultado precisa de um motor de dano de ataque rolável de verdade;
  a aba Combat ainda usa números de exemplo pro dano (não é fixture só
  desse talento, é limitação geral do Combat hoje).
- **Valentão de Taverna — Armamento Improvisado** (proficiência com
  armas improvisadas) — não existe essa categoria de proficiência de
  arma no schema hoje (`core/proficienciaArma.ts` só conhece
  Simples/Marcial).
- **Valentão de Taverna — Corrida Aprimorada** (+3m de Deslocamento na
  ação Correr) — a ação Correr no Combat hoje só concede o
  Deslocamento extra padrão, sem lugar pra somar bônus condicional de
  talento.
- **Valentão de Taverna — Ataque em Investida** (mover 3m+ em linha
  reta antes de acertar um ataque corpo a corpo → +1d8 de dano OU
  empurrar até 3m) — precisa rastrear que o personagem se moveu antes
  do ataque (a ficha não modela posição/deslocamento em combate) e um
  efeito de empurrão que também não existe. Corrigido em 2026-09: o
  texto anterior desse talento descrevia errado esse benefício como
  "empurrar 1,5m ao acertar Desarmado" — não é isso, é um "ataque de
  investida" que vale pra qualquer arma corpo a corpo, com a escolha
  entre dano extra OU empurrão. Ver livro Cap. 5, p.201.

## Talentos Gerais — B.3 decidido não implementar (2026-09)

Osmar decidiu deixar esses 3 só como texto (`[PH]`) — cada jogador
resolve o PV Temporário/Deslocamento na própria ficha depois de
anunciar na mesa, em vez do app calcular.

- **Velocista** (Cap. 5, p.208) — Deslocamento +3m. A Ficha não tem
  campo de Deslocamento em lugar nenhum hoje (nem espécie define um
  valor base) — não é só esse talento faltando, é a métrica inteira
  que não existe ainda.
- **Líder Inspirador** (p.206) — Atuação Encorajadora concede PV
  Temporário a até 6 aliados ao completar Descanso Curto/Longo. Trava
  dupla: sem conceito de "outros personagens da mesa" (mesmo motivo já
  registrado em Inspiração Heroica) e sem campo de "atributo aumentado
  por este talento" rastreado pro talento em si.
- **Chef** (p.204) — Refeição Satisfatória (bônus de cura ligado a
  gastar Dados de Vida em Descanso Curto, pra várias criaturas) e
  Guloseimas Revigorantes (PV Temporário = Bônus de Proficiência,
  Ação Bônus pra comer) — mesma trava de "vários aliados" acima.

## Talentos Gerais — Agressor/Sentinela decidido não implementar (2026-09)

Osmar decidiu deixar esses 2 só como texto (`[PH]`) — mesmo espírito
do B.3 acima, nenhum vai ganhar mecânica de verdade; o jogador lembra
sozinho na mesa quando o gatilho acontecer. Esmagador/Talhador saíram
dessa lista (2026-09) — o app já sabe o tipo de dano do ataque
(`AtaqueInfo.danoTipo`), então o gatilho "ao causar dano Contundente/
Cortante" virou implementável de verdade (ver `DECISOES-COMBATE.md`
"Fluxo Acerto/Erro sem 'renunciar' nada antes"); só o bônus de Crítico
desses 2 (Vantagem/Desvantagem contra o alvo) ficou fora, decisão à
parte do Osmar (o app não modela turno/alvo nesse nível).

- **Agressor** (p.203) — trava dupla: a ação Correr no Combat só dá o
  Deslocamento padrão, sem lugar pra somar bônus condicional de
  talento; e precisa saber que o personagem "se moveu 3m+ em linha
  reta antes de acertar" — o app não rastreia movimento/distância
  percorrida no turno.
- **Sentinela** (p.207) — depende de saber quando OUTRA criatura
  (não o próprio personagem) é atacada ou Desengaja a 1,5m dele — isso
  é posição relativa entre vários combatentes; a ficha é individual,
  sem noção de "mapa" de quem está perto de quem.

## Talentos Gerais — B.4 escopo corrigido (2026-09)

- **Adepto Elemental** (p.202) — não concede magia nenhuma, MODIFICA
  magias que o personagem já conjura de um tipo de dano escolhido
  (ignora Resistência a esse dano + trata 1s como 2 em dado de dano).
  Não é "magia sempre-preparada" (B.4), mas também não tem onde
  plugar hoje — a Ficha não tem um motor de "modificador de dano por
  tipo elemental" aplicado durante a rolagem de dano de magia.
- **Atirador Arcano** (p.202) — mesmo caso: modifica ataques de magia
  já existentes (ignora Cobertura, sem Desvantagem a queima-roupa,
  +18m de alcance), não concede magia nova. Precisaria de um motor de
  "modificadores de ataque de magia" que também não existe (Combat
  ainda trata ataque de magia como 1 rolagem simples, sem hooks pra
  Cobertura/alcance/Desvantagem condicional).


## Talentos Gerais — reaudit 2026-09, decidido não implementar por ora (11 talentos)

Mesmo espírito das entradas acima (trava de Deslocamento/estado de
inimigo/monta/posição, que o app não modela) — achados na reaudit do
Grupo D (Talentos — Fase 4).

- **Atleta** (p.203) — Deslocamento de Escalada = normal, levantar de
  Caído com 1,5m, saltar após só 1,5m de movimento — mesma trava do
  Velocista/Agressor: a Ficha não tem campo de Deslocamento.
- **Ator** (p.203) — Vantagem em Atuação/Enganação pra disfarce +
  imitar sons/fala (CD pro ouvinte perceber) — mecanicamente é quase
  todo narrativo; baixo valor pra virar cálculo de verdade.
- **Combatente Montado** (p.204) — depende de sistema de montaria
  (PV/salvaguarda da montaria, redirecionar ataque), que não existe.
- **Conjurador Bélico** (p.204) — Reação de conjurar magia ao ser
  provocado (evitar Ataque de Oportunidade) — depende de saber quando
  o personagem É atacado/provocado, gatilho externo que o app não
  modela.
- **Duelista Defensivo** (p.205) — Reação ao SER acertado corpo a
  corpo (soma Bônus de Proficiência na CA) — mesma trava: o app não
  sabe quando um inimigo acerta o personagem.
- **Especialista em Besta** (p.206) — ataque bônus com besta Leve
  (parecido com Especialista Ambidestro, ver EmDev.md D.2), mas
  também ignora Recarga/desvantagem a queima-roupa — regras
  situacionais que a aba Combat não modela ainda; reconsiderar junto
  de Mestre-Atirador abaixo se esses conceitos entrarem no futuro.
- **Exterminador de Conjuradores** (p.206) — Desvantagem na
  salvaguarda de Concentração de um alvo — depende de saber se o
  ALVO está concentrando, estado de inimigo que o app não rastreia.
- **Imobilizador** (p.206) — Ataque Desarmado aplica a condição
  Imobilizado no alvo — condição de INIMIGO, que o app não rastreia
  (efeito precisa "grudar" no alvo entre turnos, diferente de
  Esmagador/Talhador, que só empurram/reduzem Deslocamento na hora,
  sem precisar lembrar disso depois).
- **Mestre em Armas de Haste** (p.207) — ataque bônus com a outra
  ponta da arma + Reação quando alguém entra no alcance — a 2ª parte
  depende de posição/movimento de inimigo, que o app não modela.
- **Mestre em Armaduras Pesadas** (p.207) — reduz dano recebido em
  Bônus de Proficiência — depende de rastrear "dano recebido" como
  evento (hoje PV é só ajustado manualmente com +/-, sem hook nenhum
  pra aplicar redução automática nele).
- **Mestre-Atirador** (p.207) — ignora Cobertura Parcial/¾, sem
  Desvantagem a queima-roupa ou no alcance máximo — Cobertura e as
  faixas de alcance com Desvantagem não são conceitos modelados na
  aba Combat hoje (ataque à distância é 1 rolagem simples).

## Entrada por multiclasse — o que falta

- **Bárbaro e Paladino não estão em `proficienciasEntradaMulticlasse.ts`**: quem entra neles como 2ª classe não recebe a
  proficiência de armas e armaduras (o texto certo já está em `multiclasse.ts`). Achado planejando o Ladino.
- **Maestria em Arma não soma entre classes**: um Guerreiro que entra em Ladino continua só com as armas de Maestria do
  Guerreiro (o Level Up compara o total com o limite da classe que subiu, não soma os dois).

## Ataque de Oportunidade e ataques simples — o que falta

- **Ataque de Oportunidade desarmado** só faz a opção Dano; o livro também permite Empurrar e Imobilizar.
- **Sentinela** (alvo fica com Deslocamento 0) e **conjurar magia no lugar do ataque** (talento) não aparecem no fluxo.
- **Golpes Radiantes (Paladino 11)** não entram no dano da Mão Secundária nem do Cortar, só no ataque da Ação e no de
  Oportunidade. Pela regra valem em qualquer acerto com arma Corpo a Corpo ou Desarmado.

## Ações que viram Ação Bônus — o que falta

- **Procurar e Analisar pelo talento** (Analítico, Mente Aguçada) só mostram o texto no painel de Bônus; no painel de Ação
  elas rolam a perícia. O Esconder da Ação Ardilosa já rola nos dois.
