# CONVENCOES-UI.md

> Lista curta de convenções de UI que já custaram retrabalho. **Consulte antes de criar qualquer modal,
> popup, caixa de escolha ou linha de painel** (regra do `CLAUDE.md` seção 6.4). Nasceu do postmortem do
> Monge (2026-10, `aprendizados/classes/monge-postmortem.md`): quase todo item abaixo foi apontado pelo
> Osmar depois de eu já ter entregue o contrário. A explicação longa de cada padrão está na família
> `DECISOES-*.md`; aqui fica só o "o que fazer", em uma linha.

## Bordas e caixas

- **Contínua = toca; tracejada = só informativa.** Caixa de escolha/botão/seleção tem borda contínua;
  cartão de listagem ou stat sem toque fica tracejado. (`DECISOES-DESIGN.md` "Borda azul = interativo".)
- `.opt-card` global **nasce tracejado**. Dentro de modal com o cartão padrão (`TrocarArmaMaestria.module.css`)
  ele já fica contínuo; dentro de painel lateral, usar `style={{ borderStyle: 'solid' }}` na caixa de escolha.
- Entre **grupos** de informação: linha cheia cinza. Dentro do **mesmo grupo**: tracejada. Sem "vão" vazio
  como separador.

## Popups e modais

- **Largura máxima**: o card de rolagem/modal tem `max-width: min(340px, calc(100vw - 32px))`. Título comprido
  quebra linha; **rótulo de rolagem curto** (ex.: "Defesa Paciente — PV Temporários", não "… (Foco Aprimorado)").
- **Popup do ⓘ** (`InfoValor`, `InfoTexto`, `MagiaComDescricao`) vai num **portal no `body`** (o painel lateral
  usa `transform`, que prende `position: fixed` dentro dele). z-index 125: acima do painel (110/111), abaixo
  do popup de rolagem (135).
- **Modal de escolha** (cartão central) tem `z-index: 120` quando abre por cima de painel lateral.
- **3 ou mais botões** de fechamento no popup de dano empilham na vertical; 2 ficam lado a lado.
- Decisão que o jogador **precisa ver** (escolha obrigatória) não fecha tocando fora: só pelos botões.
- Efeito "ao acertar" é **botão no popup de dano**, não card solto na tela. Efeito "CD do jogador, alvo salva"
  usa o `SalvaguardaDoAlvoModal` que já existe — nunca um modal novo.

## Cores de botão

(2026-10, pedido do Osmar depois de ver `EsmagamentoAprimoradoEscolha` com "Rolar Dano Normal"
azul/destacado e "Gastar 1 Dado de Energia" cinza/parecendo desativado, quando as duas eram opções
igualmente válidas.)

- **Vermelho (`.btn-primary`, era azul antes da identidade visual "grafite" de 2026-12 — ver
  Fundo vermelho cheio com texto branco: o rosa claro é a cara de "card selecionado", não de botão.
  `DECISOES-DESIGN.md`)** é o botão padrão de qualquer ação comum — "o botão que a gente sempre
  usa". Não é reservado pra "opção recomendada"; não deixe uma opção válida parecer secundária só
  por estar do lado de um botão vermelho.
- **Cinza médio, borda contínua (`.btn` comum)** = fechar/cancelar/dispensar.
- **Cinza claro, borda serrilhada (`.btn-disabled`, ganhou `border-style: dashed` nesta data)** =
  desativado (sem recurso suficiente, pré-requisito não cumprido).
- **Cor da classe (ou a mais próxima disponível)** = a opção gasta ou representa um recurso
  específico daquela classe (ex.: Dado de Energia Psiônica, Ponto de Foco). Classes do Psiônico
  usam `.btn-psionico`/`.opt-card-psionico` (roxo `#b36bd6`, mesmo tom do `.ofertaCard` de Surto
  Psiônico/Força Vital Incandescente em `RollOverlay.module.css`) — outras classes ainda não têm
  esses tokens; crie o par equivalente quando for a vez delas (ver `Backlog.md` "Auditoria de cor
  de botão por classe").
- **Nunca** deixe 2 opções do jogador com peso visual diferente quando as duas são igualmente
  válidas (1 azul/negrito vs. 1 cinza) — se uma gasta recurso de classe e a outra não, a cor da
  classe já resolve a diferenciação sem parecer "desativado".

## Texto e contadores

- **Pips já mostram a quantidade**: não repetir "3/5" ao lado (`LICOES-RAPIDAS.md`).
- `[PH]` só em texto que não é regra validada (seção 12 do `CLAUDE.md`); característica com
  `statusImplementacao: 'placeholder-*'` ganha `[PH]` sozinha.
- Informação importante nunca fica atrás de hover (seção 5 do `CLAUDE.md`).

## Layout e teste

- Largura de teste: **360px** (mais apertado) e **412px**; 390px é a referência de partida.
- Alvo de toque mínimo `var(--touch-target-min)`; nada pequeno demais pro dedo.
- Topo da aba Atributos (decidido pelo Osmar, 2026-10): Level | PV; Ins. Heroica | Iniciativa | Bônus Prof.;
  Percepção Passiva | CA | Deslocamento.

## Antes de codar um efeito opcional

- Texto com **"você pode"** = opção do jogador. A proposta diz se é **automático ou escolha** antes de
  codar (o Ápice Elemental foi entregue automático e o Osmar pediu escolha — ver o postmortem).
- Limitação técnica que muda o que o jogador **vê ou faz** é pergunta **antes** de codar, não nota de rodapé
  no relatório (`LICOES-RAPIDAS.md`, Arma Sagrada).

## Lista de escolha de arma

- Use `ListaDeArmas` (`src/ui/components/ListaDeArmas.tsx`): separa Corpo a corpo e Longa distância e traz a legenda. Cada
  linha leva o `SeloMaos` na coluna da direita (claro = 1H, escuro = 2H, metade de cada = Versátil).
