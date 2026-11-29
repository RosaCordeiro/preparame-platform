# LACUNAS-1-v1 — Pacote Visão de usuários

Leitura zero-contexto dos artefatos: `PACOTE-1-v1.md`, `SPEC-001`, `ARCH-001`, `RESUMO-DESCOBERTA.md`, `mocks/mock-home-user-e-perfil.html` (+ link interno `CONFERENCIA-DESCOBERTA-SPEC.md`). Workbook `.ai/` ausente.

**Há LACUNAs abertas** (abaixo). Nenhuma implementação foi feita nesta passagem.

---

## LACUNA-01 — Duplicidade / conflito: o que vai em “Disponível agora” vs “Apoio”

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Simulador e pesquisa (“Avaliar antiga empresa”) ficam em **Disponível agora** (CTAs do `UserCard`), em **Apoio** (cards `externalUser/*`), ou nos dois? |
| **Onde travou** | ARCH §7.4 (Disponível agora lista simulador + pesquisa; Apoio também lista survey + simulador) vs mock (simulador + “Avaliar…” no aside; Apoio = FAQ / currículo / capa) vs Apêndice A (aside → `UserCard`; Apoio → `externalUser/*` + survey) |
| **Impacto** | **Alto** — define DOM, classes e risco de duplicar CTA ou sumir com ação (RN-01/RN-02). |
| **Sugestão** | Tabela fechada mock ↔ componente ↔ seção; uma seção por ação; alinhar ARCH 7.4 ao mock (ou vice-versa) em uma frase normativa. |

## LACUNA-02 — Inventário nominativo dos cards/CTAs “ativos”

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Quais arquivos exatos em `externalUser/*` e quais blocos dentro de `UserCard` entram no PR, e quais só “não tocar”? |
| **Onde travou** | PACOTE §4-A (“welcome cards, cards de apoio ativos”); ARCH §4.1 (lista exemplificativa com “…”); Descoberta (evidências parciais) |
| **Impacto** | **Alto** — sem lista fechada, o dev pode restilar bloco morto (RN-05) ou esquecer CTA ativo (RF-02). |
| **Sugestão** | Checklist de arquivos + IDs/`v-if` de cada CTA ativo vs desligado (Kit Pro, mentoria individual). |

## LACUNA-03 — Polish admin `/users` sem contrato visual

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | O que exatamente mudar em rótulos, agrupamento e CSS de `UsersQueryCrud` / `UsersRegisterCrud`? Há referência (mock/screenshot) do “antes/depois”? |
| **Onde travou** | SPEC RF-07 / CA-05; ARCH F5 e §4.1 (“clareza visual”); mock **só** home + perfil; PACOTE §3 |
| **Impacto** | **Alto** — RF-07 é Should mas sem definição operacional; risco de diff “inventivo” ou de alterar filters/columns (R-05). |
| **Sugestão** | 3–5 bullets concretos (ex.: título de página, espaçamento wrapper `.user-crud`, agrupar campos X/Y no register) + screenshot ou mock mínimo; ou rebaixar para “fora do MVP desta entrega”. |

## LACUNA-04 — Exemplo de payload GET/POST `/users`

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Qual o shape real do JSON de `GET /users/:id` e o que `saveCrud` envia no admin (campos aninhados `{label,value}`, nomes exatos)? |
| **Onde travou** | ARCH §5.3 / F4 / §7.2 (“normalizar selects… espelhar `UsersRegisterCrud`”); SPEC A-01/Q-01; sem exemplo de payload |
| **Impacto** | **Alto** — merge incompleto quebra save (R-01/R-02); workbook `.ai/` ausente. |
| **Sugestão** | Anexar 1 JSON anonimizado de GET + 1 POST de sucesso do admin (ou trecho comentado do `save` atual com campos críticos). |

## LACUNA-05 — Wiring do partial SCSS de tokens

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Onde importar `_visao-usuarios-tokens.scss` (entry Quasar/`app.scss`/`platform`)? Variáveis globais ou só classes scoped nos alvos? |
| **Onde travou** | PACOTE §4-A; ARCH §4.2 / §9 / plano passo 1 (“partial + import nos alvos”) |
| **Impacto** | **Médio** — bloqueia o primeiro passo do plano; risco de vazar Montserrat no app inteiro (R-06). |
| **Sugestão** | Uma linha: path do import + “somente classes/variáveis usadas nos componentes da entrega”. |

## LACUNA-06 — Estrutura DOM da home (wrappers de seção)

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Em `HomeUser.vue`, as seções são wrappers (`section` + título) em volta dos componentes atuais, ou `UserCard`/agenda/apoio mudam de árvore/pai? |
| **Onde travou** | ARCH Abordagem A + F1; mock `.grid` 280px + main; Apêndice A |
| **Impacto** | **Médio** — afeta layout mobile (RF-08) e regressão de `v-if`. |
| **Sugestão** | Sketch ASCII do template Vue alvo (ordem dos filhos + quem leva o título de seção). |

## LACUNA-07 — Primário vs secundário e chip “Ação”

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Quais CTAs usam estilo `.action` + chip “Ação” e quais `.action.secondary`? A regra é de negócio ou só visual do mock? |
| **Onde travou** | Mock (2 com chip, 2 secondary no aside; Apoio todo secondary); ARCH tokens sem regra de hierarquia de CTA |
| **Impacto** | **Médio** — aceite visual CA-01/RF-03 sem critério reproduzível. |
| **Sugestão** | Mapear cada CTA → variante visual (primário/secundário) + se o chip é obrigatório. |

## LACUNA-08 — Copy da boas-vindas e títulos de seção

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Substituir o texto atual do welcome pelo do mock (“Olá, {nome}” / “Aqui está o que você pode fazer…”)? Títulos fixos exatamente “Disponível agora”, “Agenda”, “Apoio”? |
| **Onde travou** | SPEC RF-01 (“ou equivalentes”); mock; ARCH §7.4 |
| **Impacto** | **Médio** — copy é parte do aceite de clareza; “equivalentes” deixa ambíguo. |
| **Sugestão** | Strings canônicas no SPEC/ARCH (ou “manter copy atual do welcome, só adicionar títulos de seção”). |

## LACUNA-09 — Máscara, tipo e validação de documento / e-mail

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Documento é CPF com máscara (`123.456.789-00` do mock) ou string livre? Validação além de “não vazio”? E-mail com formato? Mensagens de erro de UI? |
| **Onde travou** | SPEC §12 / fluxo perfil (“campos obrigatórios vazios”); mock input formatado; ARCH F4 passo 1 |
| **Impacto** | **Médio** — UX e possível rejeição da API se enviar formatado vs só dígitos. |
| **Sugestão** | Espelhar máscara/validação do admin `UsersRegisterCrud` (citar campos) ou declarar “texto livre, trim, required”. |

## LACUNA-10 — Comportamento pós-save do perfil

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Após sucesso: permanece em `/profile`, toast only, ou navega para home? Há Cancelar / “voltar”? |
| **Onde travou** | SPEC fluxo editar perfil; ARCH F4; mock só botão Salvar |
| **Impacto** | **Médio** — CA-04 cobre toolbar, não navegação/UX pós-sucesso. |
| **Sugestão** | “Permanecer na tela + `showSuccess`; sem Cancelar no MVP” (ou o contrário), explícito. |

## LACUNA-11 — Ponto exato na Toolbar (desktop/mobile)

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | O dropdown “Perfil” já existe? Onde inserir “Meu perfil” (ordem vs Sair)? Ícone MDI? Mesmo padrão nos dois toolbars? |
| **Onde travou** | ARCH F3 / §4.1; mock header “Ana Silva · Meu perfil · Sair”; Descoberta sem detalhe de Toolbar |
| **Impacto** | **Médio** — RF-06 Must sem wire da UI existente. |
| **Sugestão** | Pseudo-snippet da estrutura atual do menu + linha a adicionar em `Toolbar.vue` e `ToolbarMobile.vue`. |

## LACUNA-12 — Lifecycle do listener `$root` `profile-updated`

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Registrar com `$root.$on` em `created` e remover em `beforeDestroy`? Ambos toolbars escutam? |
| **Onde travou** | ARCH §4.2 / ADR-003 / R-03 (só “listener atualiza `userName`”) |
| **Impacto** | **Médio** — vazamento de listener em SPA hash mode. |
| **Sugestão** | Incluir no ADR-003: `$on` + `$off` simétricos nos dois toolbars. |

## LACUNA-13 — Primitivas Quasar dos CTAs

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Trocar `q-banner` por o quê (`q-list`/`q-item`, `q-btn`, `div` + CSS do mock)? |
| **Onde travou** | Descoberta (banners empilhados); ARCH “lista/ações”; mock HTML genérico |
| **Impacto** | **Médio** — inconsistência entre implementadores e lint/a11y. |
| **Sugestão** | Escolher 1 padrão Quasar 1 alinhado ao repo e citar no ARCH §4.1. |

## LACUNA-14 — Empty state de “Disponível agora”

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Se nenhum CTA passar nos `v-if`, a seção some, fica vazia, ou mostra mensagem? |
| **Onde travou** | SPEC CA-01 / RN-02; ARCH F1; mock sempre com ações |
| **Impacto** | **Médio** — estados reais de plano/produtos. |
| **Sugestão** | “Seção só renderiza se houver ≥1 filho visível” (ou mensagem fixa). |

## LACUNA-15 — Escopo concreto do SPECIALIST (além do perfil)

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | SPECIALIST só ganha `/profile` + item na toolbar, ou alguma mudança na home (`HomeSpecialist`)? O que é “coerência mínima/zero”? |
| **Onde travou** | SPEC §4.2; ARCH §4.3; Descoberta (`HomeSpecialist` = só agenda) |
| **Impacto** | **Médio** — evita trabalho fora do escopo ou omissão de RF-06 para esse perfil. |
| **Sugestão** | Frase: “SPECIALIST: apenas perfil + link toolbar; home specialist fora.” |

## LACUNA-16 — Critério de fidelidade ao mock / RH

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Aceite é pixel-close ao HTML do mock, “inspirado”, ou só tokens (fonte/radius/sombra/cores)? Radius 12 (mock) vs ~25 (RH)? |
| **Onde travou** | SPEC objetivos / RNF-02; ARCH Apêndice B (ambiguidade 12 vs 25, duas sombras); mock |
| **Impacto** | **Médio** — retrabalho em aceite visual. |
| **Sugestão** | “Home USER segue mock (12px / sombra mock); não copiar radius 25 do RH.” |

## LACUNA-17 — Contas e dados para VAL-01…VAL-06

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Quais usuários/ambientes usar para survey pendente, respondida, aposentadoria, ADMIN, SPECIALIST, blocos desligados? |
| **Onde travou** | SPEC §16; ARCH §11 “Encaixe VAL”; PACOTE sem evidências de teste |
| **Impacto** | **Médio** — bloqueia fase de RN sem inventar dados. |
| **Sugestão** | Tabela VAL → perfil/fixture/ambiente (mesmo que “a definir com operação”). |

## LACUNA-18 — Fallback se o save completo falhar na API

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Se GET+merge+`saveCrud` falhar em homolog/prod, o que o frontend entrega? Só `showError` + abrir chamado? Há plano B de UI? |
| **Onde travou** | SPEC A-01/Q-01; ARCH R-01 / A-01 (“registrar evidência — sem inventar endpoint”) |
| **Impacto** | **Médio** — entrega pode ficar incompleta sem critério de “done” sob falha de contrato. |
| **Sugestão** | Definition of done: perfil UI + evidência de erro = aceitável / bloqueante para merge. |

## LACUNA-19 — `console.log` no save admin e outros cheiros

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Remover o `console.log` do save em `UsersRegisterCrud` (citado na descoberta) conta como polish desta entrega? |
| **Onde travou** | RESUMO-DESCOBERTA evidências; ARCH polish = CSS/rótulos |
| **Impacto** | **Baixo** — escopo de diff; fácil de discutir no review. |
| **Sugestão** | Incluir ou excluir explicitamente no inventário “Alterados”. |

## LACUNA-20 — Ordem mobile das seções

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Em &lt;800px, a ordem é Welcome → Disponível agora → Agenda → Apoio (como o mock empilha o grid)? |
| **Onde travou** | Mock `@media`; ARCH R-04 / RF-08; sem ordem normativa |
| **Impacto** | **Baixo** — mock sugere, mas não amarra aceite. |
| **Sugestão** | Uma linha no contrato de tela home. |

## LACUNA-21 — Path/assinatura de `saveCrud` / `baseApiUrl` no código

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | De qual path relativo importar `saveCrud`, `showError`, `baseApiUrl` em `UserProfile.vue`? |
| **Onde travou** | ARCH F4 / §7.2; PACOTE §4-A; sem snippet de imports |
| **Impacto** | **Baixo** — resolvível olhando `UsersRegisterCrud`, mas o pacote pediu autonomia com workbook ausente. |
| **Sugestão** | 5 linhas de imports espelhando o register admin. |

## LACUNA-22 — Branch e gate de aprovação para codar

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | A branch `feat/visao-usuarios-ex-colaborador` já existe no remoto? ARCH ainda diz “rascunho Fase 3” / SPEC “rascunho” — o pacote autoriza implementação agora? |
| **Onde travou** | SPEC §1 Status; ARCH Status + rodapé; PACOTE (síntese pronta, Q-01 “confirmado”) |
| **Impacto** | **Baixo** (processo) — mas trava o “posso abrir PR?”. |
| **Sugestão** | Atualizar status dos docs para “aprovado para implementação” ou nota no PACOTE com commit/base da branch. |

## LACUNA-23 — Agenda do mock vs mentoria individual desligada

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | O item “Mentoria individual” na Agenda do mock é só ficção, ou a agenda real pode mostrar esse tipo enquanto o card `v-if false` continua oculto? |
| **Onde travou** | Mock agenda; RN-05 / VAL-06; ARCH F6 |
| **Impacto** | **Baixo** — confusão de aceite visual vs RN-05. |
| **Sugestão** | Nota no mock: “agenda ilustrativa; não implica reativar card”. |

---

## Fora de LACUNA (já respondido pelo pacote)

- Stack Vue 2.6 + Quasar 1 / Options API / sem Vue 3.
- Sem DDL; API externa; save = GET completo + merge 3 campos + `saveCrud('/users', …)` (Q-01 fechado no ARCH).
- Perfis de `/profile`: ADMIN | USER | SPECIALIST; COMPANY_ADMIN fora.
- Não redesenhar dashboard RH; não reativar Kit Pro / mentoria individual card.
- Sync de nome: `localStorage` + evento `$root` `profile-updated`.
- Branch nomeada; ordem sugerida de implementação; VALs listados (sem fixtures — ver LACUNA-17).

---

*Fim LACUNAS-1-v1 — 23 lacunas abertas; não há estado “sem LACUNA aberta”.*
