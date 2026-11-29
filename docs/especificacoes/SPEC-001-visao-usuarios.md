# SPEC-001 — Ajuste da visão de usuários (UX/UI)

## 1. Identificação do documento

| Campo | Valor |
|-------|-------|
| Tipo | **feat** |
| Título | Ajuste da visão de usuários da plataforma |
| Código / versão | SPEC-001 / v0.1 |
| Branch | `feat/visao-usuarios-ex-colaborador` |
| Objetivo (1-2 frases) | Padronizar layout e clareza da visão de usuários (home do ex-colaborador, gestão admin e perfil), alinhando ao visual do painel do RH, sem alterar regras de negócio nem contratos de API. |
| Solicitante / stakeholders | Produto Prepara.me / operação |
| Atores / personas | Ex-colaborador (USER), Administrador da plataforma (ADMIN), Especialista (SPECIALIST), Administrador da empresa (COMPANY_ADMIN — referência visual apenas) |
| Prioridade | MVP |
| Status | rascunho (aprovação de escopo via pacote de síntese na entrega autônoma) |
| Data | 2026-11-22 |

## 2. Contexto e problema (BRD)

- **Situação atual:** a home do ex-colaborador (`HomeUser`) mistura boas-vindas, banners de ação empilhados, agenda e cards de serviços com estilos e hierarquias diferentes. A gestão admin de usuários (`/users`) usa o CRUD genérico denso. A rota `/profile` existe para ADMIN, USER e SPECIALIST, mas a tela está vazia — o documento de produto já descreve edição de dados pessoais nesse caminho.
- **Dor / oportunidade:** layout inconsistente, falta de padrão visual em relação ao painel do RH (considerado referência de qualidade), baixa clareza sobre o que está disponível e pouca praticidade para o ex-colaborador agir.
- **Por que agora:** o painel do RH já estabelece um padrão visual aceito (cards, tipografia Montserrat, filtros e hierarquia claros); as demais visões de usuário não acompanharam esse padrão.
- **Restrições de negócio:** não alterar funcionalidades no geral (mesmos serviços, mesmos filtros/campos de negócio, mesmas permissões). Backend fora deste repositório; apenas o frontend Vue 2.6 + Quasar 1.

## 3. Objetivos e métrica de sucesso

| Objetivo | Como medir (negócio) |
|----------|----------------------|
| Ex-colaborador entende o que pode usar na home sem caçar CTAs | Em aceite visual: seções nomeadas (Disponível agora / Agenda / Apoio) com ações existentes agrupadas; sem depender de banners soltos sem título de seção |
| Visões de usuário compartilham linguagem visual do RH | Aceite: tipografia Montserrat (ou herdada do app), cards com radius/sombra alinhados ao dashboard RH, cores de marca já usadas no RH |
| Perfil pessoal utilizável | Usuário logado (ADMIN/USER/SPECIALIST) abre `/profile`, vê e salva nome, e-mail e documento já existentes na conta |

ROI numérico: N/A — ainda não estimado.

## 4. Escopo

### 4.1 Em escopo

- Reorganização visual e de hierarquia da **home do ex-colaborador** (`HomeUser` e componentes filhos usados ali), mantendo as mesmas ações e serviços já existentes.
- Clareza do “o que está disponível”: agrupar e rotular ações/serviços já renderizados (simulador, mentorias, agenda, pesquisa, materiais de apoio etc.), sem inventar serviço novo.
- Completar **`/profile`** para ADMIN, USER e SPECIALIST com formulário dos dados pessoais já existentes na conta (nome, e-mail, documento), carregar via API já usada (`GET /users/:id`) e persistir via padrão de save já usado no CRUD de usuários, sem campos novos.
- Ajuste visual de clareza na listagem/cadastro admin **`/users`** e **`/users/:id`** (rótulos, agrupamento, hierarquia), sem mudar conjunto de filtros/campos de negócio nem regras de create/remove.
- Acesso claro à rota `/profile` a partir da toolbar (item “Meu perfil”), porque a rota já existe e hoje não há caminho óbvio na UI.
- Alinhamento visual (tokens/padrão) inspirado no dashboard do RH (`DashBoardAnswers` + cards em `home/company/*`).

### 4.2 Fora de escopo

- Redesenhar o dashboard analítico do RH (`HomeCompany` / `DashBoardAnswers`) — é a referência, não o alvo; motivo: evitar regressão no que já está aprovado visualmente.
- Novos endpoints, novos campos de usuário, mudança de tipos de perfil ou permissões de menu.
- Alterar regras de disponibilidade de produtos, pesquisa pós-demissão, plano de aposentadoria ou agendamento.
- Reativar componentes desligados por `v-if="false"` ou comentados (ex.: mentoria individual forçada falsa, Kit Pro comentado) — motivo: isso mudaria o conjunto de funcionalidades expostas; só reorganizar o que já aparece.
- CRUD de funcionários da empresa (`CompanyEmployees*`) e telas do especialista além do necessário para coerência mínima de perfil — motivo: a dor principal é a visão do ex-colaborador e o perfil; o RH dashboard não entra.
- Expandir `userTypes` de `/profile` para COMPANY_ADMIN — motivo: a rota atual não inclui esse perfil; incluir seria mudança de permissão.
- Corrigir bugs de backend ou inventar contrato se a API rejeitar update parcial — registrar como risco; frontend usa o contrato já inferido das telas existentes.

### 4.3 Premissas e dependências

- Premissas: a API `GET /users/:id` e o save de usuários já usados no admin bastam para perfil; campos pessoais = nome, e-mail, documento (`documentId`).
- Dependências externas: API Prepara.me (`baseApiUrl`); fontes/ícones já no projeto.
- Observabilidade Node.js: **N/A** — stack é frontend Vue/Quasar, não Node de serviço neste repo.
- Contexto de agentes: workbook `.ai/` ausente; padrões em `.cursor/rules` e `docs/`.

## 5. Glossário

| Termo | Definição de negócio |
|-------|----------------------|
| Ex-colaborador (USER) | Pessoa em jornada de recolocação na plataforma |
| Painel do RH | Dashboard analítico do perfil COMPANY_ADMIN após login |
| Disponível agora | Conjunto de ações/serviços que o usuário pode acionar no momento, já liberados pelo plano/estado atual |
| Perfil | Tela `/profile` de dados pessoais da conta logada |
| Visão de usuários | Conjunto home USER + gestão admin de usuários + perfil |

## 6. Regras de negócio (RN)

| ID | Regra | Obrigatória? |
|----|-------|--------------|
| RN-01 | Nenhuma ação, serviço, filtro ou campo de negócio novo pode ser introduzido nesta entrega; apenas reorganizar e reestilizar o que já existe. | Sim |
| RN-02 | A home do ex-colaborador deve manter as mesmas condições de exibição atuais (ex.: ocultar pesquisa se já respondida ou plano de aposentadoria; ocultar blocos já condicionados). | Sim |
| RN-03 | Em `/profile`, o usuário só edita dados pessoais já existentes na conta: nome, e-mail e documento; não edita tipo de perfil, status, empresa, token, realocado nem datas administrativas. | Sim |
| RN-04 | `/profile` permanece restrito aos perfis já definidos na rota: ADMIN, USER e SPECIALIST. | Sim |
| RN-05 | Componentes ou blocos atualmente desligados (`v-if="false"` ou comentados) permanecem desligados. | Sim |

## 7. Requisitos funcionais (RF / FRD)

| ID | Requisito | Prioridade (MoSCoW) | RNs relacionados |
|----|-----------|---------------------|------------------|
| RF-01 | A home do USER deve apresentar seções claras (no mínimo: boas-vindas, disponível agora / ações, agenda, apoio ou equivalentes em português) agrupando os componentes já existentes. | Must | RN-01, RN-02, RN-05 |
| RF-02 | Cada ação já disponível (ex.: agendar serviço, simulador, pesquisa, calendário de mentorias coletivas) deve permanecer acionável com o mesmo destino de navegação/comportamento atual. | Must | RN-01, RN-02 |
| RF-03 | Cards e tipografia da home USER devem seguir o padrão visual do painel do RH (Montserrat quando aplicável, radius de card, sombra suave, cores de marca já usadas). | Must | RN-01 |
| RF-04 | Em `/profile`, o sistema carrega nome, e-mail e documento do usuário logado e permite salvar alterações desses três campos. | Must | RN-03, RN-04 |
| RF-05 | Após salvar o perfil com sucesso, a UI atualiza o nome exibido na sessão (ex.: `localStorage` / toolbar) quando o nome mudar. | Should | RN-03 |
| RF-06 | A toolbar (desktop e mobile) oferece acesso explícito a “Meu perfil” (`/profile`) para perfis que têm a rota. | Must | RN-04 |
| RF-07 | A listagem e o formulário admin de usuários mantêm os mesmos filtros/colunas/campos de negócio; apenas melhoram hierarquia visual e clareza de rótulos/agrupamento. | Should | RN-01 |
| RF-08 | Layout responsivo da home USER e do perfil deve permanecer utilizável em mobile (sem sobreposição que impeça ação principal). | Must | — |

## 8. Requisitos não funcionais (RNF)

| ID | Categoria | Requisito | Critério / métrica |
|----|-----------|-----------|--------------------|
| RNF-01 | Usabilidade | Hierarquia visual legível | Em desktop, seções da home USER identificáveis por título sem precisar de tooltip |
| RNF-02 | Consistência | Padrão visual alinhado ao RH | Uso de tipografia e estilo de card coerentes com `DashBoardAnswers` / cards `home/company` |
| RNF-03 | Manutenibilidade | Stack e padrões do repo | Vue 2 Options API + Quasar 1; sem migração Vue 3; `yarn lint` sem erros novos nos arquivos tocados |
| RNF-04 | Compatibilidade | Sem mudança de contrato | Chamadas axios continuam em `baseApiUrl`; sem URL hardcoded nova |

## 9. User stories e critérios de aceite (Gherkin)

### US-01 — Home prática para o ex-colaborador

**Como** ex-colaborador, **quero** ver na home o que posso fazer agora de forma clara, **para** agir sem confundir layout.

| ID | Critério (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-01 | **Dado** que estou logado como USER com serviços/agenda habituais **Quando** abro `/platform` **Então** vejo seções nomeadas e as mesmas ações que já tinha, sem ação nova | RF-01, RF-02, RN-01, RN-02 |
| CA-02 | **Dado** que a pesquisa já foi respondida ou sou plano de aposentadoria **Quando** abro a home **Então** o bloco de pesquisa continua oculto como hoje | RF-02, RN-02 |

### US-02 — Meu perfil

**Como** usuário ADMIN, USER ou SPECIALIST, **quero** ver e atualizar nome, e-mail e documento em `/profile`, **para** manter meus dados pessoais corretos.

| ID | Critério (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-03 | **Dado** que estou logado com perfil permitido **Quando** abro “Meu perfil” **Então** vejo formulário preenchido com nome, e-mail e documento | RF-04, RF-06, RN-03, RN-04 |
| CA-04 | **Dado** que alterei o nome e salvei com sucesso **Quando** a operação conclui **Então** o nome na toolbar reflete o novo valor | RF-04, RF-05 |

### US-03 — Admin enxerga usuários com mais clareza

**Como** administrador, **quero** a tela de usuários mais clara visualmente, **para** operar sem perder filtros/campos.

| ID | Critério (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-05 | **Dado** que abro `/users` **Quando** comparo filtros e colunas com o comportamento anterior **Então** o conjunto de dados filtráveis/exibidos é o mesmo; só a apresentação muda | RF-07, RN-01 |

## 10. Fluxos / casos de uso principais

### Fluxo: Home do ex-colaborador

- **Ator primário:** USER
- **Pré-condições:** login válido; token em `localStorage`
- **Fluxo básico:** entrar em `/platform` → ver boas-vindas → ver seção de disponível agora → ver agenda → acionar uma ação existente
- **Fluxos alternativos:** plano de aposentadoria / pesquisa já respondida ocultam blocos respectivos
- **Fluxos de exceção:** falha ao carregar produtos/usuário → mensagem de erro existente (`showError`)
- **Pós-condições:** nenhuma regra de negócio alterada

### Fluxo: Editar perfil

- **Ator primário:** ADMIN / USER / SPECIALIST
- **Pré-condições:** login; rota `/profile` permitida
- **Fluxo básico:** Toolbar → Meu perfil → formulário carregado → editar → salvar → feedback de sucesso → nome na sessão atualizado se mudou
- **Fluxos de exceção:** erro de API → `showError`; campos obrigatórios vazios → validação de UI sem enviar
- **Pós-condições:** dados pessoais persistidos na API; tipo/status/empresa inalterados

## 11. Exceções e erros de negócio

| Situação | Comportamento esperado | Mensagem / código (se houver) |
|----------|------------------------|-------------------------------|
| API de perfil falha no GET | Formulário não editável / estado de erro | `showError` |
| API falha no save | Mantém dados na tela; notifica erro | `showError` |
| Usuário COMPANY_ADMIN tenta `/profile` | Continua bloqueado pelo guard de perfil (fora do `userTypes` atual) | Redirecionamento/guard existente |
| Bloco desligado no código | Continua não aparecendo | N/A |

## 12. Dados de negócio

| Entidade | Atributos críticos | Regras / validade |
|----------|--------------------|-------------------|
| Usuário (dados pessoais no perfil) | nome, e-mail, documento (`documentId`) | Obrigatórios na UI do perfil; e-mail identificador de login (não inventar regra nova de unicidade no frontend além do retorno da API) |
| Usuário (admin — sem mudança de modelo) | demais campos já no CRUD | Somente apresentação |

## 13. Integrações (se houver)

| Sistema | Direção | Objetivo de negócio | Dados trocados (resumo) |
|---------|---------|---------------------|-------------------------|
| API Prepara.me | Bi | Carregar/salvar usuário | GET `/users/:id`; save no padrão já usado em `/users` |

## 14. Pontos de investigação técnica (para o analista)

| Área | O que investigar | Onde provavelmente está |
|------|-------------------|--------------------------|
| Save de perfil | Confirmar método/payload do `saveCrud` em usuários e se update parcial dos 3 campos é aceito | `UsersRegisterCrud.vue`, `saveCrud.js`, respostas atuais da API |
| Tokens visuais RH | Extrair radius, sombra, cores e tipografia reutilizáveis | `DashBoardAnswers.vue` estilos; `home/company/*`; variáveis Quasar/`app.scss` |
| Home USER | Inventário de blocos ativos vs desligados e condições `v-if` | `HomeUser.vue`, `UserCard.vue`, `externalUser/*` |
| Toolbar | Ponto de inserção do item Meu perfil sem quebrar logout | `Toolbar.vue`, `ToolbarMobile.vue` |
| CRUD admin | Limites do `CrudQuery`/`CrudRegister` para só CSS/estrutura de labels | `general/crud/*`, `usersCrud/*` |

## 15. Rastreabilidade (mínima)

| User story | RFs | RNs | Critérios de aceite |
|------------|-----|-----|---------------------|
| US-01 | RF-01, RF-02, RF-03, RF-08 | RN-01, RN-02, RN-05 | CA-01, CA-02 |
| US-02 | RF-04, RF-05, RF-06 | RN-03, RN-04 | CA-03, CA-04 |
| US-03 | RF-07 | RN-01 | CA-05 |

## 16. Cenários de validação de regra de negócio (fase dedicada pós-review)

| ID | Cenário | Entrada | Resultado esperado | RN/RF |
|----|---------|---------|--------------------|-------|
| VAL-01 | Home USER com pesquisa pendente | USER sem `surveyAnswered` | Bloco de pesquisa visível; demais ações existentes presentes | RN-02, RF-01 |
| VAL-02 | Home USER pesquisa respondida | `surveyAnswered=true` | Sem bloco de pesquisa | RN-02, CA-02 |
| VAL-03 | Perfil salva nome | Novo nome válido | Persistido; toolbar atualizada | RN-03, RF-04, RF-05 |
| VAL-04 | Perfil não altera tipo | Tentar apenas UI | Sem controle de tipo/status/empresa na tela | RN-03 |
| VAL-05 | Admin `/users` mesmos filtros | Abrir listagem | Mesmo conjunto de filtros/colunas | RN-01, RF-07 |
| VAL-06 | Bloco desligado | Home USER | Mentoria individual `v-if false` e Kit Pro comentado continuam ausentes | RN-05 |

## 17. Assumptions e perguntas abertas

| ID | Tipo (assumption / pergunta) | Texto | Impacto se errado |
|----|------------------------------|-------|-------------------|
| A-01 | assumption | Update via padrão `/users` aceita alteração só de nome/e-mail/documento | Alto — perfil não salva |
| A-02 | assumption | “Parte do RH bonitinha” = dashboard (`DashBoardAnswers` + cards), não o CRUD de funcionários | Médio — referência visual errada |
| A-03 | assumption | Não é necessário endpoint “me” dedicado; `userId` do `localStorage` basta | Médio |
| Q-01 | pergunta | Se a API exigir payload completo no PUT, o frontend deve reenviar o registro carregado no GET alterando só os 3 campos? (padrão seguro assumido: sim) | Alto |

## 18. Histórico de revisão

| Versão | Data | Autor | Mudança |
|--------|------|-------|---------|
| 0.1 | 2026-11-22 | Entrega autônoma | Rascunho inicial a partir do Resumo da Descoberta |
| 0.2 | 2026-11-23 | Entrega autônoma | Matriz de verificação VAL preenchida |

## Matriz de verificacao (fase teste-regra-negocio)

| ID | RN/causa | Dado | Quando | Entao (observaveis) | Alvo backend | Resultado | Evidencia | Spec sugerido | Acao auto |
|----|----------|------|--------|---------------------|--------------|-----------|-----------|---------------|-----------|
| VAL-01 | RN-02, RF-01 | USER com survey pendente (código: `surveyAnswered` false) | Render home | Seções “Disponível agora”, “Agenda”, “Apoio” no template; `ExternalSurvey` com `v-if="!surveyAnswered && !isRetirementPlan"` | N/A (front) | PASS (estático) | `HomeUser.vue` títulos + v-if survey | N/A | debito — front fora do escopo auto |
| VAL-02 | RN-02, CA-02 | `surveyAnswered` / `isRetirementPlan` | Condição oculta pesquisa | Mesmo `v-if` impede survey e popup | N/A (front) | PASS (estático) | `HomeUser.vue` L79–81, L130 | N/A | debito — front |
| VAL-03 | RN-03, RF-04/05 | Perfil salva nome | Save + toolbar | Form 3 campos; `localStorage.userName` + `$emit('profile-updated')`; Toolbars com `$on` | API POST `/users` | PASS (estático) / runtime API pendente aceite | `UserProfile.vue` + `Toolbar*.vue` | N/A | debito — front; API em homolog |
| VAL-04 | RN-03 | Abrir perfil UI | Inspecionar form | Só name, email, documentId editáveis | N/A | PASS | `UserProfile.vue` form | N/A | debito — front |
| VAL-05 | RN-01, RF-07 | `/users` filters/columns | Diff vs baseline | Mesmas keys name/email/documentId/subscribeToken/status/type/realocated (+ laborRiskAlert, expiresDate) | N/A | PASS | `UsersQueryCrud.vue` filters/columns intactos | N/A | debito — front |
| VAL-06 | RN-05 | Home USER | Blocos desligados | Kit Pro comentado; `ExternalUserIndividualMentorshipCard` `v-if="false"` | N/A | PASS | `HomeUser.vue` L99–107 | N/A | debito — front |
