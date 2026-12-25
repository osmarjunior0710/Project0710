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

## Foco — Identidade visual do app

Direção aprovada pelo Osmar (mockup: https://claude.ai/artifact/VhgNGxmuP5sbRkEUNxcnLM):
fundo grafite sólido (tema escuro) + fundo quase-branco (tema claro), os dois com toggle,
acento vermelho (tirado das próprias ilustrações de classe/espécie/origem já existentes —
essas 38 artes continuam exatamente como estão), tipografia Sora (Google Fonts) em vez de
`Courier New`, sem textura/serifado/caixa alta. Reverte a decisão antiga "tema claro, sem
dark" (`DECISOES-DESIGN.md` "Tema visual do app de verdade").

- [ ] **Entrega 1 — tokens de cor + fonte, só tema escuro (sem toggle ainda)**: troca os
  valores de `--bg`/`--panel`/`--panel2`/`--line`/`--text`/`--accent`/etc. no `:root` de
  `src/index.css` pro grafite/branco/vermelho aprovado; troca `font-family` de
  `'Courier New', monospace` pra Sora (Google Fonts, `@import` ou `<link>` no `index.html`).
  Mantém `--good`/`--warn`/`--danger` (semânticos já fixos) e as cores de classe
  (`--pip-mostarda`, roxo do Psiônico) como estão por enquanto — só os tokens neutros/
  accent principais mudam nesta entrega. Nenhuma estrutura de componente muda.
- [ ] **Entrega 2 — tema claro + toggle**: segundo conjunto de tokens (claro), switch no
  menu do avatar (`AvatarMenu.tsx`, junto com "Dado 3D"/"Modo de Teste") pra alternar,
  persistido por aparelho via `localStorage` (mesmo padrão do Dado 3D em `RollContext.tsx`).
- [ ] **Entrega 3 — acerto fino pós-teste no celular**: corrigir contraste que não ficar
  legível nos 2 temas; revisar cores hoje fixas no código (ex.: `.btn-psionico` usa hex
  direto, não token) — decidir se migram pra token ou ficam como exceção de classe;
  atualizar `DECISOES-DESIGN.md` ("Tema visual do app de verdade") e `CONVENCOES-UI.md`
  ("Cores de botão", hoje diz "Azul é o padrão") com a decisão formal.

Próximo passo: Entrega 1.
