# ESTADO-1 — PRE-11 Redução de Conflitos Críticos e Dúvidas com o PDR

- Fase atual: encerrada sem implementação
- 2026-12-22 — Pedido: `/construir` → entrega autônoma → corrigir o PRE-11
- Origem: Linear PRE-11 (MCP Linear, leitura). Sem chamado SoftDesk. MCP Ágil indisponível nesta sessão.
- Card Linear: PRE-11, status Done, https://linear.app/preparame/issue/PRE-11/rh-renomear-reducao-de-risco-trabalhista-reducao-de-conflitos-criticos
- Branch atual do workspace frontend: `feat/inicio-usuario-biscoito-recolocacao` (não contém o Painel Executivo RH)
- Branch de referência do código RH: `github/main` (`d887cec`)
- Branch prevista (após SPEC): `feat/pre-11-conflitos-pdr`, a partir de `github/main`
- Sem pasta `.ai/`. Workbook = `AGENTS.md` + `.cursor/rules/vue-quasar-base.mdc` + `docs/`
- Pasta da entrega: `docs/entregas/pre-11-conflitos-pdr/` (convenção já usada em `docs/entregas/`)

## Fonte do pedido

PRE-11 pede, no Painel Executivo:

1. Renomear o card “Redução de risco trabalhista” para “Redução de Conflitos Críticos e Dúvidas com o PDR”.
2. Ligar o card ao painel Admin de Gestão de Conflitos (PRE-7).

O próprio PRE-11 registra o item 1 como feito em `DashBoardRhMetrics.vue` e o item 2 como pendente, coberto por PRE-7, PRE-9 e PRE-12.

## Achado da Fase 0 (leitura)

- Em `github/main`, `DashBoardRhMetrics.vue` já usa o título novo e o subtítulo “Evolução de conflitos críticos e dúvidas no PDR”.
- O card `laborRiskReduction` continua em `COMING_SOON_CARDS` (`comingSoon: true`) e `isMetricClickable` recusa card coming soon.
- PRE-7, PRE-9 e PRE-12 estão em Backlog, “somente registro — sem implementação”.
- A branch local atual não tem `DashBoardRhMetrics.vue`.

## Decisões

- 2026-12-22 — Modo: entrega autônoma.
- 2026-12-22 — Plano e conectores Linear aprovados.
- 2026-12-22 — Comentário de plano aprovado no PRE-11 (comment `179b451b-68a7-4d57-8b59-d5e991bd07fa`).
- 2026-12-22 — Descoberta: em `github/main` o título antigo não existe mais; card, subtítulo e texto de info já usam o nome novo. Card segue `comingSoon`. Menu RH “Gestão de Conflitos” também `comingSoon`. Sem rota Admin de conflitos.
- 2026-12-22 — Usuário decidiu: nada no código agora; renomeação já feita; deep-link espera o PRE-7.
- 2026-12-22 — Comentário de encerramento no PRE-11. Status do card permanece Done.

## Pendências

- Nenhuma. Deep-link do card fica para quando o PRE-7 existir.

## Conectores

- linear: PRE-11; comentários de plano aprovado e de encerramento gravados; status permanece Done
- agil: indisponível
- softdesk: sem chamado
