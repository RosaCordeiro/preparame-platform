# ARCH-001 — Ajuste da visão de usuários (UX/UI)

| Campo | Valor |
|-------|-------|
| Código / versão | ARCH-001 / v1.1 |
| Branch | `feat/visao-usuarios-ex-colaborador` |
| SPEC de origem | [SPEC-001-visao-usuarios](../especificacoes/SPEC-001-visao-usuarios.md) |
| Descoberta | [RESUMO-DESCOBERTA](../entregas/visao-usuarios/RESUMO-DESCOBERTA.md) |
| Mock | [mock-home-user-e-perfil.html](../entregas/visao-usuarios/mocks/mock-home-user-e-perfil.html) |
| Stack | Vue 2.6 + Quasar 1 (frontend only; Options API) |
| Status | rascunho para aprovação da Fase 3 |
| Data | 2026-11-22 |

---

## 1. Contexto e objetivos

### Problema

A home do ex-colaborador (`HomeUser`) mistura boas-vindas, banners de ação empilhados, agenda e cards de apoio com hierarquias inconsistentes. A rota `/profile` existe (ADMIN | USER | SPECIALIST) mas o componente está vazio. A gestão admin `/users` é densa. O painel do RH (`DashBoardAnswers` + cards `home/company/*`) já define um padrão visual aceito (Montserrat, cards, sombra suave, cores de marca) que a visão de usuários não acompanha.

### Metas desta entrega

1. Reorganizar a home USER em seções nomeadas (boas-vindas, Disponível agora, Agenda, Apoio), mantendo as mesmas ações/condições.
2. Completar `/profile` com formulário de nome, e-mail e documento (`documentId`).
3. Expor “Meu perfil” na toolbar (desktop e mobile) para perfis com a rota.
4. Melhorar clareza visual de `/users` e `/users/:id` sem mudar filtros/colunas/campos de negócio.
5. Alinhar tipografia/cards ao padrão RH **sem** redesenhar o dashboard RH.

### NFR relevantes

| ID | Requisito | Implicação de design |
|----|-----------|----------------------|
| RNF-01 | Hierarquia legível | Títulos de seção explícitos na home USER |
| RNF-02 | Consistência visual RH | Tokens reutilizados (Montserrat, radius, sombra, cores) |
| RNF-03 | Stack do repo | Sem Vue 3 / TS; `yarn lint` nos arquivos tocados |
| RNF-04 | Sem mudança de contrato | Mesmos endpoints `baseApiUrl`; sem URL hardcoded nova |

### Restrições hard (SPEC)

- **RN-01:** sem ação/serviço/filtro/campo de negócio novo.
- **RN-02:** mesmas condições de exibição (`surveyAnswered`, `isRetirementPlan`, exclusões de userId, etc.).
- **RN-03:** perfil só `name` / `email` / `documentId`.
- **RN-04:** `/profile` só ADMIN | USER | SPECIALIST (não expandir para COMPANY_ADMIN).
- **RN-05:** manter `v-if="false"` e blocos comentados desligados (Kit Pro, mentoria individual).

---

## 2. Recomendação e alternativas

### Abordagem A — Recomendada: refino in-place + perfil standalone

**Ideia:** reorganizar e reestilizar os componentes já existentes (`HomeUser`, `UserCard`, welcome cards, cards de apoio) sem extrair uma família grande de novos componentes. Implementar `UserProfile` como formulário Options API próprio (não `CrudRegister`). Toolbar ganha item “Meu perfil” condicionado a `userType`. Admin `/users*` recebe apenas CSS/rótulos/agrupamento visual. Tokens visuais ficam em um partial SCSS pequeno sob `src/css/` (ou scoped compartilhado mínimo) inspirado no RH.

| Prós | Contras |
|------|---------|
| Menor superfície de regressão | `HomeUser` / `UserCard` continuam densos |
| Alinha ao mock e à SPEC com poucas peças novas | Tokens “compartilhados” limitados à entrega (não um design system completo) |
| Perfil simples, sem acoplar ao CRUD admin | Toolbar precisa de mecanismo leve para refletir nome após save |
| Respeita RN-05 com clareza (não mexer em blocos mortos) | — |

### Abordagem B — Alternativa descartada: shell de seções + ActionCard compartilhado

**Ideia:** criar componentes novos (`HomeUserSection`, `AvailableNowList`, `ActionListItem`, `SupportGrid`) e migrar CTAs/cards para eles; perfil poderia reutilizar um “mini CrudRegister” ou wrapper genérico de formulário.

| Prós | Contras |
|------|---------|
| Home mais legível no código | Mais arquivos e risco de quebrar `v-if`/props ao migrar |
| ActionCard reutilizável | Over-engineering para entrega só de UX |
| — | Tentação de “limpar” blocos mortos (conflito com RN-05) |
| — | Reusar `CrudRegister` no perfil arrasta campos admin se mal configurado |

### Por que A

A SPEC é **apresentação + completar perfil**, não refator estrutural. A abordagem A entrega o mock com o menor delta e deixa explícito o inventário do que não tocar. A B só faria sentido se a home fosse reescrita do zero — fora do escopo.

---

## 3. Visão de sistema

```text
┌─────────────────────────────────────────────────────────────────┐
│ Browser (Vue 2 + Quasar 1)                                      │
│                                                                 │
│  Platform.vue                                                   │
│    ├─ Toolbar / ToolbarMobile  ──► item "Meu perfil" (/profile) │
│    └─ content (router)                                          │
│         ├─ HomeUser (+ UserCard, Schedule, externalUser/*)      │
│         ├─ UserProfile (form name/email/documentId)             │
│         └─ UsersQueryCrud / UsersRegisterCrud (só apresentação) │
│                                                                 │
│  localStorage: token, userId, userName, userType, …             │
└───────────────────────────────┬─────────────────────────────────┘
                                │ axios + Bearer
                                ▼
                    ┌───────────────────────┐
                    │ API Prepara.me        │
                    │ (fora deste repo)     │
                    │ GET /users/:id        │
                    │ POST /users (padrão   │
                    │   já usado no admin)  │
                    │ GET users/products    │
                    │ GET companies/…       │
                    │ (já usados na home)   │
                    └───────────────────────┘
```

### Fronteiras

| Caixa | FAZ | NÃO FAZ |
|-------|-----|---------|
| Frontend desta entrega | Layout, hierarquia, perfil UI, link toolbar, polish admin users | Novos endpoints, mudar permissões de rota, redesenhar RH |
| API externa | Persistência de usuário (contrato existente) | Alterada nesta entrega |
| Dashboard RH | Referência visual (somente leitura de estilos) | Não é alvo de mudança |

---

## 4. Componentes e responsabilidades

### 4.1 Alvos principais

| Componente | Responsabilidade nesta entrega | NÃO faz |
|------------|--------------------------------|---------|
| `HomeUser.vue` | Orquestra seções (boas-vindas → Disponível agora / Agenda / Apoio); mantém data-fetch e condições atuais | Inventar serviço; reativar Kit Pro / mentoria individual |
| `UserCard.vue` | CTAs existentes viram lista/ações da seção “Disponível agora”; mesmos `v-if` e navegação | Remover exclusões de userId; mudar destinos |
| `ExternalUserWelcomeCard.vue` / `…Mobile.vue` | Boas-vindas alinhadas ao mock (tipografia/card) | Mudar lógica de produtos |
| Cards `externalUser/*` ativos | Conteúdo da seção Apoio (simulador, FAQ, currículo, capa LinkedIn, survey) | Reativar comentados/`v-if false` |
| `Schedule.vue` / `ExternalUserMentoringSchedule.vue` | Permanecem na seção Agenda; mesmo comportamento | Mudar regras de agenda |
| `UserProfile.vue` | GET usuário logado; form 3 campos; save; feedback; sync nome sessão | Expor type/status/empresa/token/datas |
| `Toolbar.vue` / `ToolbarMobile.vue` | Item “Meu perfil” se `userType ∈ {ADMIN,USER,SPECIALIST}`; refletir nome após update | Abrir perfil para COMPANY_ADMIN |
| `UsersQueryCrud.vue` / `UsersRegisterCrud.vue` | Clareza visual (rótulos, agrupamento/CSS); **mesmo** conjunto filters/columns/registerColumns | Alterar create/remove/regras; mudar API |

### 4.2 Peças de suporte (mínimas)

| Peça | Papel |
|------|-------|
| Partial SCSS de tokens (ex. `src/css/platform/_visao-usuarios-tokens.scss`) | Variáveis: Montserrat, radius ~10–12px, sombra `0 4px 4px rgba(0,0,0,.15)`, cores `#15aa7c`, `#5c31ac`, `#1a27b7`, `#ff4690`, texto `#5b5b5b` — espelhando mock + RH |
| Evento leve `$root` `profile-updated` | Após save do perfil, Toolbar atualiza `userName` sem expandir Vuex auth |

### 4.3 Explicitamente fora

- `DashBoardAnswers.vue`, `HomeCompany.vue`, `home/company/*` — referência only.
- `ExternalUserKitRealocationProCard` (comentado) e `ExternalUserIndividualMentorshipCard` (`v-if="false"`) — permanecem desligados.
- `CompanyEmployees*`, `HomeSpecialist` (além de coerência zero necessária), `users.route.js` `userTypes` de `/profile`.
- `general/crud/*` genérico — não alterar contrato do framework CRUD; polish só nos wrappers `usersCrud`.

---

## 5. Modelo de dados

> **Sem banco neste repo.** Persistência fica na API externa. Abaixo: modelo **cliente** usado pelas telas.

### 5.1 Entidades e relacionamentos (visão cliente)

```text
Usuário (API)
  id, name, email, documentId, type, status, companyId, …
        │
        │ 1:N (já existente)
        ▼
UserProduct (GET users/products) → product + availableQuantity
        │
        ▼
Home USER decide CTAs (agendar / simulador / etc.)

Sessão (localStorage)
  token, userId, userName, userEmail, userType, surveyAnswered, …
```

Cardinalidades relevantes: 1 usuário logado → 1 registro GET `/users/:id`; N produtos do usuário para CTAs. Sem N:N novo.

### 5.2 Constraints / enforcement das RNs (frontend)

| RN | Enforcement no design |
|----|------------------------|
| RN-01 | Inventário fechado de CTAs/campos; PR não adiciona filtro/coluna/serviço |
| RN-02 | Preservar todos os `v-if` atuais em `UserCard` / `HomeUser` (survey, aposentadoria, userId exclusions, productsSchedulables, simulator, laborRisk) |
| RN-03 | `UserProfile` declara **apenas** 3 inputs editáveis; payload de save sobrescreve só esses campos no objeto carregado |
| RN-04 | Toolbar só mostra link se `userType` permitido; rota já guarda `userTypes` |
| RN-05 | Não remover `v-if="false"` nem descomentar Kit Pro |

### 5.3 Atributos críticos

#### Perfil (`UserProfile`)

| Campo UI | Campo API | Obrigatório UI | Editável |
|----------|-----------|----------------|----------|
| Nome | `name` | Sim | Sim |
| E-mail | `email` | Sim | Sim |
| Documento | `documentId` | Sim | Sim |
| — | `id`, `type`, `status`, `companyId`, … | — | **Não** (carregados e reenviados intactos no save completo) |

#### Sessão após save (RF-05)

| Chave localStorage | Quando atualizar |
|--------------------|------------------|
| `userName` | Se `name` mudou e save OK |
| `userEmail` | Se `email` mudou e save OK (consistência; toolbar hoje mostra nome) |

#### Admin users (sem mudança de modelo)

Filtros/colunas/registerColumns existentes em `UsersQueryCrud` / `UsersRegisterCrud` permanecem o mesmo conjunto (CA-05 / VAL-05).

#### Escolha de consistência

- Consistência de negócio: **API**.
- Frontend não inventa unicidade de e-mail; respeita erro da API via `showError`.
- Assumption A-01 / Q-01: save com **registro completo** (GET → merge 3 campos → POST `/users` via `saveCrud`), espelhando `UsersRegisterCrud.save`.

---

## 6. Fluxos de negócio no sistema

### F1 — Home USER com seções claras (US-01 / CA-01 / VAL-01)

1. **UI:** USER autenticado navega para `/platform` → `HomeDynamicTemplate` carrega `HomeUser`.
2. **API (já existente):** `filterCrud` → `users/products`; `GET /users/:id`; opcional `GET companies/employees?userId=` para plano.
3. **Regras:** calcular `surveyAnswered`, `isRetirementPlan`, `products`, flags de expiração como hoje.
4. **UI:** renderizar:
   - Boas-vindas (`ExternalUserWelcome*`)
   - Seção **Disponível agora** (`UserCard` reestilizado — mesmos CTAs)
   - Seção **Agenda** (`Schedule` / calendário mentorias)
   - Seção **Apoio** (survey se aplicável + cards simulador/FAQ/currículo/capa)
5. **Erros:** falha GET → `showError` (padrão atual).
6. **Pós:** nenhuma persistência nova; navegação dos CTAs inalterada.

### F2 — Home USER oculta pesquisa (CA-02 / VAL-02)

1. Pré: `surveyAnswered === true` **ou** `isRetirementPlan === true`.
2. UI: não renderizar `ExternalSurvey` nem banner/CTA de pesquisa (mesmas condições atuais em `HomeUser` e `UserCard`).
3. Demais seções/ações continuam conforme seus próprios `v-if`.

### F3 — Abrir Meu perfil (US-02 / CA-03 / RF-06)

1. **UI:** usuário ADMIN|USER|SPECIALIST abre dropdown Perfil na Toolbar → clica **Meu perfil**.
2. **Router:** `push('/profile')`; guard de `userTypes` já vigente.
3. **COMPANY_ADMIN:** item não aparece; se URL digitada, guard existente redireciona/bloqueia.
4. **UserProfile mounted:** `GET ${baseApiUrl}/users/${localStorage.userId}` com Bearer.
5. **UI:** preenche `name`, `email`, `documentId`; guarda objeto completo em memória (`originalUser`).
6. **Erro GET:** formulário não editável / estado erro + `showError`.

### F4 — Salvar perfil (CA-04 / VAL-03 / VAL-04)

1. **UI:** validação local — três campos não vazios; se inválido, não envia.
2. **Comando:** montar payload = `{ ...originalUser, name, email, documentId }` (normalizar selects/objetos aninhados se a API devolver `{label,value}` — espelhar formato que `UsersRegisterCrud` já envia via `saveCrud`).
3. **API:** `saveCrud('/users', payload)` — **mesmo util e método default (POST)** do admin.
4. **Sucesso:** `showSuccess` / `showSucess` (consistência local do arquivo); atualizar `localStorage.userName` (e e-mail se mudou); `$root.$emit('profile-updated', { name })`.
5. **Toolbar:** listener atualiza `userName` reativo (CA-04).
6. **Erro API:** mantém valores na tela; `showError`.
7. **VAL-04:** UI não contém controles de type/status/empresa.

### F5 — Admin listagem usuários (US-03 / CA-05 / VAL-05)

1. ADMIN abre `/users`.
2. `CrudQuery` com mesmos `filters` e `columns`.
3. Apenas apresentação (espaçamento, títulos, CSS wrapper `.user-crud`).
4. Create continua bloqueado (`blockCreateNew: true`); remove inalterado.

### F6 — Blocos desligados permanecem ausentes (VAL-06)

1. Em qualquer carga da home USER, Kit Pro comentado e `ExternalUserIndividualMentorshipCard` com `v-if="false"` **não** aparecem.
2. Implementação **não** altera essas linhas além do necessário para layout ao redor (preferência: zero touch nesses nós).

---

## 7. API / contratos

> Nenhum endpoint novo. Catálogo = contratos **consumidos** por esta entrega.

### 7.1 Catálogo de rotas usadas

| Recurso | Método | Rota | Uso nesta entrega |
|---------|--------|------|-------------------|
| Usuário | GET | `/users/:id` | Home (já) + **Perfil** carregar dados |
| Usuário | POST | `/users` | Admin save (já) + **Perfil** persistir (mesmo padrão `saveCrud`) |
| Produtos do usuário | GET (via `filterCrud`) | `users/products` | Home CTAs (já; sem mudança) |
| Funcionário empresa | GET | `/companies/employees?userId=` | Detectar plano aposentadoria (já; sem mudança) |

Rotas Vue (já existentes; sem mudança de `userTypes`):

| Path app | Componente | Perfis |
|----------|------------|--------|
| `/platform` (home USER) | `HomeUser` | USER (via home dinâmica) |
| `/profile` | `UserProfile` | ADMIN, USER, SPECIALIST |
| `/users` | `UsersQueryCrud` | ADMIN |
| `/users/:id` | `UsersRegisterCrud` | ADMIN |

### 7.2 Auth, erro, versionamento

| Tema | Padrão |
|------|--------|
| Auth | Header `authorization: Bearer ${localStorage.token}` |
| Base URL | `baseApiUrl` (`process.env.API`) — nunca hardcode |
| Erro UI | `showError(err)` de `src/global.js` |
| Sucesso UI | `showSuccess` / `showSucess` conforme vizinhança do arquivo |
| Versionamento API | Nenhum novo; backend externo |
| OpenAPI | N/A neste repo |
| Payload perfil | Objeto usuário completo com `id`; só `name`/`email`/`documentId` alterados no cliente (Q-01) |

### 7.3 Contrato de tela — Perfil

| Elemento | Comportamento |
|----------|---------------|
| Título | “Meu perfil” |
| Campos | Nome, E-mail, Documento |
| CTA | Salvar |
| Estados | loading GET; saving; erro; sucesso |
| Fora | type, status, company, token, realocado, datas admin |

### 7.4 Contrato de tela — Home USER (mock)

| Seção | Conteúdo (existente reorganizado) |
|-------|-----------------------------------|
| Boas-vindas | Welcome card (copy atual) |
| Disponível agora | **Somente** CTAs de `UserCard` (ver §13 LACUNA-01) |
| Agenda | `Schedule` / mentoring calendar |
| Apoio | Survey + cards `externalUser/*` ativos (podem repetir tema do simulador já presente no UserCard — não remover) |

---

## 8. Infra

| Item | Valor |
|------|-------|
| Ambiente | Dev local Quasar CLI (`yarn dev`) |
| Backend | API externa; sem Docker Compose obrigatório neste frontend |
| Node/Yarn | Conforme README/scripts do repo — **não** trocar versão nesta entrega |
| Lint | `yarn lint` nos arquivos alterados |
| WSL | Opcional; comandos seguem regra do ambiente do desenvolvedor |

Não há serviços, portas ou volumes novos.

---

## 9. Estrutura de pastas / branch

**Branch:** `feat/visao-usuarios-ex-colaborador` (já aberta na SPEC).

```text
src/
  css/platform/                    # (+ partial tokens — se criado)
  components/platform/
    home/HomeUser.vue              # ALTERAR
    home/user/UserCard.vue         # ALTERAR
    home/externalUser/*            # ALTERAR estilos/estrutura leve nos ativos
    home/templates/Schedule.vue    # TOQUE MÍNIMO se precisar de título de seção
    userProfile/UserProfile.vue    # ALTERAR (implementar)
    toolbar/Toolbar.vue            # ALTERAR
    toolbar/ToolbarMobile.vue      # ALTERAR
    usersCrud/UsersQueryCrud.vue   # ALTERAR apresentação
    usersCrud/UsersRegisterCrud.vue# ALTERAR apresentação
  router/platform/users.route.js   # NÃO alterar userTypes

docs/
  arquitetura/ARCH-001-visao-usuarios.md   # este arquivo
  especificacoes/SPEC-001-visao-usuarios.md
  entregas/visao-usuarios/...
```

### Inventário de objetos

#### Criados (opcionais mas recomendados)

| Objeto | Motivo |
|--------|--------|
| `src/css/platform/_visao-usuarios-tokens.scss` (ou equivalente) | Tokens compartilhados home USER + perfil + polish users |
| Listener/`methods` em Toolbar* | Reagir a `profile-updated` |

#### Alterados

| Objeto | Escopo |
|--------|--------|
| `HomeUser.vue` | Hierarquia de seções + classes; **não** lógica de negócio |
| `UserCard.vue` | Visual dos CTAs → lista/ações; mesmos handlers/`v-if` |
| Welcome cards desktop/mobile | Tipografia/card alinhados ao mock |
| Cards apoio ativos | Visual coerente (Montserrat/radius/sombra) |
| `UserProfile.vue` | Form completo |
| `Toolbar.vue`, `ToolbarMobile.vue` | Link Meu perfil + sync nome |
| `UsersQueryCrud.vue`, `UsersRegisterCrud.vue` | CSS/rótulos/agrupamento visual |

#### Não tocados

| Objeto | Motivo |
|--------|--------|
| `DashBoardAnswers.vue`, `home/company/*` | Referência visual |
| `users.route.js` props `userTypes` | RN-04 |
| Kit Pro / IndividualMentorship ativos | RN-05 |
| `CompanyEmployees*`, genéricos `CrudQuery`/`CrudRegister` core | Fora de escopo / risco |
| `saveCrud.js` / `openEditCrud.js` | Reusar sem mudar util |
| Backend / contratos novos | Fora do repo |

---

## 10. Riscos e decisões abertas

| ID | Risco / decisão | Mitigação |
|----|-----------------|-----------|
| R-01 | API rejeitar POST parcial ou exigir shape exato | Sempre reenviar registro do GET com merge dos 3 campos (Q-01); se falhar, registrar evidência — sem inventar endpoint |
| R-02 | `saveCrud` default POST (não PUT) diferente do esperado por alguns backends | Espelhar `UsersRegisterCrud` literalmente; se admin save já funciona em prod, perfil herda |
| R-03 | Toolbar só lê nome no `created` | Evento `$root` `profile-updated` + update de `data.userName` |
| R-04 | Reestilizar `UserCard` quebrar layout mobile | Manter grid responsivo do mock; testar VAL mobile (RF-08) |
| R-05 | Polish em `usersCrud` induzir mudança acidental de filters | Diff revisado: proibido alterar keys/options/visible set |
| R-06 | Cards filhos usam Nunito hoje | Migrar tipografia para Montserrat **só** nos alvos da entrega; não globalizar app inteiro |
| A-01 | Assumption SPEC: update aceita os 3 campos no padrão `/users` | Validar em VAL-03; fallback documentado = payload completo |

### Decisões fechadas (ADR curtos)

**ADR-001 — Perfil standalone, não CrudRegister**  
Evita expor campos admin por configuração incompleta; formulário mínimo alinhado ao mock.

**ADR-002 — Tokens SCSS locais à entrega, sem design system global**  
Reduz escopo; RH permanece intocado; tokens documentados no partial.

**ADR-003 — Sync de nome via `$root` event + localStorage**  
Evita expandir Vuex `setUser` (que espera objeto de login completo).

**ADR-004 — Save de perfil = GET completo + merge + `saveCrud('/users', …)`**  
Fecha Q-01; alinhado ao admin.

---

## 11. Plano de implementação

Ordem sugerida (skills: `frontend` / orquestrador Prepara.me `preparame-ex-colaborador` + `preparame-crud-usar-componentes` para users; `preparame-router-auth` só se tocar rota — preferência: **não**):

1. **Tokens SCSS** — partial + import nos alvos.
2. **Toolbar*** — item Meu perfil + listener nome.
3. **UserProfile** — GET/form/save/sync (RF-04, RF-05).
4. **HomeUser + UserCard** — seções e lista de ações (RF-01..03, RF-08).
5. **Welcome + cards apoio** — tipografia/cards.
6. **usersCrud** — polish visual (RF-07).
7. **`yarn lint`** nos arquivos tocados.
8. **VALs** da SPEC: VAL-01…VAL-06 (fase teste de RN).

Encaixe VAL:

| VAL | Onde validar |
|-----|--------------|
| VAL-01 | Home USER sem survey answered |
| VAL-02 | Home com survey answered / aposentadoria |
| VAL-03 | Perfil salva nome + toolbar |
| VAL-04 | Perfil sem campos admin |
| VAL-05 | `/users` mesmos filtros/colunas |
| VAL-06 | Blocos desligados ausentes |

---

## 12. Validação de arquitetura

### 12.1 Modelo de dados

- [x] Sem DB local; entidade Usuário (cliente) com campos de perfil listados
- [x] Relação usuário ↔ produtos documentada
- [x] Constraints RN-01…05 mapeadas para enforcement UI
- [x] Save perfil = operação de merge + write único (sem multi-write local)

### 12.2 Cadastros (write)

- [x] Perfil: operação de escrita via `saveCrud` / POST `/users`
- [x] Admin users: escrita existente preservada (sem mudança de regra)

### 12.3 Consultas (read)

- [x] GET `/users/:id` para perfil e home
- [x] Listagem admin via `CrudQuery` inalterada em contrato
- [x] Produtos/plano na home preservados

### 12.4 Rotas / contratos

- [x] Catálogo completo dos endpoints consumidos (não inventados)
- [x] Erros via `showError`
- [x] Auth Bearer + `userTypes` de `/profile` preservados
- [x] Contratos de tela perfil + home alinhados ao mock

### 12.5 Fluxos SPEC

- [x] F1 ↔ US-01/CA-01
- [x] F2 ↔ CA-02
- [x] F3 ↔ CA-03/RF-06
- [x] F4 ↔ CA-04/VAL-03/04
- [x] F5 ↔ CA-05
- [x] F6 ↔ VAL-06/RN-05

### 12.6 Infra

- [x] `yarn dev` / `yarn lint` como caminho oficial deste frontend
- [x] Sem Compose novo (N/A)

### 12.7 Escopo

- [x] Só SPEC-001 (visão usuários UX + perfil)
- [x] Fora: RH dashboard, novos endpoints, COMPANY_ADMIN em `/profile`, reativar blocos mortos

---

## Apêndice A — Mapa visual mock → código

| Mock | Código |
|------|--------|
| Header “Meu perfil” | `Toolbar*` item novo |
| Card boas-vindas | `ExternalUserWelcomeCard*` |
| Aside “Disponível agora” | `UserCard` |
| “Agenda” | `Schedule` / mentoring schedule |
| “Apoio” | cards `externalUser/*` + survey |
| Form perfil | `UserProfile.vue` |

## Apêndice B — Tokens de referência (RH + mock)

| Token | Valor de referência |
|-------|---------------------|
| Fonte | Montserrat (já em `src/css/abstracts/_fonts.scss` e RH) |
| Verde ação | `#15aa7c` / `#16AB7D` |
| Roxo | `#5C31AC` |
| Gradiente marca | `#1a27b7` → `#ff4690` |
| Card radius | ~10–12px (mock); cards RH até ~25px — usar ~12px na home USER |
| Sombra | `0 4px 4px rgba(0,0,0,.15)` (mock) / `0 4px 4px rgba(0,0,0,.25)` (RH) — padronizar no partial |

---

## 13. Fechamento de lacunas (LACUNAS-1-v1 → decisões normativas)

Decisões abaixo fecham as perguntas do leitor zero-contexto. Substitui ambiguidades do v1.0.

### LACUNA-01 — Disponível agora vs Apoio (sem duplicar CTA)

| Seção | Conteúdo exclusivo | Fonte de componentes |
|-------|--------------------|----------------------|
| **Disponível agora** | Todos os CTAs hoje em `UserCard.vue` (pesquisa, objetivos, mentorias coletivas, simulador do card, agendar produtos SCHEDULED, outros serviços, troca, risco trabalhista, termos/privacidade, logo patrocínio) | só `UserCard.vue` |
| **Agenda** | `Schedule` e, quando aberto, `ExternalUserMentoringSchedule` | já em `HomeUser` |
| **Apoio** | `ExternalSurvey` (se aplicável) + `ExternalUserInterviewSimulatorCard` + `ExternalUserMostCommonQuestions` + `ExternalUserResumeCreatorCard` + `ExternalUserLinkedinCover` | `HomeUser` coluna direita |

**Norma:** o simulador pode aparecer **duas vezes** hoje (banner em `UserCard` e card em Apoio). Nesta entrega **não remover** nenhuma das duas (RN-01/RN-02). Apenas rotular seções. Não mover CTA de uma seção para outra.

### LACUNA-02 — Inventário fechado de arquivos

**Alterar (ativos):**  
`HomeUser.vue`, `UserCard.vue`, `ExternalUserWelcomeCard.vue`, `ExternalUserWelcomeCardMobile.vue`, `ExternalSurvey.vue`, `ExternalUserInterviewSimulatorCard.vue`, `ExternalUserMostCommonQuestions.vue`, `ExternalUserResumeCreatorCard.vue`, `ExternalUserLinkedinCover.vue`, `UserProfile.vue`, `Toolbar.vue`, `ToolbarMobile.vue`, `UsersQueryCrud.vue`, `UsersRegisterCrud.vue`, partial tokens SCSS.

**Toque mínimo (só se precisar de título de seção no pai):** `Schedule.vue` / uso em `HomeUser` — preferir título no wrapper de `HomeUser`.

**Não tocar:** `ExternalUserKitRealocationProCard.vue` (comentado), `ExternalUserIndividualMentorshipCard.vue` (`v-if="false"`), `DashBoardAnswers.vue`, `home/company/*`, `users.route.js` userTypes, `saveCrud.js`, `openEditCrud.js`, `CompanyEmployees*`.

### LACUNA-03 — Polish admin concreto (Should)

Sem mock novo. Bullets obrigatórios e **só** estes:

1. Wrapper `.user-crud` / `.user-register-crud`: padding consistente `16–20px` e tipografia Montserrat nos títulos já existentes.
2. Título da página permanece “Usuários” / “Cadastro de Usuários” — sem renomear filtros.
3. No register: agrupar visualmente (subtítulos CSS, não novos campos) em blocos **Dados pessoais** (nome, documento, e-mail, situação) e **Vínculos e flags** (tipo, empresa, realocado, token, expiração).
4. **Proibido** alterar keys, options, visible, url, blockCreateNew, blockRemove.
5. Remover `console.log(url)` do `save` em `UsersRegisterCrud` (cheiro citado; não muda regra).

### LACUNA-04 — Shape de payload (cliente)

- **GET** `/users/:id`: resposta pode ser array ou objeto; usar `Array.isArray(data) ? data[0] : data` (padrão `HomeUser` / `openEditCrud`).
- Campos críticos no objeto: `id`, `name`, `email`, `documentId`, e demais chaves devolvidas pela API (type/status/company/… como vierem).
- **POST** `/users` via `saveCrud('/users', payload)` (method default `post`). Para enums `{label,value}`, chamar `saveCrud(url, data, 'post', true)` **se** o admin local já depender de `format=true`; caso contrário espelhar exatamente a chamada do `UsersRegisterCrud.save` atual (hoje sem `format` no call — manter igual).
- Exemplo lógico (anonimizado):

```json
{
  "id": "<uuid>",
  "name": "Ana Silva",
  "email": "ana@email.com",
  "documentId": "12345678900",
  "type": "USER",
  "status": "ACTIVE"
}
```

Valores reais de `type`/`status` seguem o que o GET devolver (string ou objeto); no merge, não converter além do que o admin já faz.

### LACUNA-05 — Wiring SCSS

- Criar `src/css/platform/_visao-usuarios-tokens.scss`.
- Importar **somente** nos `<style lang="scss">` dos componentes da entrega (ou `@import` no topo do style scoped/não-scoped do componente), **não** em `app.scss` global — evita vazar Montserrat/radius no app inteiro (R-06).

### LACUNA-06 — DOM home

```text
HomeUser
  ExternalUserWelcome*
  .home-user-layout (row)
    section.disponivel-agora > h2 "Disponível agora" > UserCard
    .home-user-main
      section.agenda > h2 "Agenda" > Schedule | MentoringSchedule
      section.apoio > h2 "Apoio" > ExternalSurvey? + cards apoio
```

Wrappers novos só para título + classe; filhos mantêm props/`v-if`.

### Demais fechamentos (07–23)

| ID | Decisão |
|----|---------|
| 07 | Primário (chip Ação): CTAs de agendar produto + simulador do UserCard quando visíveis. Demais CTAs do UserCard = secondary. Cards de Apoio = secondary. Chip opcional só nos primários. |
| 08 | Títulos canônicos: “Disponível agora”, “Agenda”, “Apoio”. Welcome: manter copy atual dos componentes; não obrigar texto do mock. |
| 09 | Documento e e-mail: texto livre + trim + required (não vazio). Sem máscara nova. Espelhar admin (Input simples). |
| 10 | Pós-save: permanecer em `/profile` + `showSuccess`/`showSucess`. Sem botão Cancelar no MVP. |
| 11 | Toolbar: em `q-btn-dropdown` “Perfil”, inserir `q-item` **Meu perfil** (`mdi-account`) **entre** o bloco do avatar/nome e o item **Sair** (`q-separator` já existe). Condicionar `v-if` a `['ADMIN','USER','SPECIALIST'].includes(userType)`. Igual em `ToolbarMobile`. |
| 12 | `$root.$on('profile-updated', …)` em `created`; `$root.$off` no mesmo handler em `beforeDestroy` nos dois toolbars. |
| 13 | Substituir visual dos `q-banner` do UserCard por `q-btn`/`div.action` com classes do partial (não `q-list` obrigatório). Manter handlers. |
| 14 | Seção “Disponível agora” sempre renderiza o `UserCard`; empty interno = card sem CTAs (comportamento atual dos `v-if`). Sem mensagem nova. |
| 15 | SPECIALIST: apenas `/profile` + link toolbar. `HomeSpecialist` fora. |
| 16 | Fidelidade: inspirado no mock; tokens radius **12px** e sombra mock; não pixel-perfect; não copiar radius 25 do RH. |
| 17 | Fixtures VAL: a definir na fase de aceite com operação; não bloqueia implementação. |
| 18 | Se save falhar: `showError`; perfil UI permanece entregue; merge da entrega **não** inventa endpoint; falha de contrato em homolog é bloqueante para VAL-03, não para merge de layout. |
| 19 | Remover `console.log` do save admin: **sim** (ver LACUNA-03.5). |
| 20 | Mobile: ordem Welcome → Disponível agora → Agenda → Apoio. |
| 21 | Imports em `UserProfile`: espelhar `UsersRegisterCrud` — `saveCrud` de `../general/crud/utils/saveCrud.js`, `showError`/`baseApiUrl`/`showSuccess` de `src/global` ou relativo equivalente. |
| 22 | Implementação só após aprovação do infográfico do plano pelo usuário (Fase 5). Branch local: `feat/visao-usuarios-ex-colaborador`. |
| 23 | Agenda do mock é ilustrativa; não implica reativar mentoria individual card. |

---

*Fim ARCH-001 v1.1 — lacunas da leitura v1 fechadas; aguardar aprovação do infográfico do plano.*
