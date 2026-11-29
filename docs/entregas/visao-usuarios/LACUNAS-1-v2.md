# LACUNAS-1-v2 — Pacote Visão de usuários

Leitura zero-contexto **somente** de: `PACOTE-1-v2.md`, `SPEC-001-visao-usuarios.md`, `ARCH-001-visao-usuarios.md` (incl. §13), `RESUMO-DESCOBERTA.md`, `mocks/mock-home-user-e-perfil.html`.

**sem LACUNA aberta** — nenhuma lacuna material impede implementar. O ARCH §13 fechou as LACUNA-01…23 do v1 (seções, inventário de arquivos, polish admin, payload, SCSS, DOM, primário/secundário, copy, validação, pós-save, toolbar, listener, primitivas Quasar, empty state, SPECIALIST, fidelidade, fixtures diferidas, fallback save, console.log, ordem mobile, imports, gate/branch, agenda ilustrativa).

Abaixo: resíduos que um dev novo ainda perguntaria; **não bloqueiam** código (julgamento visual fino, strings de UI, ou ambiente de aceite).

---

## Lacunas residuais (não bloqueantes)

### LACUNA-R01 — Estilo tipográfico dos títulos de seção

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Os títulos “Disponível agora / Agenda / Apoio” são `h2` “normais” (ARCH §13 DOM) ou o visual uppercase/letter-spacing do mock (`.section-title`)? |
| **Arquivo / seção** | ARCH §13 LACUNA-06 + 08 (texto canônico); mock `.section-title`; SPEC RNF-01 |
| **Impacto** | Baixo — aceite visual; LACUNA-16 já diz “não pixel-perfect”. |
| **Sugestão** | Uma linha: “usar classes do partial espelhando `.section-title` do mock (uppercase opcional); semântica `h2` ok”. |

### LACUNA-R02 — Apoio: cards atuais vs lista `.action` do mock

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Em Apoio, manter os cards `externalUser/*` (só Montserrat/radius/sombra) ou achatar para linhas `.action.secondary` como no HTML do mock? |
| **Arquivo / seção** | ARCH §4.1 / §13 LACUNA-01 (conteúdo) vs mock painel Apoio; LACUNA-16 (inspirado) |
| **Impacto** | Baixo/médio visual — não muda RN; pode gerar retrabalho de CSS no aceite. |
| **Sugestão** | “Manter componentes-card; alinhar tokens; não obrigar layout de lista do mock.” |

### LACUNA-R03 — Breakpoint e largura do grid da home

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Aside “Disponível agora” tem largura fixa (280px do mock)? Em qual breakpoint vira coluna única? |
| **Arquivo / seção** | Mock `.grid` / `@media (max-width: 800px)`; ARCH §13 LACUNA-06/20 (ordem mobile, sem CSS) |
| **Impacto** | Baixo — RF-08; resolvível com flex/grid Quasar existente + ordem já normativa. |
| **Sugestão** | “Preferir colunas Quasar/`q-page` atuais; se precisar de número: ~280px / stack ≤800px como o mock.” |

### LACUNA-R04 — Welcome: gradient do mock é obrigatório?

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | O card de boas-vindas precisa do fundo em gradiente do mock, ou só tipografia/radius/sombra? |
| **Arquivo / seção** | Mock `.welcome`; ARCH §4.1 (“tipografia/card”); LACUNA-08 (copy atual) |
| **Impacto** | Baixo — cosmético. |
| **Sugestão** | “Opcional no partial; não bloquear PR se tipografia + card tokens estiverem ok.” |

### LACUNA-R05 — Elementos não-CTA dentro de `UserCard`

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Termos/privacidade e logo de patrocínio (citados na LACUNA-01) viram `div.action.secondary` / `q-btn`, ou mantêm markup próprio só com classes do partial? |
| **Arquivo / seção** | ARCH §13 LACUNA-01 + 07 + 13 (foco em CTAs/`q-banner`) |
| **Impacto** | Baixo — risco de forçar botão onde hoje é link/imagem. |
| **Sugestão** | “Só CTAs acionáveis → `q-btn`/`div.action`; links/logo → restyle mínimo sem mudar papel.” |

### LACUNA-R06 — Mensagens de validação do formulário de perfil

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Qual texto exato quando nome/e-mail/documento estão vazios? Há validação de formato de e-mail além de required? |
| **Arquivo / seção** | ARCH §13 LACUNA-09 (trim + required, sem máscara); SPEC fluxo perfil; mock sem mensagens |
| **Impacto** | Baixo — UX; não afeta contrato. |
| **Sugestão** | “Espelhar `rules`/mensagens do admin se existirem; senão Quasar `required` genérico em PT (‘Campo obrigatório’).” |

### LACUNA-R07 — UI de loading / saving no perfil

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Loading do GET e saving do POST: `q-inner-loading`, desabilitar campos/botão, skeleton…? |
| **Arquivo / seção** | ARCH §7.3 (estados listados); F3/F4 (sem primitiva Quasar) |
| **Impacto** | Baixo — padrão do repo resolve na implementação. |
| **Sugestão** | “Seguir padrão visual mais próximo em telas platform (loading + botão Salvar `:loading` / disable).” |

### LACUNA-R08 — Mapa nominativo `registerColumns` → blocos do polish admin

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Além de nome/documento/e-mail/situação e tipo/empresa/realocado/token/expiração, se o register tiver outros campos, em qual bloco (Dados pessoais vs Vínculos) entram? “Situação” = `status`? |
| **Arquivo / seção** | ARCH §13 LACUNA-03.3 (agrupamento conceitual); sem keys do CRUD |
| **Impacto** | Baixo — polish Should; proibido mudar keys (03.4); inventário real está no arquivo a alterar. |
| **Sugestão** | “Situação = label visual de `status`; campos extras → bloco do atributo mais próximo; confirmar abrindo `UsersRegisterCrud`.” |

### LACUNA-R09 — Path exato do `@import` do partial SCSS

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Nos SFCs, o import é `~src/css/platform/visao-usuarios-tokens`, relativo `../../../css/...`, ou outro alias do Quasar 1 deste repo? |
| **Arquivo / seção** | ARCH §13 LACUNA-05 (onde: só nos componentes; não `app.scss`); path do arquivo sim, sintaxe de import não |
| **Impacto** | Baixo — build/lint; resolvível olhando imports SCSS existentes. |
| **Sugestão** | “Copiar convenção de `@import` já usada em outro componente platform; se pasta `css/platform` não existir, criar.” |

### LACUNA-R10 — `showSuccess` vs `showSucess` no `UserProfile` novo

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Arquivo novo: qual spelling de sucesso usar? |
| **Arquivo / seção** | ARCH F4 / LACUNA-21 (“consistência local do arquivo”); `UserProfile` ainda vazio |
| **Impacto** | Baixo. |
| **Sugestão** | “Preferir `showSuccess` se exportado em `global.js`; senão o export que o admin vizinho usa.” |

---

## Fixture / ambiente (não bloqueante — já diferido)

### LACUNA-R11 — Contas para VAL-01…VAL-06

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | Quais usuários/homolog usar para survey pendente, respondida, aposentadoria, ADMIN, SPECIALIST? |
| **Arquivo / seção** | ARCH §13 item 17; PACOTE §6 “Fixtures VAL”; SPEC §16 |
| **Impacto** | Médio **só na fase de aceite/RN** — docs já dizem que **não bloqueia implementação**. |
| **Sugestão** | Tabela VAL → conta na fase de aceite com operação (como já previsto). |

---

## Processo (não bloqueia código técnico)

### LACUNA-R12 — Onde está o “infográfico do plano” da LACUNA-22?

| Campo | Conteúdo |
|-------|----------|
| **Pergunta do dev** | ARCH §13.22 manda codar só após aprovação do infográfico; o PACOTE-1-v2 **é** essa aprovação, ou falta outro artefato? |
| **Arquivo / seção** | ARCH §13.22; PACOTE-1-v2 (síntese); SPEC/ARCH status ainda “rascunho” |
| **Impacto** | Processo — gate humano, não gap de design de tela. |
| **Sugestão** | Orquestrador marcar PACOTE-1-v2 + ARCH v1.1 como aprovados para implementação (ou apontar o infográfico). |

---

## Fora de LACUNA (respondido no v2 / ARCH §13)

- Disponível agora = só `UserCard`; Apoio = survey + cards apoio; duplicidade de simulador permanece.
- Inventário alterar / não tocar; polish admin = 5 bullets; payload GET array|objeto + merge + `saveCrud`; SCSS local; DOM wrappers; chip Ação; títulos canônicos; validação trim/required; pós-save na tela; toolbar + `$on`/`$off`; `q-btn`/`div.action`; empty = UserCard sem CTAs; SPECIALIST só perfil; radius 12px; ordem mobile; imports espelhando admin; agenda do mock ilustrativa.

---

*Fim LACUNAS-1-v2 — sem LACUNA aberta bloqueante; 12 resíduos não bloqueantes (R01–R12).*
