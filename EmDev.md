# EmDev.md

> Arquivo da conta principal / branch padrão (ver seção 14.1 do
> `CLAUDE.md`). A outra conta usa `EmDevB.md` — nunca escreva aqui a
> partir da branch `claude/read-claude-md-c75hsf`.
>
> Plano do foco que está em andamento **agora** (ver ciclo de foco,
> seção 6 do `CLAUDE.md`). Diferente da família `DECISOES-*.md`
> (decisão já tomada, permanente) e de `PENDENCIAS.md` (adiado de
> propósito ou travado estruturalmente), este arquivo é só o checklist
> de trabalho do foco sendo executado agora.
>
> Fica vazio entre focos. Quando um foco fecha (seção 6.3), o conteúdo
> é apagado — não acumula plano antigo.

## Foco — Ladino e Ladrão (em andamento)

Desenho aprovado pelo Osmar: `sdd/sdd-ladino.md` (texto do livro, regras, telas e decisões). Funções de cada
característica em `core/ladino.ts`, com `[PH]` até serem ligadas.

- [x] **1. Ladino na criação** + **2. Especialização no nível 1** (publicadas juntas: só a 1 criaria Ladinos sem a
  Especialização pra sempre). Dados em `classeLadino.ts`; passo `EspecializacaoStep`; `ferramentasFixas` na criação e na
  entrada por multiclasse; idioma na entrada por multiclasse; troca de Maestria por descanso conforme a classe.
- [x] **2b. Esqueleto do Ladrão** (pedido do Osmar: testar tudo no mesmo personagem 20): 5 IDs, textos e funções em
  `core/ladrao.ts`; Ladrão liberado; [PH] de subclasse no Perfil. **Regra pras próximas entregas:** nada do Ladino/Ladrão
  pode depender de um campo gravado só na criação ou no Level Up; ler sempre do nível e da subclasse, com valor padrão.
- [x] **3. Ataque Furtivo** na janela ao acertar: `ConfirmarAcerto.onAcertou` passa a dizer Vantagem/Desvantagem; controle
  de 1x por turno em `useRef`; rótulo do dano deixa de escrever "+ Ápice" pra qualquer dado extra. Testar 2º e 3º golpe.
- [x] **4. Ataque de Oportunidade rolando** (todas as classes), com Ataque Furtivo. Não olha nem gasta nenhum "1x por
  turno" do próprio turno (`acertoForaDoTurnoRef`): quem limita é a Reação.
- [x] **5. Ação Ardilosa e Mira Firme.** Toda jogada de ataque nova feita no próprio turno precisa chamar
  `consumirMiraFirme()` (CombatTab); Reação não chama.
- [x] **6. Golpe Astuto completo** (níveis 5, 11 e 14): `core/golpeAstuto.ts`. Efeito novo = 1 item em
  `EFEITOS_GOLPE_ASTUTO` (o Ataque Escondido da Entrega 11 entra ali).
- [x] **7. Esquiva Sobrenatural e Evasão.**
- [x] **8. Talento Confiável, Mente Escorregadia e Elusivo.**
- [ ] **9. Golpe de Sorte** (entra em `core/recursosVisiveis.ts`).
- [ ] **10. Ladrão nível 3**: Andarilho de Telhados e Mão Leve (a escolha da subclasse já funciona, ver 2b).
- [ ] **11. Ladrão níveis 9 e 17**: Furtividade Suprema e Reflexos de Ladrão.
- [ ] **12. Ladrão nível 13**: Usar Dispositivo Mágico — o Osmar decide o tamanho quando chegar aqui.

## Foco — Identidade visual do app (pronto, esperando o teste do Osmar pra fechar)

Direção aprovada pelo Osmar (mockup: https://claude.ai/artifact/VhgNGxmuP5sbRkEUNxcnLM):
fundo grafite sólido (tema escuro) + fundo quase-branco (tema claro), os dois com toggle,
acento vermelho (tirado das próprias ilustrações de classe/espécie/origem já existentes —
essas 38 artes continuam exatamente como estão), tipografia Sora (Google Fonts) em vez de
`Courier New`, sem textura/serifado/caixa alta. Reverte a decisão antiga "tema claro, sem
dark" (`DECISOES-DESIGN.md` "Tema visual do app de verdade").

- [x] **Entrega 1 — tokens de cor + fonte, só tema escuro (sem toggle ainda)**: `--bg`
  grafite (`#15161a`), `--panel`/`--panel2` claros (cards brancos por cima, papel de antes
  mantido), `--accent` vermelho (`#e2362a`, era azul), fonte Sora via `@import` do Google
  Fonts. Achado no caminho: o app usa 1 único par bg/texto pra tudo — texto solto direto no
  fundo (`.label`/`.section-title`/`.tag`/`.back`) precisou de tokens novos
  (`--text-on-bg`/`-dim`/`-faint`, claros) separados da "tinta" de dentro de card (`--text`/
  `-dim`/`-faint`, continuam escuros) — resolvido com override por aninhamento em CSS
  (`.box .label` etc.), sem mudar nenhum componente React. `--panel-acao/bonus/reacao/casa`
  escurecidos mantendo a diferença de matiz. **Testado com navegador de verdade nesta
  sessão** (Playwright + Chromium do container) em 360px/390px: Atributos, Combate, Magias,
  Perfil, Mochila, Home, Lista de personagens, Wizard (seleção de Classe) e popup de
  Preferências. **Correção: a conclusão "sem problema de contraste" estava errada — ver Entrega 4.** `.btn-psionico`/`.opt-card-psionico`
  (cor hardcoded, não token) ficaram de fora desta entrega — ver item de acerto fino.
  `npx tsc -b`, `npm test -- --run` (1107 testes), `npm run build` limpos.
- [x] **Entrega 2 — tema claro + toggle**: bloco `:root[data-tema='claro']` em
  `index.css` restaura os tons claros originais (`--panel: #fff`, `--line: #c7c7c2` etc.) —
  acento vermelho e "tinta" de card continuam os MESMOS nos 2 temas, só o fundo solto troca.
  `core/temaApp.ts` (`localStorage`, mesmo padrão de `houseRules.ts`) + `useTemaApp()`
  (mesmo padrão de `useHouseRules`) aplicam `document.documentElement.dataset.tema`; switch
  "🎨 Tema claro" no `AvatarMenu`. `App.tsx` aplica a preferência salva ao montar, pra
  Home/Login/Wizard (fora da Ficha, onde fica o switch) também respeitarem. **Testado com
  navegador de verdade**: toggle ao vivo dentro da Ficha (Combate), e Home/Wizard carregando
  direto já no tema salvo — sem precisar passar pela Ficha primeiro. 768px conferido só no
  Combate, tema escuro; 1024px não foi conferido.
- [x] **Entrega 3 — acerto fino**: `.btn-psionico`/`.opt-card-psionico` (hex direto, não
  token) conferidos — sempre aparecem dentro de um `.card`/painel com `background:
  var(--panel)` (claro nos 2 temas), então o contraste já funciona sem mudança; ficam como
  exceção de classe documentada, não token. `DECISOES-DESIGN.md` ("Tema visual do app de
  verdade") e `CONVENCOES-UI.md` ("Cores de botão") atualizados com a decisão formal
  (vermelho é o novo padrão, era azul). `npx tsc -b`, `npm test -- --run` (1107 testes),
  `npm run build` limpos.

- [x] **Entrega 4 — correção de contraste (v202612_1549)**: o tema escuro tinha saído com texto
  ilegível (claro em cima de botão/menu claro; escuro em cima da página escura). Corrigido
  na raiz (ver `DECISOES-DESIGN.md` "Identidade visual grafite") e **medido** no navegador
  (razão de contraste de cada texto na tela, mínimo 4,5), nos 2 temas: 6 abas da ficha, 3
  painéis de turno, menu do avatar, House Rules, Pills, popups de info/PV/XP, Usar Magia,
  Lista, Home e wizard até o Resumo. Não medido: Level Up, Bolsa de Moedas, 1024px.
  Sobraram as pills de classe Bardo (1,8) e Psiônico (3,5), texto branco na cor da classe,
  que é escolha antiga de cor por classe — decisão do Osmar.

**Entregas do foco "Identidade visual" feitas.** Pronto pra fechar o foco
(seção 6.4 do CLAUDE.md) quando o Osmar confirmar depois de testar no celular.
