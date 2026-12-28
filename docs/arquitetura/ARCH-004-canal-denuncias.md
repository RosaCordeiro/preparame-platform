# ARCH-004 — Canal de Denúncias (PRE-7 + PRE-8)

| Campo | Valor |
|-------|-------|
| Código / versão | ARCH-004 / v0.1 |
| Branch | `feat/canal-denuncias` (front e backend) |
| SPEC de origem | [SPEC-004-canal-denuncias](../especificacoes/SPEC-004-canal-denuncias.md) |
| Análise | [ANALISE-pre-7-pre-8](../entregas/pre-7-pre-8-denuncias/ANALISE-pre-7-pre-8.md) |
| Mock | [mock-canal-denuncias.html](../entregas/pre-7-pre-8-denuncias/mocks/mock-canal-denuncias.html) |
| SI | [SEGURANCA-SI.md](../entregas/pre-7-pre-8-denuncias/SEGURANCA-SI.md) |
| Stack | Front: Vue 2.6 + Quasar 1 (Options API). Backend: Node/TS + TypeORM + Postgres. |
| Status | aprovado |
| Data | 2026-12-22 |

Decisões fechadas estão na seção [ADR](#adr). A pasta `.ai/decisions` não existe nos repos legados — os ADRs ficam neste arquivo, no mesmo padrão do ARCH-002 e do ARCH-003.

O subagent `arquiteto` não está disponível nesta sessão. O desenho foi feito neste chat, seguindo a skill de arquitetura.

---

## 1. Contexto e objetivos

### Problema

O menu USER já mostra “Canal de Denúncia” como Em breve. Em `github/main`, o menu COMPANY_ADMIN e o Painel Executivo mostram “Gestão de Conflitos”, “Canal de Denúncias” e os cards `newConflictManagement`, `newWhistleblowingChannel` e `laborRiskReduction` também Em breve. Não há tabela, rota nem tela. “Dúvidas sobre a Rescisão” grava só `laborRiskAlert` e não serve como lista.

A SPEC-004 pede um canal único: USER com empresa registra; só o autor resolve; ADMIN gere categorias e lê tudo, com autor; RH vê só totais por categoria, com mínimo 5.

### Metas desta entrega

1. USER com `users.companyId` cria, lista e resolve só os próprios registros.
2. USER sem empresa vê o bloqueio; a API recusa create e list.
3. ADMIN cadastra categorias globais e lê todos os registros, com autor e empresa.
4. COMPANY_ADMIN lê só o relatório agregado da própria empresa.
5. Menu USER, menu RH e os três cards de conflito/denúncia/redução PDR abrem as telas novas.

### NFR

| ID | Requisito | Implicação de design |
|----|-----------|----------------------|
| RNF-01 | Token da plataforma | Toda rota nova: `ensuredAuthenticated`. Sem token ou token inválido: 401. |
| RNF-02 | USER só vê os seus | `author_id` vem de `request.user.id`. Id de outro autor: 404, sem corpo do registro. |
| RNF-03 | RH só totais da própria empresa | `GET /whistleblowing/report` usa `companyId` do usuário logado. DTO sem `description` e sem autor. |
| RNF-04 | Categorias e gestão: só ADMIN | `ensureAdmin` nas rotas `/whistleblowing/admin/*`. |
| RNF-05 | Sem hub/SC | Decisão A-03 da SPEC. Auth = JWT atual + checagem de perfil. |
| RNF-07 | Minimização | Resposta RH só com categoria e totais. |
| RNF-11 | Auditoria de datas | `created_at` no insert; `resolved_at` no resolve. |
| RNF-12 | Log sem descrição e sem token | Use cases e controllers não logam body nem `Authorization`. |
| RNF-13 | Vue 2 + Quasar 1 | Telas Options API, `baseApiUrl`, padrão da área logada. |
| RNF-14 | Sem logger novo | Sem `@clamed/logger` e sem `light-node-metrics`. |

### Restrições que o desenho não atravessa

- Sem Vue 3, sem React, sem hub Clamed, sem procedimento SC.
- Sem chat, anexo, mediação, protocolo externo ou prazo legal.
- Sem unificar com `laborRiskAlert`.
- Sem card PRE-13 próprio; o relatório por categoria cobre o volume.
- Sem reescrever o CORS global `*` de `app.ts` nesta feat: restringir CORS muda todas as rotas da plataforma. SI-4.1 permanece PENDENTE.
- Sem corrigir o guard global de `src/router/index.js` nesta feat: o guard hoje deixa passar perfil fora da lista. A API é a autorização. As páginas novas conferem o perfil no `mounted` e redirecionam.
- Sem copiar o atalho de anonimato do NPS (`NPSSurveyAnswersUseCase.getLaborIssues`).
- Base de código: a branch nasceu da linha do menu USER. O Painel Executivo RH e o menu COMPANY_ADMIN novos estão em `github/main` e precisam entrar antes de ligar cards e menu RH.

---

## 2. Recomendação e alternativas

### Abordagem A — Recomendada: módulo `whistleblowing` no padrão atual do backend

Novo módulo `src/modules/whistleblowing` com entities, repositories e use cases, no mesmo estilo de `fortuneCookie`. Duas tabelas: `whistleblowing_categories` e `whistleblowing_reports`. Prefixo de rota `/whistleblowing`, porque `/reports` já existe para relatórios NPS/agendas. Front: página USER, CRUD Admin de categorias, lista Admin de registros, relatório RH.

| Prós | Contras |
|------|---------|
| Segue o repo; o implementador já conhece o padrão | Não introduz as pastas `core/domain` da skill Clamed, que este repo não usa |
| Um canal, duas tabelas, DTO diferente por perfil | Relatório RH é query agregada, sem reuso da lista Admin |
| Prefixo novo evita colidir com `/reports` | Precisa trazer o Painel RH de `github/main` |

### Abordagem B — Descartada: reusar `laborRiskAlert` e um CRUD genérico de tickets

Esticar o alerta de rescisão ou um CRUD genérico.

| Prós | Contras |
|------|---------|
| Menos tabela | `laborRiskAlert` é um flag único, sem lista, sem categoria, sem anonimato |
| — | CRUD genérico devolveria descrição ao RH se o filtro falhar |
| — | Mistura o pedido de contato da rescisão com o canal, contra a SPEC |

### Por que A

A SPEC exige lista, categoria, resolução com data e três visões com campos diferentes. A B mistura fluxos e aumenta o risco de vazar texto ao RH.

---

## 3. Visão de sistema

```mermaid
flowchart TB
  subgraph front [preparame-platform Vue 2 + Quasar 1]
    UserPage[UserChannelPage]
    AdminCat[AdminCategories CRUD]
    AdminRep[AdminReportsPage]
    RhPage[CompanyReportPage]
    MenuUser[menu USER]
    MenuRh[menu COMPANY_ADMIN]
    Cards[DashBoardRhMetrics cards]
  end

  subgraph api [prepara-me-backend /whistleblowing]
    UCUser[Create / ListMine / GetMine / Resolve]
    UCCat[ListActive + AdminCategory CRUD]
    UCAdmin[AdminListReports / AdminGetReport]
    UCRh[CompanyReport]
    MW[ensuredAuthenticated + ensureUser / ensureAdmin / ensureCompanyAdmin]
  end

  subgraph db [Postgres]
    Cat[(whistleblowing_categories)]
    Rep[(whistleblowing_reports)]
    Users[(users.companyId)]
  end

  MenuUser --> UserPage
  MenuRh --> RhPage
  Cards --> RhPage
  UserPage --> MW --> UCUser
  AdminCat --> MW --> UCCat
  AdminRep --> MW --> UCAdmin
  RhPage --> MW --> UCRh
  UCUser --> Rep
  UCUser --> Cat
  UCUser --> Users
  UCCat --> Cat
  UCAdmin --> Rep
  UCRh --> Rep
  UCRh --> Users
```

### Fronteiras

| Caixa | FAZ | NÃO FAZ |
|-------|-----|---------|
| Página USER | Lista, cria, abre e resolve os próprios registros; mostra bloqueio B2C | Não chama rota Admin nem relatório RH |
| CRUD Admin categorias | Cria, lista, edita nome, ativa/desativa | Não apaga categoria; não resolve registro |
| Lista Admin registros | Lista e abre com autor, empresa, descrição, datas | Não marca resolvido |
| Relatório RH | Mostra totais das categorias com ≥ 5 registros da empresa | Não tem detalhe de registro; não mostra texto nem autor |
| Use cases | Validam RN, persistem, montam DTO do perfil | Não aceitam `authorId` nem `companyId` do body/query |
| Relatório RH (API) | Agrega por categoria com `HAVING count >= 5` | Não devolve lista de registros |
| NPS / `laborRiskAlert` | Permanecem como estão | Não leem nem gravam o canal |

---

## 4. Componentes e responsabilidades

O backend **não** usa `core/domain` da skill Clean Architecture Clamed. Esta feat segue `modules/<nome>/useCases` + TypeORM, como `fortuneCookie` e o ARCH-003. Controllers só leem HTTP e chamam o use case. SQL fica no repositório.

### 4.1 Backend — use cases

| Use case | Responsabilidade | Não faz |
|----------|------------------|---------|
| `CreateReportUseCase` | USER + empresa + categoria ativa + descrição; grava `OPEN` | Não lista para RH |
| `ListMyReportsUseCase` | Lista paginada de `request.user.id` | Não lista de outro USER |
| `GetMyReportUseCase` | Detalhe se `author_id` = usuário | Não devolve registro alheio |
| `ResolveReportUseCase` | Autor marca `RESOLVED` e grava `resolved_at` | Admin/RH não resolvem; não reabre |
| `ListActiveCategoriesUseCase` | Categorias `ACTIVE` para o formulário USER | Não inclui inativas |
| `CreateCategoryUseCase` | Admin cria categoria `ACTIVE` | Não cria registro |
| `ListCategoriesUseCase` | Admin lista ativas e inativas | Não filtra só ativas |
| `GetCategoryByIdUseCase` | Detalhe para edição | — |
| `UpdateCategoryUseCase` | Admin edita o nome | Não muda status neste update |
| `UpdateCategoryStatusUseCase` | Admin ativa/desativa | Não apaga |
| `AdminListReportsUseCase` | Lista paginada de todos os registros, com autor e empresa | Não resolve |
| `AdminGetReportUseCase` | Detalhe com autor, empresa, descrição, datas | Não resolve |
| `CompanyReportUseCase` | Agrega por categoria da `companyId` do RH; só grupos com count ≥ 5 | Não devolve descrição nem autor |

### 4.2 Portas / adapters

| Porta | Adapter |
|-------|---------|
| `IWhistleblowingCategoriesRepository` | `WhistleblowingCategoriesRepository` |
| `IWhistleblowingReportsRepository` | `WhistleblowingReportsRepository` |
| `IUsersRepository` | existente — ler `type` e `companyId` |

Métodos da porta de registros: `create`, `findById`, `findByAuthorPaginated`, `resolve`, `findAllPaginated`, `countByCompanyAndCategory`. A agregação do RH fica em `countByCompanyAndCategory` (SQL `GROUP BY` + `HAVING COUNT(*) >= 5`).

### 4.3 Middlewares

| Middleware | Regra | Não faz |
|------------|-------|---------|
| `ensuredAuthenticated` | JWT atual; 401 | Não lê perfil |
| `ensureUser` | `users.type === USER` | Não aceita ADMIN no lugar do USER |
| `ensureAdmin` | existente; só `ADMIN` | Não aceita `COMPANY_ADMIN` |
| `ensureCompanyAdmin` | `users.type === COMPANY_ADMIN` | Não aceita ADMIN no relatório RH |

`ensureAdmin` hoje lança `AppError("User is not admin")` com status default 400. Os middlewares novos usam 403, alinhado à SPEC. A mensagem continua no envelope `{ message }`.

### 4.4 Front — peças novas

| Peça | Responsabilidade | Não faz |
|------|------------------|---------|
| `UserChannelPage.vue` | Lista, formulário, detalhe, resolver, bloqueio sem empresa | Não chama `/admin` nem `/report` |
| `AdminCategoriesQueryCrud.vue` | Lista categorias | — |
| `AdminCategoriesRegisterCrud.vue` | Nome + status | Não apaga |
| `AdminReportsPage.vue` | Lista e detalhe com autor | Sem botão resolver |
| `CompanyReportPage.vue` | Tabela de totais; estado vazio se nenhuma categoria atinge 5 | Sem link para registro |
| `whistleblowing.route.js` | Rotas com `userTypes` por perfil | Não substitui a API |

### 4.5 Front — peças alteradas

| Peça | Mudança |
|------|---------|
| `menuConfig.js` USER | “Canal de Denúncia” perde `comingSoon` e aponta `canal-denuncia` |
| `menuConfig.js` COMPANY_ADMIN | “Gestão de Conflitos” e “Canal de Denúncias” apontam `rh/canal-denuncias` |
| `menuConfig.js` ADMIN | Itens “Categorias de Canal de Denúncias” e “Registro de Canal de Denúncias” em Operações |
| `DashBoardRhMetrics.vue` | Cards `newConflictManagement`, `newWhistleblowingChannel` e `laborRiskReduction` deixam coming soon e navegam ao relatório |
| `router/platform/index.js` | Spread das rotas novas |

---

## 5. Modelo de dados

### 5.1 Entidades e relacionamentos

```mermaid
erDiagram
  users ||--o{ whistleblowing_reports : registra
  companies ||--o{ whistleblowing_reports : recorte_rh
  whistleblowing_categories ||--o{ whistleblowing_reports : classifica
  users {
    uuid id PK
    uuid companyId FK "nullable"
    varchar type
  }
  companies {
    uuid id PK
  }
  whistleblowing_categories {
    uuid id PK
    varchar name
    varchar status
    timestamptz created_at
    timestamptz updated_at
  }
  whistleblowing_reports {
    uuid id PK
    uuid author_id FK
    uuid company_id FK
    uuid category_id FK
    text description
    varchar status
    timestamptz created_at
    timestamptz resolved_at "nullable"
  }
```

Cardinalidades: User 1:N reports; Company 1:N reports; Category 1:N reports. Um USER pode ter vários registros. Sem UNIQUE de “um registro por usuário”.

### 5.2 Constraints / enforcement das RNs

| RN | Enforcement |
|----|-------------|
| RN-01 | Use case lê `users.companyId`; NULL → 400. Front também bloqueia. |
| RN-02 | `category_id` FK; use case exige categoria `ACTIVE`; `description` trim 1..5000 |
| RN-03 | Lista/detalhe USER filtram `author_id = request.user.id` |
| RN-04 | Resolve: `UPDATE ... WHERE id AND author_id AND status = 'OPEN'`; grava `resolved_at` |
| RN-05 | Sem rota de reabrir; CHECK impede `RESOLVED` sem data |
| RN-06 | DTO do RH sem `description`, `author_id`, `authorName` |
| RN-07 | SQL `HAVING COUNT(*) >= 5` por categoria e empresa; conta OPEN + RESOLVED (A-02) |
| RN-08 | `WHERE company_id = users.companyId` do RH; query string de empresa é ignorada |
| RN-09 | Rotas de categoria Admin + `ensureAdmin` |
| RN-10 | `GET /whistleblowing/categories` só `status = 'ACTIVE'` |
| RN-11 | Rotas Admin de registros + `ensureAdmin` |
| RN-12 | Não existe rota Admin/RH de resolve |
| RN-15 | SPECIALIST: 403 em todas as rotas do canal |

CHECK de status e de `resolved_at`:

```sql
CHECK (status IN ('OPEN', 'RESOLVED'))
CHECK (
  (status = 'OPEN' AND resolved_at IS NULL)
  OR (status = 'RESOLVED' AND resolved_at IS NOT NULL)
)
```

FK: `ON DELETE RESTRICT` em autor, empresa e categoria. Categoria com registro não se apaga; só desativa.

Transação: create é um INSERT. Resolve é um UPDATE do próprio registro. Relatório é SELECT agregado, só leitura.

Índices: `(author_id, created_at)`, `(company_id, category_id)`, `(status)` em categorias.

Sem seed de categorias de negócio. Sem alteração de coluna em `users` ou `companies`.

### 5.3 Atributos críticos / DDL proposto

#### Nova: `whistleblowing_categories`

| Coluna | Tipo | Notas |
|--------|------|-------|
| `id` | `uuid` PK | app `uuid` v4, como o restante do backend |
| `name` | `varchar(120)` NOT NULL | trim; 1..120 |
| `status` | `varchar(20)` NOT NULL | CHECK (`ACTIVE`,`INACTIVE`); default `ACTIVE` |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

#### Nova: `whistleblowing_reports`

| Coluna | Tipo | Notas |
|--------|------|-------|
| `id` | `uuid` PK | |
| `author_id` | `uuid` NOT NULL FK → `users(id)` | do token, nunca do body |
| `company_id` | `uuid` NOT NULL FK → `companies(id)` | copiado de `users.companyId` no create (ADR-02) |
| `category_id` | `uuid` NOT NULL FK → `whistleblowing_categories(id)` | |
| `description` | `TEXT` NOT NULL | relato longo; limite de app 5000 |
| `status` | `varchar(20)` NOT NULL | CHECK (`OPEN`,`RESOLVED`); default `OPEN` |
| `created_at` | `timestamptz` | default `now()` |
| `resolved_at` | `timestamptz` NULL | obrigatório se `RESOLVED` |

`description` é TEXT porque é relato longo. Nome de categoria é `varchar(120)`. PK/FK são `uuid`, iguais a `users.id` e `companies.id`.

Consistência no Postgres da API.

---

## 6. Fluxos de negócio no sistema

### F1 — USER cria registro (US-01, CA-01, CA-03, VAL-01)

1. USER autenticado abre `/canal-denuncia`. A página lê `localStorage.companyId`; se vazio/`null`, mostra o bloqueio e não chama create.
2. `GET /whistleblowing/categories` carrega categorias ativas. Lista vazia: a tela informa que não há categoria disponível e desabilita o envio.
3. USER escolhe categoria, escreve a descrição e envia `POST /whistleblowing/reports` com `{ categoryId, description }`.
4. `ensuredAuthenticated` + `ensureUser`.
5. `CreateReportUseCase` lê o usuário. Sem `companyId` → `AppError` 400 `CHANNEL_REQUIRES_COMPANY`.
6. Categoria inexistente ou `INACTIVE` → 400 `CATEGORY_NOT_AVAILABLE`.
7. Descrição vazia após trim ou acima de 5000 → 400 `DESCRIPTION_REQUIRED` / `DESCRIPTION_TOO_LONG`.
8. INSERT `whistleblowing_reports` com `author_id` do token, `company_id` do usuário, `status = OPEN`, `resolved_at = NULL`.
9. Resposta 201: `{ id, categoryId, categoryName, description, status, createdAt, resolvedAt }`. Sem dados de outro usuário.
10. A lista USER recarrega e mostra o item como Aberto, com data de criação.

### F2 — USER lista e abre os seus (US-02, CA-04, VAL-03)

1. Página USER chama `GET /whistleblowing/reports/mine?page=1&limit=20`.
2. Use case filtra `author_id = request.user.id`. USER sem empresa: 400, lista vazia na API.
3. Abrir item: `GET /whistleblowing/reports/mine/:id`.
4. Se o id for de outro autor ou não existir: 404 `{ message: "Report not found" }`, sem corpo do registro.
5. Resposta do próprio: categoria, descrição, status, `createdAt`, `resolvedAt`.

### F3 — USER resolve (US-02, CA-05, CA-06, VAL-04)

1. No detalhe de um registro `OPEN` próprio, o autor confirma “Marcar resolvido”.
2. `PUT /whistleblowing/reports/mine/:id/resolve`.
3. Use case: registro inexistente ou de outro autor → 404. Já `RESOLVED` → 400 `REPORT_ALREADY_RESOLVED`.
4. UPDATE `status = RESOLVED`, `resolved_at = now()`.
5. Resposta 200 com `status` e `resolvedAt`. A tela mostra a data e esconde a ação de resolver.
6. Registro já resolvido: a tela só mostra a data; não há ação de reabrir.

### F4 — USER sem empresa (US-01, CA-02, VAL-02)

1. USER autenticado sem `companyId` abre o canal.
2. Front mostra: o canal é só para quem está vinculado a uma empresa.
3. Se a API for chamada mesmo assim, create e list mine devolvem 400 `CHANNEL_REQUIRES_COMPANY`.
4. Nada é gravado.

### F5 — ADMIN categorias (US-03, CA-07, CA-08, VAL-09)

1. ADMIN abre `/whistleblowing-categories`.
2. `GET /whistleblowing/admin/categories` lista ativas e inativas, paginado.
3. Criar: `POST /whistleblowing/admin/categories` `{ name }` → 201, status `ACTIVE`.
4. Editar nome: `PUT /whistleblowing/admin/categories/:id` `{ name }`.
5. Ativar/desativar: `PATCH /whistleblowing/admin/categories/:id/status` `{ status }`.
6. USER no formulário: `GET /whistleblowing/categories` só `ACTIVE`. Categoria inativa some do select; registros antigos permanecem.
7. Não ADMIN nessas rotas: 403.

### F6 — ADMIN lê registros (US-03, CA-09, VAL-10)

1. ADMIN abre `/whistleblowing-reports`.
2. `GET /whistleblowing/admin/reports?page&limit` devolve lista com autor, empresa, categoria, status e datas. A lista pode omitir a descrição completa; o detalhe traz o texto.
3. `GET /whistleblowing/admin/reports/:id` devolve autor (`id`, `name`), empresa (`id`, `name`), categoria, descrição, status, `createdAt`, `resolvedAt`.
4. A tela não mostra ação de resolver. Não existe rota Admin de resolve. Se alguém chamar `PUT .../resolve` como ADMIN, `ensureUser` recusa com 403.

### F7 — Relatório RH (US-04, CA-10 a CA-13, VAL-05 a VAL-08)

1. COMPANY_ADMIN abre `/rh/canal-denuncias` pelo menu ou pelos cards.
2. `GET /whistleblowing/report` com `ensureCompanyAdmin`.
3. Use case lê `users.companyId` do RH. Sem empresa: 400.
4. Query: agrupa `whistleblowing_reports` daquela `company_id` por `category_id`, conta total / resolved / open, descarta grupos com `count < 5`.
5. Resposta: `{ items: [ { categoryId, categoryName, total, resolved, open } ] }`. Sem `description`, sem autor, sem lista de ids de registro.
6. Nenhuma categoria atinge 5: `{ items: [] }`; a tela informa que não há linha disponível.
7. COMPANY_ADMIN em `GET /whistleblowing/admin/reports/:id` ou `GET /whistleblowing/reports/mine/:id`: 403, sem corpo do registro.
8. Relatório da empresa A não inclui `company_id` da empresa B.

### F8 — Menus e cards (US-05, CA-14, CA-15)

1. USER: item “Canal de Denúncia” deixa `comingSoon` e abre `/canal-denuncia`.
2. RH: “Gestão de Conflitos” e “Canal de Denúncias” deixam `comingSoon` e abrem `/rh/canal-denuncias`.
3. Cards `newConflictManagement`, `newWhistleblowingChannel` e `laborRiskReduction` deixam coming soon e navegam ao mesmo relatório (ADR-05). PRE-13 não ganha card próprio.
4. SPECIALIST: sem item de menu; rotas da API 403; página nova redireciona se o perfil não bater.
5. Antes dos passos 2 e 3, a implementação traz de `github/main` o menu COMPANY_ADMIN novo e `DashBoardRhMetrics.vue`.

### F9 — Recusas de perfil (RF-08, RF-11)

1. Sem token: 401 em qualquer rota nova.
2. USER em rota Admin ou relatório RH: 403.
3. COMPANY_ADMIN em rota USER de create/list/resolve ou em rota Admin: 403.
4. ADMIN em `PUT .../resolve`: 403.
5. SPECIALIST em qualquer rota do canal: 403.

---

## 7. API / contratos

Prefixo: `/whistleblowing`. Header: `Authorization: Bearer <token da plataforma>`. Token nunca na URL. Erro: `{ message }` no padrão `AppError` atual. Sem versionamento `/v1`.

Paginação: `page` (default 1) e `limit` (default 20, máximo 50). Resposta de lista: `{ items, page, limit, total }`.

### 7.1 Catálogo de rotas

| Recurso | Método | Rota | Uso | Perfil |
|---------|--------|------|-----|--------|
| Categorias ativas | GET | `/whistleblowing/categories` | Consulta do formulário USER | USER |
| Meus registros | GET | `/whistleblowing/reports/mine` | Consulta USER | USER |
| Meu registro | GET | `/whistleblowing/reports/mine/:id` | Consulta USER | USER |
| Criar registro | POST | `/whistleblowing/reports` | Cadastro USER | USER |
| Resolver | PUT | `/whistleblowing/reports/mine/:id/resolve` | Ação USER | USER |
| Relatório | GET | `/whistleblowing/report` | Consulta RH | COMPANY_ADMIN |
| Categorias Admin | GET | `/whistleblowing/admin/categories` | Consulta | ADMIN |
| Categoria Admin | GET | `/whistleblowing/admin/categories/:id` | Consulta | ADMIN |
| Criar categoria | POST | `/whistleblowing/admin/categories` | Cadastro | ADMIN |
| Editar categoria | PUT | `/whistleblowing/admin/categories/:id` | Cadastro | ADMIN |
| Status categoria | PATCH | `/whistleblowing/admin/categories/:id/status` | Ação | ADMIN |
| Registros Admin | GET | `/whistleblowing/admin/reports` | Consulta | ADMIN |
| Registro Admin | GET | `/whistleblowing/admin/reports/:id` | Consulta | ADMIN |

Não há DELETE de registro nem de categoria neste MVP. Não há rota de reabrir.

### 7.2 Payloads

#### `POST /whistleblowing/reports`

```json
{
  "categoryId": "uuid",
  "description": "Relato do problema"
}
```

`authorId` e `companyId` no body são ignorados.

#### `GET /whistleblowing/reports/mine` — item

```json
{
  "id": "uuid",
  "categoryId": "uuid",
  "categoryName": "Assédio",
  "description": "Relato do problema",
  "status": "OPEN",
  "createdAt": "2026-12-22T18:00:00.000Z",
  "resolvedAt": null
}
```

#### `PUT /whistleblowing/reports/mine/:id/resolve`

Body vazio `{}`. Sucesso: o mesmo objeto do detalhe, com `status: "RESOLVED"` e `resolvedAt` preenchido.

#### `GET /whistleblowing/report`

```json
{
  "items": [
    {
      "categoryId": "uuid",
      "categoryName": "Assédio",
      "total": 5,
      "resolved": 2,
      "open": 3
    }
  ]
}
```

#### `POST /whistleblowing/admin/categories`

```json
{ "name": "Assédio" }
```

#### `PATCH /whistleblowing/admin/categories/:id/status`

```json
{ "status": "INACTIVE" }
```

#### `GET /whistleblowing/admin/reports/:id`

```json
{
  "id": "uuid",
  "author": { "id": "uuid", "name": "Nome" },
  "company": { "id": "uuid", "name": "Empresa" },
  "category": { "id": "uuid", "name": "Assédio" },
  "description": "Relato do problema",
  "status": "OPEN",
  "createdAt": "2026-12-22T18:00:00.000Z",
  "resolvedAt": null
}
```

### 7.3 Auth, erros, versionamento

| Situação | HTTP | message |
|----------|------|---------|
| Sem token | 401 | `Token Missing` |
| Token inválido | 401 | `Invalid token` |
| Perfil errado (`ensureUser` / `ensureCompanyAdmin`) | 403 | `User is not allowed` |
| Perfil errado (`ensureAdmin`) | 400 | `User is not admin` (padrão atual) |
| USER sem empresa | 400 | `CHANNEL_REQUIRES_COMPANY` |
| Descrição vazia | 400 | `DESCRIPTION_REQUIRED` |
| Descrição > 5000 | 400 | `DESCRIPTION_TOO_LONG` |
| Categoria inativa/inexistente no create | 400 | `CATEGORY_NOT_AVAILABLE` |
| Nome de categoria vazio | 400 | `CATEGORY_NAME_REQUIRED` |
| Status de categoria inválido | 400 | `INVALID_CATEGORY_STATUS` |
| Resolver já resolvido | 400 | `REPORT_ALREADY_RESOLVED` |
| USER pede id alheio ou inexistente | 404 | `Report not found` |
| Categoria Admin inexistente | 404 | `Category not found` |

Hub/SC: N/A, decisão A-03 da SPEC, registrada aqui e no RNF-05.

Filtro: cada rota nova declara `ensuredAuthenticated` e o middleware de perfil, no mesmo estilo de `fortuneCookiePhrases.routes.ts`. Não há rota aberta neste prefixo.

SI no desenho:

| Item | Desenho |
|------|---------|
| SI-2.1 | Todas as 13 rotas exigem token |
| SI-2.2 | Nenhuma rota aberta |
| SI-2.3 | JWT atual da plataforma (HS256, validade 8h). Esta feat não altera o login. Conferência de `iss`/`aud` fica PENDENTE no relatório SI, como dívida da plataforma. |
| SI-2.4 | Middleware de perfil em cada rota |
| SI-2.5 | USER: filtro por `author_id`. RH: sem rota de objeto. Admin: perfil ADMIN. |
| SI-4.1 | CORS global `*` permanece; PENDENTE |
| SI-4.2 | DTO por perfil; RH sem dado pessoal |
| SI-4.3 | `AppError` `{ message }`; 500 genérico do handler atual |
| SI-4.4 | Listas com `limit` máximo 50. Relatório RH é agregado e curto. Timeout de consulta: o da conexão atual; sem timeout novo nesta feat. |
| SI-4.5 | Validação de uuid, trim, limites; TypeORM parametrizado |
| SI-4.6 | Sem URL informada pelo usuário |
| SI-3 | Nenhum segredo novo |

OpenAPI: atualizar `swagger.json` na implementação.

Dado pessoal (`description`, autor) fora de URL e fora de log.

---

## 8. Infra

Caminho já usado no Prepara.me neste host:

```bash
# banco
cd /home/guilherme/dev/prepara.me/prepara-me-backend
docker compose -f docker-compose-db.yml up -d

# API
npm run dev

# front
cd /home/guilherme/dev/prepara.me/preparame-platform
npx quasar dev
```

- Postgres: `localhost:5435`
- API: `3334`
- Front: `8080`
- Sem serviço novo, sem fila, sem bucket
- Migration TypeORM nova no backend
- Sem seed de categoria
- Front chama só `baseApiUrl`

---

## 9. Estrutura de pastas / branch

Branch: `feat/canal-denuncias` nos dois repos.

### Backend

```text
src/modules/whistleblowing/
  enums/WhistleblowingCategoryStatusEnum.ts
  enums/WhistleblowingReportStatusEnum.ts
  dtos/
  repositories/IWhistleblowingCategoriesRepository.ts
  repositories/IWhistleblowingReportsRepository.ts
  infra/typeorm/entities/
  infra/typeorm/repositories/
  useCases/<caso>/
src/shared/infra/http/routes/whistleblowing.routes.ts
src/shared/infra/http/middlewares/ensureUser.ts
src/shared/infra/http/middlewares/ensureCompanyAdmin.ts
src/shared/infra/typeorm/migrations/<ts>-CreateWhistleblowing.ts
src/shared/container/repositories/whistleblowing.ts
```

### Front

```text
src/components/platform/whistleblowing/
  UserChannelPage.vue
  AdminReportsPage.vue
  CompanyReportPage.vue
src/components/platform/whistleblowingCategories/
  AdminCategoriesQueryCrud.vue
  AdminCategoriesRegisterCrud.vue
src/router/platform/whistleblowing.route.js
```

---

## 10. Riscos e decisões abertas

| Risco | Mitigação |
|-------|-----------|
| Branch sem Painel RH e sem menu COMPANY_ADMIN novo | Passo 1 da implementação: trazer esses arquivos de `github/main` |
| Guard de rota do front não bloqueia perfil | API recusa; página nova confere perfil no `mounted` |
| `users.companyId` nulo em USER B2C | F1/F4 |
| Categoria com 5 registros numa empresa pequena ainda revela pouco | Mínimo 5 é regra fechada; não baixar sem nova decisão |
| CORS `*` e JWT HS256 são dívida da plataforma | Fora desta feat; SI-4.1 e SI-2.3 PENDENTE |
| `ensureAdmin` devolve 400 | Manter o middleware existente; middlewares novos usam 403 |
| Empresa pequena com várias categorias abaixo de 5 | Relatório vazio é o comportamento correto |

Nenhuma pergunta de negócio aberta.

---

## 11. Plano de implementação

Ordem sugerida (skills: `backend` → `frontend`; depois review, VAL e testes):

1. Trazer de `github/main` o menu COMPANY_ADMIN novo e `DashBoardRhMetrics.vue`, se ainda faltarem na branch. Skill `frontend`.
2. Backend: migration, entities, repositories, DI, middlewares, use cases, rotas, swagger. Skill `backend`.
3. Testes de use case das RN de create, isolamento, resolve, mínimo 5 e DTO do RH.
4. Front USER + menu USER. Skill `frontend`.
5. Front Admin categorias e registros + menu ADMIN.
6. Front RH relatório + menu/cards RH.
7. Review de código.
8. VAL-01 a VAL-10 (`teste-regra-negocio`) e testes de API (`teste-automatizado`): 401 sem token, 403 perfil, 404 id alheio, relatório sem campos pessoais.
9. Atualizar `SEGURANCA-SI.md` com evidência de código.

Encaixe VAL: F1→VAL-01; F4→VAL-02; F2→VAL-03; F3→VAL-04; F7→VAL-05/06/07/08; F5→VAL-09; F6→VAL-10.

---

## 12. Validação de arquitetura

### 12.1 Modelo de dados

- [x] Tabelas com campos (`whistleblowing_categories`, `whistleblowing_reports`)
- [x] Cardinalidades e FKs para `users`, `companies`, categorias
- [x] CHECK de status e de `resolved_at`; RESTRICT nas FKs
- [x] Create = INSERT; resolve = UPDATE único; relatório = SELECT agregado

### 12.2 Cadastros (write)

- [x] Categoria Admin: create, update nome, patch status
- [x] Report USER: create e resolve
- [x] Sem DELETE neste MVP

### 12.3 Consultas (read)

- [x] Lista/detalhe USER
- [x] Lista/detalhe Admin
- [x] Relatório RH
- [x] Categorias ativas para o formulário
- [x] Categorias Admin (ativas e inativas)

### 12.4 Rotas / contratos

- [x] Catálogo completo da seção 7.1 (13 rotas)
- [x] Códigos de erro da seção 7.3 alinhados à SPEC
- [x] Auth em todas as rotas novas; nenhuma exceção aberta
- [x] Hub/SC N/A registrado (A-03)
- [x] SI-2 a SI-4 e SI-6 no desenho; CORS global, JWT da plataforma e pré-validação seguem PENDENTE em `SEGURANCA-SI.md`

### 12.5 Fluxos SPEC

- [x] F1–F9 cobrem US-01 a US-05, RF-01 a RF-11 e VAL-01 a VAL-10

### 12.6 Infra

- [x] Comandos de subida documentados
- [x] Sem serviço novo; migration + Postgres atual; sem seed de negócio

### 12.7 Escopo

- [x] Só SPEC-004
- [x] Fora de escopo da SPEC respeitado (RH sem texto, Admin sem resolver, B2C bloqueado, SPECIALIST fora, PRE-13 sem card próprio, sem hub/logger novo)

### 12.8 Fechamentos SPEC

- [x] A-01 resolução irreversível → sem rota de reabrir
- [x] A-02 mínimo 5 conta OPEN + RESOLVED
- [x] A-03 token próprio, sem hub/SC
- [x] A-04 juntar menu USER desta linha com Painel RH de `github/main`

---

## 13. Lista nominativa de arquivos

### 13.1 Backend — CRIAR

| Arquivo |
|---------|
| `src/shared/infra/typeorm/migrations/<ts>-CreateWhistleblowing.ts` |
| `src/modules/whistleblowing/enums/*.ts` |
| `src/modules/whistleblowing/dtos/*.ts` |
| `src/modules/whistleblowing/repositories/IWhistleblowing*.ts` |
| `src/modules/whistleblowing/infra/typeorm/entities/*.ts` |
| `src/modules/whistleblowing/infra/typeorm/repositories/*.ts` |
| `src/modules/whistleblowing/useCases/**` |
| `src/shared/infra/http/routes/whistleblowing.routes.ts` |
| `src/shared/infra/http/middlewares/ensureUser.ts` |
| `src/shared/infra/http/middlewares/ensureCompanyAdmin.ts` |
| `src/shared/container/repositories/whistleblowing.ts` |

### 13.2 Backend — ALTERAR

| Arquivo | Motivo |
|---------|--------|
| `src/shared/infra/http/routes/index.ts` | Registrar `/whistleblowing` |
| `src/shared/container/index.ts` | Importar bindings |
| `src/swagger.json` | Contrato das rotas novas |

### 13.3 Backend — NÃO TOCAR

| Área |
|------|
| Login / refresh token |
| `NPSSurveyAnswersUseCase` |
| `laborRiskAlert` e “Dúvidas sobre a Rescisão” |
| CORS global de `app.ts` |
| Dockerfile/compose |

### 13.4 Front — CRIAR

| Arquivo |
|---------|
| `src/components/platform/whistleblowing/UserChannelPage.vue` |
| `src/components/platform/whistleblowing/AdminReportsPage.vue` |
| `src/components/platform/whistleblowing/CompanyReportPage.vue` |
| `src/components/platform/whistleblowingCategories/AdminCategoriesQueryCrud.vue` |
| `src/components/platform/whistleblowingCategories/AdminCategoriesRegisterCrud.vue` |
| `src/router/platform/whistleblowing.route.js` |

### 13.5 Front — ALTERAR

| Arquivo | Motivo |
|---------|--------|
| `src/components/platform/navMenu/menuConfig.js` | USER, ADMIN, COMPANY_ADMIN |
| `src/router/platform/index.js` | Spread das rotas |
| `src/components/platform/home/templates/DashBoardRhMetrics.vue` | Três cards de conflito/denúncia/PDR |
| Menu COMPANY_ADMIN e Painel RH | Trazer de `github/main` se faltarem |

### 13.6 Front — NÃO TOCAR

| Área |
|------|
| Guard global de `src/router/index.js` |
| `LaborRiskContactPage.vue` / dúvidas da rescisão |
| Cards RH que não são conflito/denúncia/redução PDR |
| Site público / Vue 3 |

---

## ADR

### ADR-01 — Módulo no padrão atual do backend

Seguir `modules/whistleblowing` + use cases + TypeORM. Não introduzir `core/domain` Clamed neste repo legado. Controllers finos; SQL no repositório.

### ADR-02 — Empresa gravada no registro

`company_id` é copiado de `users.companyId` no create. O relatório não depende de o usuário ainda estar na empresa depois.

### ADR-03 — 404 para id alheio do USER

Não revelar se o id existe. RH ou outro perfil em rota de detalhe: 403, sem corpo.

### ADR-04 — Sem DELETE

Desativar categoria; registro permanece para auditoria da data de resolução.

### ADR-05 — Cards RH no mesmo relatório

PRE-9, PRE-10, PRE-11 (deep-link), PRE-12 não ganham telas próprias nesta entrega. Os cards `newConflictManagement`, `newWhistleblowingChannel` e `laborRiskReduction` abrem o relatório agregado. PRE-13 permanece fora, como card próprio. **Atualização (28/12/2026):** o card próprio entrou depois ("Conflitos resolvidos / total"), só no app, somando `total` e `resolved` de `GET /whistleblowing/report`.

### ADR-06 — Prefixo `/whistleblowing`

O prefixo `/reports` já serve relatórios da plataforma. O canal usa `/whistleblowing` para não misturar contratos.

### ADR-07 — Guard global fica para outra fatia

A autorização desta feat é a API. As páginas novas conferem o perfil no `mounted`. Corrigir `src/router/index.js` mudaria o comportamento de rotas antigas e fica fora.

---

## 14. Histórico de revisão

| Versão | Data | Autor | Mudança |
|--------|------|-------|---------|
| 0.1 | 2026-12-22 | Desenvolvimento Prepara.me | Desenho inicial a partir da SPEC-004 aprovada |
| 0.1 | 2026-12-22 | Desenvolvimento Prepara.me | Status aprovado pelo usuário; próxima fase = código |
