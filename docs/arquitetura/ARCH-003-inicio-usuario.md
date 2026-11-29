# ARCH-003 — Início do usuário (biscoito, empregado, empreendendo)

| Campo | Valor |
|-------|-------|
| Código / versão | ARCH-003 / v1.0 |
| Branch | `feat/inicio-usuario-biscoito-recolocacao` (front e backend) |
| SPEC de origem | [SPEC-003-inicio-usuario](../especificacoes/SPEC-003-inicio-usuario.md) |
| Descoberta | [RESUMO-DESCOBERTA](../entregas/inicio-usuario/RESUMO-DESCOBERTA.md) |
| Mock | [mock-inicio-usuario.html](../entregas/inicio-usuario/mocks/mock-inicio-usuario.html) |
| Base anterior | [PACOTE-1-v2 passos](../entregas/passos-usuario/PACOTE-1-v2.md), [ARCH-002](./ARCH-002-passos-usuario.md) |
| Stack | Front: Vue 2.6 + Quasar 1 (Options API). Backend: Node/TS + TypeORM + Postgres. Full-stack. |
| Status | rascunho para aprovação da Fase 3 |
| Data | 2026-11-29 |

Decisões fechadas estão na seção [ADR](#adr). Pasta `.ai/decisions` ausente nos repos legados — ADRs ficam neste arquivo (mesmo padrão do ARCH-002).

---

## 1. Contexto e objetivos

### Problema

O ex-colaborador (USER) já tem menu e home alinhados às entregas de passos/visão. O welcome card ainda esconde o placeholder de biscoito (`v-show="false"`). Não há self-service para declarar emprego ou empreendimento. No backend existem `users.realocated` e `users_realocated_logs` (só `userId` + `created_at`), gravados sobretudo pelo fluxo admin `POST /companies/employees/:id/realocate`. Não há frases motivacionais nem controle de 1 sorteio/dia. A métrica RH de “retorno” hoje confunde flag `REALOCATED` (só emprego) com o norte do protótipo (emprego **ou** empreendimento no mês).

### Metas desta entrega

1. Home USER (`/platform`) expõe Biscoito da Sorte, Me Recoloquei e Estou Empreendendo (UX do mock/Lovable, tokens da plataforma).
2. Biscoito: frases ativas no admin; no máximo 1 abertura por usuário por **dia civil** (`America/Sao_Paulo`); sem frase ativa → indisponível.
3. Emprego: marca `REALOCATED` + evento tipo `EMPLOYMENT` (empresa/cargo/setor opcionais ou “não informar”).
4. Empreendendo: **não** marca `REALOCATED`; grava evento `ENTREPRENEURSHIP` com descrição; **conta** na métrica mensal de retorno.
5. ADMIN: CRUD de frases + item de menu.
6. Relatórios que leem logs/contagem passam a distinguir tipo e incluir empreendimento na métrica de retorno, sem misturar com a flag de empregado.

### NFR

| ID | Requisito | Implicação de design |
|----|-----------|----------------------|
| RNF-01 | Auth USER vs ADMIN | Endpoints de declaração/sorteio: `ensuredAuthenticated` + usuário autenticado = ator (`request.user.id`). CRUD frases: + `ensureAdmin`. |
| RNF-02 | Vue 2 + Quasar 1; backend TypeORM/use cases | Sem Vue 3/React. Novos módulos no padrão `modules/*/useCases` do `prepara-me-backend`. Front Options API + `baseApiUrl`. |
| RNF-03 | Migrations versionadas; sem URL hardcoded | TypeORM migrations; front só `baseApiUrl` / `filterCrud` / `saveCrud` / axios com Bearer. |
| RNF-04 | UX Lovable adaptada | Diálogos Quasar, confete leve (CSS/canvas sem lib React), copy do mock. |

### Restrições que o desenho não atravessa

- Sem home completa Lovable (Avalie a gente, Dica do dia, quick actions extras).
- Sem páginas dos itens “Em breve”.
- Sem desfazer/`NOT_REALOCATED` nesta fatia.
- Sem alterar profundamente o fluxo admin `realocate` além de: (a) gravar `type = EMPLOYMENT` no log; (b) deixar de bloquear segundo log (ver ADR-03).
- Sem Prometheus/logger novo.

---

## 2. Recomendação e alternativas

### Abordagem A — Recomendada: estender `users_realocated_logs` + tabelas do biscoito

Uma migration amplia `users_realocated_logs` com `type` e campos de detalhe. Emprego e empreendimento são **linhas do mesmo log** (métrica mensal = distinct `userId` com log no mês, qualquer tipo). Tabelas novas só para o biscoito (`fortune_cookie_phrases`, `fortune_cookie_openings`). Use cases USER self-service + CRUD admin espelhando materials. Front: componente de ações no welcome card (desktop/mobile).

| Prós | Contras |
|------|---------|
| `UsersReport` e joins existentes continuam na mesma tabela | Precisa alterar `UsersRealocatedLogRepository.create` (hoje idempotente por `userId`) |
| Um único funil de “retorno ao trabalho” auditável por `type` | Relatório pode gerar mais de uma linha por usuário (já documentado no F5) |
| Menos tabelas irmãs / dual-write | Implementador precisa backfill `type = EMPLOYMENT` nos logs legados |
| Alinha A-04 da SPEC (estender log, não misturar na flag) | — |

### Abordagem B — Descartada: tabela irmã `user_return_events` + logs só emprego

Manter `users_realocated_logs` intocado para admin; criar `user_return_events` para self-service (emprego + empreender). Métricas passam a unir duas fontes.

| Prós | Contras |
|------|---------|
| Zero risco no create idempotente atual | Duplica conceito de “evento de retorno”; `UsersReport` e NPS precisam de UNION |
| — | Emprego self-service e admin ficam em silos; métrica mensal fica frágil |
| — | Mais código e mais chance de contar emprego duas vezes ou omitir um caminho |

### Por que A

A SPEC e a descoberta pedem um evento de retorno auditável por tipo, reaproveitando o log. A B economiza medo de migration e cria dívida de métrica. A A fecha RF-08 com uma fonte.

---

## 3. Visão de sistema

```mermaid
flowchart TB
  subgraph front [preparame-platform Vue 2 + Quasar 1]
    Home[HomeUser]
    Welcome[ExternalUserWelcomeCard / Mobile]
    Actions[HomeUserEngagementActions]
    Dialogs[Dialogs biscoito / emprego / empreender]
    AdminCRUD[FortuneCookiePhrases Query/Register]
    Menu[menuConfig ADMIN]
    Dash[DashBoardAnswers - métrica retorno]
  end

  subgraph api [prepara-me-backend]
    UC1[OpenFortuneCookieUseCase]
    UC2[GetFortuneCookieStatusUseCase]
    UC3[DeclareEmploymentUseCase]
    UC4[DeclareEntrepreneurshipUseCase]
    UC5[CRUD FortuneCookiePhrase use cases]
    UC6[NPSSurveyAnswers / UsersReport ajustados]
    Realocate[RealocateCompanyEmployeeUseCase]
  end

  subgraph db [Postgres]
    Phrases[(fortune_cookie_phrases)]
    Openings[(fortune_cookie_openings)]
    Logs[(users_realocated_logs + type/detalhes)]
    Users[(users.realocated)]
  end

  Home --> Welcome --> Actions --> Dialogs
  Actions --> UC1
  Actions --> UC2
  Actions --> UC3
  Actions --> UC4
  AdminCRUD --> UC5
  Menu --> AdminCRUD
  Dash --> UC6
  Realocate --> Logs
  Realocate --> Users
  UC1 --> Phrases
  UC1 --> Openings
  UC2 --> Openings
  UC3 --> Users
  UC3 --> Logs
  UC4 --> Logs
  UC5 --> Phrases
  UC6 --> Users
  UC6 --> Logs
```

### Fronteiras

| Caixa | FAZ | NÃO FAZ |
|-------|-----|---------|
| Welcome + Actions | CTAs, diálogos, confete, estado do biscoito do dia | Não reescreve seções Disponivel agora / Agenda / Apoio |
| CRUD frases | Listar/criar/editar/ativar-inativar | Não sorteia; não toca USER home |
| Use cases USER | Validam RN, persistem, retornam payload | Não aceitam `userId` de terceiros no body |
| `RealocateCompanyEmployee` | Continua realocando funcionário; grava log `EMPLOYMENT` | Não abre diálogo de empreender; não muda UI USER |
| NPS / UsersReport | Incluem retorno por log (ambos tipos) e expõem `type` | Não setam `REALOCATED` para empreendimento |
| Backend / front fora da lista nominativa | — | Não tocar |

---

## 4. Componentes e responsabilidades

### 4.1 Backend — use cases (Clean Architecture do repo)

Padrão do `prepara-me-backend`: `modules/<domínio>/useCases/...`, portas `I*Repository`, adapters TypeORM, DI em `shared/container`, rotas em `shared/infra/http/routes`.

| Use case | Responsabilidade | Não faz |
|----------|------------------|---------|
| `CreateFortuneCookiePhraseUseCase` | Upsert frase (texto + status); espelha create-with-id dos products/materials | Não sorteia |
| `FindAllFortuneCookiePhrasesUseCase` | Lista admin (ativas e inativas) | Não filtra só ativas (isso é do open) |
| `GetFortuneCookiePhraseByIdUseCase` | Detalhe para edição | — |
| `DeleteFortuneCookiePhraseUseCase` | Remove ou soft — **preferir** só status `INACTIVE` via update; delete físico opcional se materials tiver | Soft via status é suficiente (ADR-05) |
| `GetFortuneCookieStatusUseCase` | `{ available, message? }` para o USER autenticado no dia civil SP | Não sorteia |
| `OpenFortuneCookieUseCase` | Valida elegibilidade → sorteia ativa → grava opening → retorna frase | Não abre se já usado / sem ativas |
| `DeclareEmploymentUseCase` | Seta `REALOCATED`; cria log `EMPLOYMENT` com detalhes ou `details_omitted` | Não exige empresa/cargo/setor; não seta companyEmployee.realocate (fluxo empresa separado) |
| `DeclareEntrepreneurshipUseCase` | Valida descrição; cria log `ENTREPRENEURSHIP`; **não** altera `realocated` | Não marca empregado |
| `RealocateCompanyEmployeeUseCase` *(alterar)* | Além do atual: passar `type: EMPLOYMENT` no create do log; create passa a **sempre inserir** | Não grava empreendimento |

#### Portas / adapters

| Porta | Adapter |
|-------|---------|
| `IFortuneCookiePhraseRepository` | `FortuneCookiePhraseRepository` |
| `IFortuneCookieOpeningRepository` | `FortuneCookieOpeningRepository` |
| `IUsersRealocatedLogRepository` *(estender)* | `UsersRealocatedLogRepository` — `create` sempre insert; DTO com type/detalhes |
| `IUsersRepository` | existente |

### 4.2 Front — peças novas

| Peça | Responsabilidade | Não faz |
|------|------------------|---------|
| `HomeUserEngagementActions.vue` | Três CTAs + orquestra diálogos; GET status biscoito no mount; POST open/declare | Não altera layout das seções abaixo do welcome |
| `FortuneCookieDialog.vue` | Exibe frase + “Amanhã tem mais sorte” | Não cadastra frase |
| `DeclareEmploymentDialog.vue` | Passos do mock: escolher / form / cancelar; confete no sucesso | Não chama realocate de company employee |
| `DeclareEntrepreneurshipDialog.vue` | Textarea obrigatório; confete; aviso de que não marca empregado | — |
| `FortuneCookiePhrasesQueryCrud.vue` | Listagem admin (`url: "fortune-cookie-phrases"`) | — |
| `FortuneCookiePhrasesRegisterCrud.vue` | Form texto + status ACTIVE/INACTIVE | — |
| `fortuneCookiePhrases.route.js` | Rotas list/new/:id com `userTypes: ["ADMIN"]` | — |

### 4.3 Front — peças alteradas

| Peça | Mudança | Não faz |
|------|---------|---------|
| `ExternalUserWelcomeCard.vue` | Remove `v-show="false"` do bloco biscoito **ou** substitui pelo slot/`HomeUserEngagementActions`; lead “O que você gostaria de fazer hoje?” alinhado ao mock | Não remove poesia/header existentes além do necessário para caber CTAs |
| `ExternalUserWelcomeCardMobile.vue` | Idem mobile | — |
| `menuConfig.js` | Item ADMIN “Frases do Biscoito” (Operações, junto a Materiais) | Não mexe na lista USER da entrega de passos |
| `router/platform/index.js` | Spread das rotas de frases | — |
| `DashBoardAnswers.vue` *(mínimo)* | Consumir novo campo de retorno (emprego+empreender) se a API NPS/report passar a enviar; rótulo sem chamar empreendedor de “empregado” | Não redesenha o dashboard inteiro |

`HomeUser.vue`: **não alterar** além do que os welcome cards já embutem (CTAs ficam dentro dos cards). Se o implementador preferir CTAs como irmão do card, aí sim `HomeUser` ganha uma linha — preferência deste ARCH: **dentro** dos welcome cards para não regressar o layout das seções.

### 4.4 Inventário criar / alterar / não tocar

Ver [seção 13](#13-lista-nominativa-de-arquivos).

---

## 5. Modelo de dados

### 5.1 Entidades e relacionamentos

```mermaid
erDiagram
  users ||--o{ fortune_cookie_openings : abre
  fortune_cookie_phrases ||--o{ fortune_cookie_openings : sorteada_em
  users ||--o{ users_realocated_logs : gera
  users {
    uuid id PK
    varchar realocated "REALOCATED | NOT_REALOCATED"
  }
  fortune_cookie_phrases {
    uuid id PK
    text text
    varchar status "ACTIVE | INACTIVE"
    timestamptz created_at
    timestamptz updated_at
  }
  fortune_cookie_openings {
    uuid id PK
    uuid userId FK
    uuid phraseId FK
    date opened_on "dia civil SP"
    timestamptz created_at
  }
  users_realocated_logs {
    uuid id PK
    uuid userId FK
    varchar type "EMPLOYMENT | ENTREPRENEURSHIP"
    varchar company_name "nullable"
    varchar job_title "nullable"
    varchar sector "nullable"
    boolean details_omitted
    text entrepreneurship_description "nullable"
    timestamptz created_at
  }
```

Cardinalidades: User 1:N openings; Phrase 1:N openings; User 1:N logs (vários eventos ao longo do tempo).

### 5.2 Constraints / enforcement das RNs

| RN | Enforcement |
|----|-------------|
| RN-01 | `UNIQUE (userId, opened_on)` em `fortune_cookie_openings` + validação no use case antes do insert |
| RN-02/03 | Open só `WHERE status = 'ACTIVE'`; admin lista todos |
| RN-04 | Se count ativas = 0 → AppError 400 `FORTUNE_UNAVAILABLE` |
| RN-05 | DeclareEmployment: `users.realocated = REALOCATED` + log `EMPLOYMENT` na **mesma transação** |
| RN-06 | `details_omitted = true` **ou** campos opcionais (qualquer subconjunto); API não exige os três |
| RN-07 | DeclareEntrepreneurship: descrição `trim` não vazia; **não** atualiza `realocated` |
| RN-08 | Métricas de retorno leem logs com `type IN (...)`; flag permanece só emprego |
| RN-09 | Rotas frases + `ensureAdmin` |
| RN-10 | `userId` sempre de `request.user.id` |

Transações: DeclareEmployment (update user + insert log); OpenFortuneCookie (select ativas + insert opening) — se unique violar → 409.

### 5.3 Atributos críticos / DDL proposto

#### Nova: `fortune_cookie_phrases`

| Coluna | Tipo | Notas |
|--------|------|-------|
| `id` | `uuid` PK | app `uuid` / `gen_random_uuid()` |
| `text` | `text` | obrigatório; conteúdo longo de frase |
| `status` | `varchar(20)` | CHECK (`ACTIVE`,`INACTIVE`); default `ACTIVE` |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

#### Nova: `fortune_cookie_openings`

| Coluna | Tipo | Notas |
|--------|------|-------|
| `id` | `uuid` PK | |
| `userId` | `uuid` FK → `users(id)` | ON DELETE CASCADE ou SET NULL — seguir padrão do log (`SET NULL` legado); **preferir CASCADE** para openings (dado derivado) |
| `phraseId` | `uuid` FK → `fortune_cookie_phrases(id)` | ON DELETE RESTRICT (não apagar frase já sorteada; inativar) |
| `opened_on` | `date` | dia civil em `America/Sao_Paulo` no momento do open |
| `created_at` | `timestamptz` | |

Constraint: `UQ_fortune_openings_user_day UNIQUE ("userId", opened_on)`.

#### Alterar: `users_realocated_logs`

| Coluna | Tipo | Notas |
|--------|------|-------|
| `type` | `varchar(32)` NOT NULL | CHECK (`EMPLOYMENT`,`ENTREPRENEURSHIP`); **backfill** `EMPLOYMENT` nos existentes; default `EMPLOYMENT` |
| `company_name` | `varchar(120)` NULL | |
| `job_title` | `varchar(120)` NULL | cargo |
| `sector` | `varchar(120)` NULL | |
| `details_omitted` | `boolean` NOT NULL DEFAULT `false` | true quando USER escolhe “não informar” |
| `entrepreneurship_description` | `text` NULL | obrigatório na app se `type = ENTREPRENEURSHIP` |

Índice sugerido: `(created_at)`, `("userId", created_at)`, `(type, created_at)` para métrica mensal.

#### Sem alteração de coluna em `users`

Continua só `realocated` (`REALOCATED` / `NOT_REALOCATED`). Detalhes de emprego **não** viram colunas em `users`.

### 5.4 Impacto em métricas (NPS / UsersReport)

| Consumidor | Hoje | Depois |
|------------|------|--------|
| `NPSSurveyAnswersUseCase.getRealocateds` / `getRealocatedsNumber` | Filtra `realocated == REALOCATED` | **Mantém** como indicador de **empregado/realocado** (flag). **Acrescenta** `returnToWorkCount` (e opcionalmente `%`) = distinct usuários do filtro com **pelo menos um** log `EMPLOYMENT` **ou** `ENTREPRENEURSHIP` no período/conjunto já usado pelo dashboard — ou, se o dashboard não tem período, no conjunto de usuários da empresa: distinct com qualquer log desses tipos. Documentar no response JSON novos campos para o front. |
| `UsersReport` SQL | `left join users_realocated_logs` sem tipo; 1 log/user na prática | Projetar `url.type`, detalhes; aceitar N linhas/usuário (um evento = uma linha). Export continua útil para auditoria. |
| `Schedules` report (joins url) | Data de realocação | Sem mudança obrigatória de fórmula; se usar “tem log”, empreendimento passará a aparecer — aceitável (retorno). Não setar `realocate` de company employee. |
| Dashboard front | `realocateds`, `realocatedCount` | Exibir também contagem/rótulo de **retorno ao trabalho** (ambos tipos) quando a API enviar; não rotular empreendedor como “REALOCATED”. |

---

## 6. Fluxos de negócio no sistema

### F1 — Abrir biscoito da sorte (US-01 / CA-01..03)

1. USER autenticado abre `/platform`; `HomeUserEngagementActions` monta.
2. UI → `GET /fortune-cookie/status` (Bearer USER).
3. Use case: calcula `today = date em America/Sao_Paulo`; busca opening `(userId, today)`; conta frases `ACTIVE`.
4. Resposta: `{ available: true }` **ou** `{ available: false, reason: "ALREADY_OPENED" | "NO_ACTIVE_PHRASES", message }`.
5. UI: se não available por já aberto → botão disabled “Amanhã tem mais sorte”; se sem frases → disabled “Indisponível”.
6. Clique elegível → `POST /fortune-cookie/open`.
7. Use case: revalida dia; se já aberto → `AppError` 409 `FORTUNE_ALREADY_OPENED`; se zero ativas → 400 `FORTUNE_UNAVAILABLE`.
8. Sorteio: `ORDER BY random() LIMIT 1` (Postgres) entre ativas.
9. Insert `fortune_cookie_openings` (`phraseId`, `opened_on = today`); unique race → 409.
10. Resposta 200 `{ phrase: { id, text }, openedOn }`.
11. UI: diálogo com frase; botão passa a disabled.

### F2 — Me Recoloquei / emprego (US-02 / CA-04..05) — **fecha Q-01**

1. Clique “Me Recoloquei” → diálogo (passo escolha).
2. “Cliquei por engano” → fecha; **zero** persistência (A-03).
3. “Prefiro não informar” → `POST /users/me/declare-employment` `{ detailsOmitted: true }`.
4. “Informar…” → form empresa/cargo/setor (todos opcionais) → `POST` `{ detailsOmitted: false, companyName?, jobTitle?, sector? }`.
5. Use case (`request.user.id`):
   - Atualiza `users.realocated = REALOCATED` (mesmo se já era — idempotente na flag).
   - **Sempre** insere novo log `type = EMPLOYMENT` com campos / `details_omitted`.
6. **Q-01 (fechado):** se já `REALOCATED` e clica de novo → **permitir**: novo evento + atualiza dados opcionais **no novo log** (não bloqueia). Celebração igual. (ADR-02)
7. 200 `{ realocated: "REALOCATED", eventId, type: "EMPLOYMENT" }`.
8. UI: confete + fechar diálogo.
9. Erros: 401; 400 validação; 500 genérico → `showError`.

### F3 — Estou empreendendo (US-03 / CA-06..07)

1. Diálogo; textarea obrigatório.
2. Confirmar vazio → validação UI; se chegar API → 400 `ENTREPRENEURSHIP_DESCRIPTION_REQUIRED`.
3. `POST /users/me/declare-entrepreneurship` `{ description }`.
4. Use case: insert log `ENTREPRENEURSHIP` + `entrepreneurship_description`; **não** chama update de `realocated`.
5. 200 `{ type: "ENTREPRENEURSHIP", eventId, realocated: <valor atual inalterado> }`.
6. UI: confete; copy de que não marca como empregado.

### F4 — Admin CRUD frases (US-04 / CA-08..09)

1. Menu ADMIN → Frases do Biscoito → `/fortune-cookie-phrases`.
2. Listagem `GET /fortune-cookie-phrases` (ADMIN).
3. Novo/editar via `CrudRegister` → `POST /fortune-cookie-phrases` com ou sem `id` (upsert, padrão products).
4. Status ACTIVE/INACTIVE no form (Select).
5. Frase INACTIVE não entra no `OpenFortuneCookie` (CA-09).
6. USER tentando CRUD → 403 `ensureAdmin`.

### F5 — Métrica mensal de retorno (RF-08)

1. Eventos `EMPLOYMENT` e `ENTREPRENEURSHIP` em `users_realocated_logs`.
2. Contagem norte: **distinct `userId`** com `created_at` no mês civil SP (ou no conjunto já filtrado pelo relatório) e `type IN ('EMPLOYMENT','ENTREPRENEURSHIP')`.
3. Distinção auditável: coluna/campo `type` no UsersReport e nos novos campos NPS.
4. `% REALOCATED` por **flag** permanece significado “empregado/realocado”; UI do dashboard não deve fundir os dois rótulos.
5. Admin `realocate` continua gerando `EMPLOYMENT` (agora com type explícito) e entra na mesma métrica.

---

## 7. API / contratos

### 7.1 Catálogo de rotas desta entrega

| Recurso | Método | Rota | Auth | Uso |
|---------|--------|------|------|-----|
| Frases | POST | `/fortune-cookie-phrases` | ADMIN | Criar/atualizar (body com `id` opcional) |
| Frases | GET | `/fortune-cookie-phrases` | ADMIN | Listagem CRUD |
| Frases | GET | `/fortune-cookie-phrases/:id` | ADMIN | Detalhe edição |
| Frases | DELETE | `/fortune-cookie-phrases/:id` | ADMIN | Opcional; preferir inativar via POST |
| Status biscoito | GET | `/fortune-cookie/status` | USER* | Elegibilidade do dia |
| Abrir biscoito | POST | `/fortune-cookie/open` | USER* | Sorteio + marca uso |
| Declarar emprego | POST | `/users/me/declare-employment` | USER* | REALOCATED + log EMPLOYMENT |
| Declarar empreender | POST | `/users/me/declare-entrepreneurship` | USER* | Log ENTREPRENEURSHIP |
| (existente) Realocate | POST | `/companies/employees/:id/realocate` | auth atual | Ajuste interno type=EMPLOYMENT |

\*USER* = `ensuredAuthenticated`; o ator é sempre `request.user.id`. Não há middleware `ensureUser` no repo — não inventar; se `type !== USER`, ainda assim só altera o próprio registro (aceitável). Opcional futuro: recusar não-USER com 403.

Registrar em `routes/index.ts`:

- `router.use("/fortune-cookie-phrases", fortuneCookiePhrasesRoutes);`
- `router.use("/fortune-cookie", fortuneCookieRoutes);`
- rotas `me/declare-*` em `users.routes.ts`.

### 7.2 Payloads

#### `POST /fortune-cookie-phrases`

```json
{
  "id": "uuid-opcional-para-update",
  "text": "A sorte favorece quem se prepara.",
  "status": "ACTIVE"
}
```

Resposta 201/200: entidade completa.

#### `GET /fortune-cookie/status`

```json
{
  "available": false,
  "reason": "ALREADY_OPENED",
  "message": "Amanhã tem mais sorte",
  "openedOn": "2026-11-29",
  "timezone": "America/Sao_Paulo"
}
```

#### `POST /fortune-cookie/open`

Body vazio `{}`. Sucesso:

```json
{
  "phrase": { "id": "...", "text": "..." },
  "openedOn": "2026-11-29",
  "timezone": "America/Sao_Paulo"
}
```

#### `POST /users/me/declare-employment`

```json
{
  "detailsOmitted": false,
  "companyName": "Acme",
  "jobTitle": "Analista",
  "sector": "Tech"
}
```

ou `{ "detailsOmitted": true }`.

#### `POST /users/me/declare-entrepreneurship`

```json
{ "description": "Consultoria de carreira" }
```

### 7.3 Auth, erros, versionamento

| Situação | HTTP | code / message |
|----------|------|----------------|
| Não autenticado | 401 | padrão JWT atual |
| USER em rota ADMIN | 403 | `User is not admin` |
| Segundo biscoito no dia | 409 | `FORTUNE_ALREADY_OPENED` |
| Sem frases ativas | 400 | `FORTUNE_UNAVAILABLE` |
| Empreender sem texto | 400 | `ENTREPRENEURSHIP_DESCRIPTION_REQUIRED` |
| Frase sem texto (admin) | 400 | `PHRASE_TEXT_REQUIRED` |
| Status inválido | 400 | `INVALID_PHRASE_STATUS` |

Formato: `AppError(message, statusCode)` como hoje (mensagem string; front `showError`). Códigos mnemônicos vão **na message** ou campo extra se o handler já permitir — não reinventar envelope global nesta fatia.

Sem versionamento `/v1` — prefixo flat como o restante da API.

OpenAPI: não obrigatório no repo legado; contrato = esta seção + testes de use case.

---

## 8. Infra

Caminho oficial backend (já existente):

```bash
# em D:\Program\prepara-me-backend
docker compose build
docker compose up
```

- Postgres: host port `5435` → `5432`, DB `preparame` (`docker-compose.yml`).
- API: `3334` (front `process.env.API` / `baseApiUrl` tipicamente `http://localhost:3334`).
- Migrations TypeORM no boot/comando já usado pelo projeto — **não** trocar stack.
- Front: `yarn dev` em `preparame-platform`.
- Timezone civil do biscoito: **fixo da aplicação** documentado como `America/Sao_Paulo` (ADR-01), independente do TZ do container; implementar com lib já presente (`date-fns-tz` / cálculo explícito) ou `AT TIME ZONE` no SQL do `opened_on`.

---

## 9. Estrutura de pastas / branch

Branch (ambos repos): `feat/inicio-usuario-biscoito-recolocacao`.

### Backend (novo sob `src/modules/`)

```text
src/modules/fortuneCookie/
  enums/FortuneCookiePhraseStatusEnum.ts
  dtos/...
  repositories/IFortuneCookiePhraseRepository.ts
  repositories/IFortuneCookieOpeningRepository.ts
  infra/typeorm/entities/FortuneCookiePhrase.ts
  infra/typeorm/entities/FortuneCookieOpening.ts
  infra/typeorm/repositories/...
  useCases/createFortuneCookiePhrase/...
  useCases/findAllFortuneCookiePhrases/...
  useCases/getFortuneCookiePhraseById/...
  useCases/deleteFortuneCookiePhrase/...   # opcional
  useCases/getFortuneCookieStatus/...
  useCases/openFortuneCookie/...

src/modules/accounts/useCases/declareEmployment/...
src/modules/accounts/useCases/declareEntrepreneurship/...
# + alterar UserRealocatedLog entity, DTO, repository, RealocateCompanyEmployeeUseCase
# + migration(s) em shared/infra/typeorm/migrations
# + routes fortuneCookie*.routes.ts + users.routes + index
# + container repositories
```

### Front

```text
src/components/platform/home/engagement/
  HomeUserEngagementActions.vue
  FortuneCookieDialog.vue
  DeclareEmploymentDialog.vue
  DeclareEntrepreneurshipDialog.vue
src/components/platform/fortuneCookiePhrases/
  FortuneCookiePhrasesQueryCrud.vue
  FortuneCookiePhrasesRegisterCrud.vue
src/router/platform/fortuneCookiePhrases.route.js
```

---

## ADR

### ADR-01 — Dia civil = `America/Sao_Paulo`

Fecha A-01 da SPEC. `opened_on` é `date` calculado nesse fuso no use case (ou SQL `timezone('America/Sao_Paulo', now())::date`). Resposta de status/open inclui `timezone` para transparência. Não usar só UTC date do servidor sem documentar.

### ADR-02 — Q-01: re-clique Me Recoloquei permitido

Fecha Q-01. Sempre cria **novo** log `EMPLOYMENT`; flag permanece/fica `REALOCATED`; detalhes novos ficam no log novo. Não bloquear. Não há “update in place” do log antigo.

### ADR-03 — `UsersRealocatedLogRepository.create` deixa de ser idempotente

Hoje: `findOne({ userId })` e retorna existente. Isso impede segundo emprego, empreender depois de emprego, e Q-01. **Novo comportamento:** sempre `save` de nova linha. Admin realocate também gera novo evento (auditoria melhor). Sem migration de dados além do backfill de `type`.

### ADR-04 — Empreendendo não toca `realocated`

Confirma D-04 / RN-07. Métrica de retorno lê logs; indicador de empregado lê flag.

### ADR-05 — Frases: ativar/inativar; delete físico opcional

Must é ACTIVE/INACTIVE. DELETE HTTP pode existir por simetria com materials, mas inativar é o caminho de negócio para não quebrar FK de openings (RESTRICT).

### ADR-06 — Confete sem React

Celebração com CSS/Quasar (ou canvas mínimo vanilla). Proibido puxar componente Lovable/React.

---

## 10. Riscos e decisões abertas

| Risco | Mitigação |
|-------|-----------|
| Mudança do create idempotente afeta expectativa “1 log por user” em relatórios | UsersReport já agrupa por `url.created_at`; documentar N eventos; métrica mensal usa **distinct userId** |
| NPS `% realocateds` vs contagem de retorno confundem RH | Campos e rótulos separados no JSON e no dashboard |
| Race no biscoito (dois cliques) | UNIQUE + 409 |
| Sem frases ativas em produção | CA-03; seed **não** obrigatório — admin cadastra |
| Welcome card desktop/mobile divergirem | Mesmo componente filho `HomeUserEngagementActions` nos dois |
| `companyEmployees.realocate` não setado no self-service | Intencional: fluxo empresa ≠ self-service USER; métrica de retorno não depende desse boolean |

Decisões de negócio desta fatia estão fechadas (Q-01 e timezone neste ARCH). Nenhuma pergunta aberta bloqueante.

---

## 11. Plano de implementação

Ordem sugerida (skills: `backend` → `frontend` / padrões CRUD do repo; depois review e VALs):

1. **Migration(s)** Postgres: tabelas biscoito + alter logs + backfill `type` + índices + UNIQUE opening.
2. **Entities / DTOs / repositories / DI** (phrases, openings, estender log).
3. **Use cases admin frases** + rotas + espelho materials.
4. **Use cases status/open** + testes unitários RN-01..04.
5. **DeclareEmployment / DeclareEntrepreneurship** + ajuste `RealocateCompanyEmployee` (type + create).
6. **NPSSurveyAnswers + UsersReport** (campos type / returnToWork*).
7. **Front admin CRUD** + menu + rotas.
8. **Front home** engagement actions + diálogos + ligar welcome cards.
9. **Dashboard** mínimo para novo campo.
10. **`yarn lint`** nos arquivos tocados (front); testes use case backend.
11. VAL-01..06 manuais (SPEC §16).

Encaixe VAL: F1→VAL-01/02; F2→VAL-03/04; F3→VAL-05; F4→VAL-06; F5→checagem de relatório com um emprego e um empreender no mês.

---

## 12. Validação de arquitetura

### 12.1 Modelo de dados

- [x] Tabelas/coleções com campos (phrases, openings, logs alterados)
- [x] Cardinalidades e FKs
- [x] Constraints UNIQUE dia, CHECK type/status
- [x] Transações multi-write (emprego; open)

### 12.2 Cadastros (write)

- [x] Frase (admin)
- [x] Opening (sistema)
- [x] Declaração emprego / empreender
- [x] Flag REALOCATED (só emprego)

### 12.3 Consultas (read)

- [x] Listagem/detalhe frases
- [x] Status biscoito
- [x] Relatórios com type / retorno

### 12.4 Rotas / contratos

- [x] Catálogo completo §7.1
- [x] Códigos de erro §7.3
- [x] Auth ADMIN vs autenticado

### 12.5 Fluxos SPEC

- [x] F1 biscoito, F2 emprego, F3 empreender, F4 admin, F5 métrica

### 12.6 Infra

- [x] Docker Compose backend documentado
- [x] Timezone civil documentado (ADR-01)

### 12.7 Escopo

- [x] Só esta entrega; fora de escopo Lovable completo / Em breve / Vue3

### 12.8 Fechamentos SPEC

- [x] Q-01 → ADR-02 (permitir re-clique + novo evento)
- [x] A-01 timezone → ADR-01 (`America/Sao_Paulo`)

---

## 13. Lista nominativa de arquivos

### 13.1 Backend `D:\Program\prepara-me-backend` — CRIAR

| Arquivo |
|---------|
| `src/shared/infra/typeorm/migrations/<ts>-CreateFortuneCookieAndExtendRealocatedLogs.ts` |
| `src/modules/fortuneCookie/enums/FortuneCookiePhraseStatusEnum.ts` |
| `src/modules/fortuneCookie/enums` (se útil) |
| `src/modules/fortuneCookie/dtos/ICreateFortuneCookiePhraseDTO.ts` |
| `src/modules/fortuneCookie/dtos/ICreateFortuneCookieOpeningDTO.ts` |
| `src/modules/fortuneCookie/repositories/IFortuneCookiePhraseRepository.ts` |
| `src/modules/fortuneCookie/repositories/IFortuneCookieOpeningRepository.ts` |
| `src/modules/fortuneCookie/infra/typeorm/entities/FortuneCookiePhrase.ts` |
| `src/modules/fortuneCookie/infra/typeorm/entities/FortuneCookieOpening.ts` |
| `src/modules/fortuneCookie/infra/typeorm/repositories/FortuneCookiePhraseRepository.ts` |
| `src/modules/fortuneCookie/infra/typeorm/repositories/FortuneCookieOpeningRepository.ts` |
| `src/modules/fortuneCookie/useCases/createFortuneCookiePhrase/*` |
| `src/modules/fortuneCookie/useCases/findAllFortuneCookiePhrases/*` |
| `src/modules/fortuneCookie/useCases/getFortuneCookiePhraseById/*` |
| `src/modules/fortuneCookie/useCases/deleteFortuneCookiePhrase/*` (opcional) |
| `src/modules/fortuneCookie/useCases/getFortuneCookieStatus/*` |
| `src/modules/fortuneCookie/useCases/openFortuneCookie/*` |
| `src/modules/accounts/useCases/declareEmployment/*` |
| `src/modules/accounts/useCases/declareEntrepreneurship/*` |
| `src/modules/accounts/enums/UserReturnEventTypeEnum.ts` (`EMPLOYMENT` \| `ENTREPRENEURSHIP`) |
| `src/shared/infra/http/routes/fortuneCookiePhrases.routes.ts` |
| `src/shared/infra/http/routes/fortuneCookie.routes.ts` |
| `src/shared/container/repositories/fortuneCookie.ts` (ou trecho em arquivo existente de container) |

### 13.2 Backend — ALTERAR

| Arquivo | Motivo |
|---------|--------|
| `src/modules/accounts/infra/typeorm/entities/UserRealocatedLog.ts` | Colunas type/detalhes |
| `src/modules/accounts/dtos/ICreateUserRealocatedLogDTO.ts` | Novos campos |
| `src/modules/accounts/repositories/IUsersRealocatedLogRepository.ts` | Assinatura create |
| `src/modules/accounts/infra/typeorm/repositories/UsersRealocatedLogRepository.ts` | Sempre insert |
| `src/modules/company/useCases/realocateCompanyEmployee/RealocateCompanyEmployeeUseCase.ts` | Passar type EMPLOYMENT |
| `src/shared/infra/http/routes/users.routes.ts` | declare-employment / declare-entrepreneurship |
| `src/shared/infra/http/routes/index.ts` | Registrar rotas fortune |
| `src/shared/container/repositories/users.ts` ou `index` do container | Bindings novos |
| `src/reports/NPSSurveyAnswers/useCase/NPSSurveyAnswersUseCase.ts` | returnToWork* + manter flag |
| `src/reports/UsersReport/entities/UsersReport.ts` | Projetar type/detalhes |
| `src/reports/UsersReport/useCase/UsersReportUseCase.ts` | Mapear novos campos se houver DTO |

### 13.3 Backend — NÃO TOCAR

| Área |
|------|
| Fluxos de auth JWT além de usar middlewares existentes |
| `CreateCompanyEmployee*` (exceto se compile quebrar por DTO — evitar) |
| Mentorias, simulador, materiais (lógica de negócio) |
| Dockerfile/compose (só usar) |
| Logger/Prometheus novos |

### 13.4 Front `d:\Program\preparame-platform` — CRIAR

| Arquivo |
|---------|
| `src/components/platform/home/engagement/HomeUserEngagementActions.vue` |
| `src/components/platform/home/engagement/FortuneCookieDialog.vue` |
| `src/components/platform/home/engagement/DeclareEmploymentDialog.vue` |
| `src/components/platform/home/engagement/DeclareEntrepreneurshipDialog.vue` |
| `src/components/platform/fortuneCookiePhrases/FortuneCookiePhrasesQueryCrud.vue` |
| `src/components/platform/fortuneCookiePhrases/FortuneCookiePhrasesRegisterCrud.vue` |
| `src/router/platform/fortuneCookiePhrases.route.js` |

### 13.5 Front — ALTERAR

| Arquivo | Motivo |
|---------|--------|
| `src/components/platform/home/externalUser/ExternalUserWelcomeCard.vue` | Remover hide; montar CTAs |
| `src/components/platform/home/externalUser/ExternalUserWelcomeCardMobile.vue` | Idem |
| `src/components/platform/navMenu/menuConfig.js` | Item ADMIN frases |
| `src/router/platform/index.js` | Import rotas frases |
| `src/components/platform/home/templates/DashBoardAnswers.vue` | Mínimo: novo indicador retorno (se API enviar) |

### 13.6 Front — NÃO TOCAR

| Área |
|------|
| `menuConfig.js` lista USER (passos) — salvo bug bloqueante |
| Páginas `userSteps/*`, `SideNavMenu` comingSoon |
| `UserCard`, Schedule, Apoio cards |
| Materials/Products CRUD (só espelhar) |
| Site público / Vue 3 |

### 13.7 Docs (este ARCH)

| Arquivo | Ação |
|---------|------|
| `docs/arquitetura/ARCH-003-inicio-usuario.md` | Criar (este arquivo) |
| SPEC-003 / RESUMO-DESCOBERTA / mock | Não reescrever nesta fase |

---

## 14. Histórico de revisão

| Versão | Data | Autor | Mudança |
|--------|------|-------|---------|
| 1.0 | 2026-11-29 | Agent arquiteto (Fase 3) | Desenho inicial full-stack a partir da SPEC-003 |
