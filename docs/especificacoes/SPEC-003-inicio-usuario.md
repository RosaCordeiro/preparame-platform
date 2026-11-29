# SPEC-003 — Início do usuário (biscoito, empregado, empreendendo)

## 1. Identificação do documento

| Campo | Valor |
|-------|-------|
| Tipo | **feat** |
| Título | Início do usuário: biscoito da sorte, me recoloquei e estou empreendendo |
| Código / versão | SPEC-003 / v0.1 |
| Branch | `feat/inicio-usuario-biscoito-recolocacao` (front e backend) |
| Objetivo (1-2 frases) | Permitir que o ex-colaborador registre recolocação ou empreendimento e tire um biscoito da sorte diário no início da área logada, com frases geridas pelo admin, alimentando a métrica de retorno ao trabalho. |
| Solicitante / stakeholders | Produto Prepara.me / operação / RH (métrica) |
| Atores / personas | Ex-colaborador (USER), Administrador da plataforma (ADMIN) |
| Prioridade | MVP |
| Status | rascunho (aprovação de escopo via pacote de síntese na entrega autônoma) |
| Data | 2026-11-29 |

## 2. Contexto e problema (BRD)

- **Situação atual:** a área USER já tem menu alinhado ao protótipo Lovable (entrega de passos) e home reorganizada (visão de usuários). O welcome card ainda esconde um placeholder de “biscoito da sorte” (`v-show="false"`). Não há fluxo self-service para o usuário declarar “já estou empregado” ou “estou empreendendo”. A flag `realocated` e o log `users_realocated_logs` existem no backend, mas o registro de recolocação hoje ocorre sobretudo por fluxo admin/empresa (`realocate` de funcionário), não pela home do USER. Não há cadastro de frases motivacionais nem controle de sorteio diário.
- **Dor / oportunidade:** o protótipo Lovable coloca no início três ações de engajamento e métrica (biscoito, me recoloquei, empreendendo). Sem elas, a plataforma não captura a confirmação espontânea de retorno ao trabalho (emprego ou negócio) e perde o ritual diário de acolhimento.
- **Por que agora:** o menu/passos já foram trazidos do mesmo protótipo; esta fatia completa o bloco do início que ficou de fora de propósito na entrega anterior.
- **Restrições de negócio:** alterar banco, API (`prepara-me-backend`) e front (`preparame-platform`). Stack front fixa Vue 2.6 + Quasar 1. Empreender **não** marca a pessoa como empregada/`REALOCATED`, mas **conta** na mesma métrica mensal de retorno ao trabalho. Frases do biscoito vêm do admin, não hardcoded no front.

## 3. Objetivos e métrica de sucesso

| Objetivo | Como medir (negócio) |
|----------|----------------------|
| USER consegue tirar um biscoito da sorte por dia com frase cadastrada | Aceite: 2º clique no mesmo dia bloqueado; frase veio do cadastro admin ativo |
| USER declara emprego (com ou sem detalhes) e isso marca recolocação | Aceite: flag de realocado + log + dados opcionais persistidos |
| USER declara empreendimento sem virar “empregado”, mas entra na métrica | Aceite: sem `REALOCATED`; descrição gravada; evento conta na métrica do mês |
| ADMIN mantém frases do biscoito | Aceite: listar/criar/editar/ativar-inativar frases |

ROI numérico: N/A — ainda não estimado. Norte do protótipo: membros que confirmam Me Recoloquei ou Estou Empreendendo por mês.

## 4. Escopo

### 4.1 Em escopo

- Bloco de ações no **início** da home USER (`/platform`): Biscoito da Sorte, Me Recoloquei / Já estou empregado, Estou Empreendendo (UX inspirada no Lovable `Index.tsx`).
- **Biscoito:** sorteio aleatório entre frases **ativas** cadastradas; **no máximo uma abertura por usuário por dia civil**; após uso, botão desabilitado com mensagem do tipo “Amanhã tem mais sorte”.
- **CRUD admin de frases** do biscoito (texto + situação ativa/inativa), no padrão CRUD da plataforma, com item de menu ADMIN.
- **Me Recoloquei / Já estou empregado:** fluxo com opção de informar empresa, cargo e setor **ou** preferir não informar; marca usuário como realocado; grava log/evento de retorno ao trabalho; confete/celebração na UI (como no protótipo).
- **Estou Empreendendo:** usuário informa **no que está empreendendo** (texto); **não** marca `REALOCATED`/empregado; grava evento que **entra na mesma métrica** de retorno ao trabalho.
- Persistência completa: migrations/entidades, endpoints autenticados, telas front.
- Ajustes mínimos de menu USER/ADMIN só se necessários para expor o CRUD de frases ou alinhar rótulos ao protótipo; não refazer a fatia de passos já entregue.
- Atualizar leitura da métrica de recolocação (relatórios/dashboard que usam `users_realocated_logs` / contagem) para incluir eventos de empreendimento, sem confundir com flag `realocated`.

### 4.2 Fora de escopo

- Reescrever a home inteira do Lovable (card “Avalie a gente”, “Dica do dia”, quick actions extras não pedidas) — motivo: o pedido citou explicitamente as três ações do início.
- Páginas dos itens “Em breve” do menu — motivo: já tratados na entrega de passos como só menu.
- Migrar front para React/Vue 3 — motivo: stack do repo.
- Alterar fluxo admin de realocar funcionário da empresa além do necessário para consistência da métrica — motivo: dor é self-service do USER.
- Confirmação reversível / desfazer recolocação nesta fatia — motivo: MVP de captura; flag atual é binária.

### 4.3 Premissas e dependências

- Premissas: dia civil do sorteio usa fuso do servidor/API de forma documentada no ARCH; se não houver frase ativa, o botão não sorteia e informa indisponibilidade.
- Dependências: Postgres + TypeORM no backend; `baseApiUrl` no front; entrega base `passos-usuario` / menu USER.
- Observabilidade: herdada do padrão atual do `prepara-me-backend` (`AppError`, logs existentes). **Não** introduzir logger/métricas Prometheus novos neste MVP.
- Contexto de agentes: pasta `.ai/` ausente nos repos; padrões em `.cursor/rules` e `docs/`.

## 5. Glossário

| Termo | Definição de negócio |
|-------|----------------------|
| Biscoito da Sorte | Ação diária na home que revela uma frase motivacional cadastrada |
| Frase | Texto cadastrado pelo admin, ativo ou inativo, elegível ao sorteio se ativo |
| Me Recoloquei / Já estou empregado | Declaração de novo emprego; marca a pessoa como realocada |
| Estou Empreendendo | Declaração de negócio próprio; não é emprego CLT/contratado na métrica de “empregado”, mas conta como retorno ao trabalho |
| Log / evento de retorno | Registro usado para contar, no mês, quem confirmou emprego ou empreendimento |
| Realocado (`REALOCATED`) | Flag do usuário que indica recolocação em emprego |

## 6. Regras de negócio (RN)

| ID | Regra | Obrigatória? |
|----|-------|--------------|
| RN-01 | Cada usuário USER pode abrir o biscoito da sorte **no máximo uma vez por dia civil**. | Sim |
| RN-02 | O sorteio escolhe **aleatoriamente** apenas entre frases **ativas**. | Sim |
| RN-03 | Frases inativas não entram no sorteio e permanecem no cadastro admin. | Sim |
| RN-04 | Sem frase ativa disponível, o sistema não revela frase e informa que o biscoito está indisponível. | Sim |
| RN-05 | Ao confirmar “já estou empregado / me recoloquei”, o usuário passa a `REALOCATED` e gera evento de retorno do tipo emprego. | Sim |
| RN-06 | Nos dados de emprego, empresa, cargo e setor são **opcionais**: o usuário pode informar os três, parte deles, ou explicitamente **não informar**. | Sim |
| RN-07 | Ao confirmar “estou empreendendo”, o sistema **não** altera o usuário para `REALOCATED` e exige descrição do empreendimento. | Sim |
| RN-08 | Eventos de emprego e de empreendimento **contam ambos** na métrica mensal de retorno ao trabalho; a distinção do tipo permanece auditável. | Sim |
| RN-09 | Somente ADMIN cadastra/edita frases do biscoito. | Sim |
| RN-10 | Somente o próprio USER autenticado realiza biscoito, recolocação e empreendimento na home (não em nome de outro). | Sim |

## 7. Requisitos funcionais (RF / FRD)

| ID | Requisito | Prioridade (MoSCoW) | RNs relacionados |
|----|-----------|---------------------|------------------|
| RF-01 | Na home USER, exibir ações Biscoito da Sorte, Me Recoloquei e Estou Empreendendo. | Must | — |
| RF-02 | Ao abrir o biscoito (se elegível), exibir frase sorteada em diálogo e marcar o dia como usado. | Must | RN-01, RN-02 |
| RF-03 | Se o biscoito já foi usado no dia, botão desabilitado com mensagem “Amanhã tem mais sorte” (ou equivalente). | Must | RN-01 |
| RF-04 | ADMIN lista, cria, edita e ativa/inativa frases (CRUD). | Must | RN-03, RN-09 |
| RF-05 | Fluxo Me Recoloquei: escolher informar dados ou não informar; se informar, campos empresa/cargo/setor; confirmar; celebrar na UI; persistir. | Must | RN-05, RN-06 |
| RF-06 | Fluxo Estou Empreendendo: campo obrigatório da descrição; confirmar; celebrar; persistir sem `REALOCATED`. | Must | RN-07, RN-08 |
| RF-07 | API persiste frases, sorteios/uso diário, declaração de emprego e de empreendimento. | Must | RN-01…RN-10 |
| RF-08 | Métrica/relatório de recolocação mensal inclui empreendimento e emprego, distinguindo o tipo. | Must | RN-08 |
| RF-09 | Menu ADMIN ganha entrada para Frases do Biscoito (ou nome equivalente em PT). | Must | RN-09 |
| RF-10 | Home mobile mantém as três ações utilizáveis sem sobreposição que impeça o CTA. | Should | — |

## 8. Requisitos não funcionais (RNF)

| ID | Categoria | Requisito | Critério / métrica |
|----|-----------|-----------|--------------------|
| RNF-01 | Segurança | Endpoints de declaração e sorteio exigem token do USER; CRUD de frases exige ADMIN | Tentativa sem perfil adequado → 401/403 |
| RNF-02 | Consistência | Front Vue 2 Options API + Quasar 1; backend TypeORM + use cases existentes | Sem Vue 3 / React no produto |
| RNF-03 | Manutenibilidade | Migrations versionadas; sem URL hardcoded no front (`baseApiUrl`) | Lint/build dos arquivos tocados ok |
| RNF-04 | Usabilidade | UX inspirada no Lovable (diálogos, confete, copy), adaptada aos tokens da plataforma | Aceite visual na home USER |

## 9. User stories e critérios de aceite (Gherkin)

### US-01 — Biscoito da sorte

**Como** ex-colaborador, **quero** abrir um biscoito da sorte uma vez por dia, **para** receber uma mensagem de incentivo.

| ID | Critério (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-01 | **Dado** frases ativas e eu ainda não abri hoje **Quando** abro o biscoito **Então** vejo uma frase ativa aleatória e o botão passa ao estado “já usei hoje” | RF-02, RF-03, RN-01, RN-02 |
| CA-02 | **Dado** que já abri hoje **Quando** tento de novo **Então** o sistema não sorteia outra frase | RF-03, RN-01 |
| CA-03 | **Dado** nenhuma frase ativa **Quando** tento abrir **Então** sou informado que está indisponível | RF-02, RN-04 |

### US-02 — Já estou empregado

**Como** ex-colaborador, **quero** declarar que me recoloquei, **para** registrar minha conquista e aparecer na métrica.

| ID | Critério | RFs / RNs |
|----|----------|-----------|
| CA-04 | **Dado** que confirmo emprego informando empresa/cargo/setor **Quando** salvo **Então** fico `REALOCATED`, dados gravados e evento de emprego criado | RF-05, RN-05, RN-06 |
| CA-05 | **Dado** que escolho não informar detalhes **Quando** confirmo **Então** fico `REALOCATED` e o evento é criado sem exigir os três campos | RF-05, RN-05, RN-06 |

### US-03 — Estou empreendendo

**Como** ex-colaborador, **quero** dizer no que estou empreendendo, **para** celebrar sem ser marcado como empregado.

| ID | Critério | RFs / RNs |
|----|----------|-----------|
| CA-06 | **Dado** descrição preenchida **Quando** confirmo **Então** a descrição é salva, **não** fico `REALOCATED`, e o evento conta na métrica do mês | RF-06, RF-08, RN-07, RN-08 |
| CA-07 | **Dado** descrição vazia **Quando** tento confirmar **Então** o sistema impede o envio | RF-06, RN-07 |

### US-04 — Admin frases

**Como** administrador, **quero** cadastrar frases do biscoito, **para** controlar o conteúdo sorteado.

| ID | Critério | RFs / RNs |
|----|----------|-----------|
| CA-08 | **Dado** que sou ADMIN **Quando** crio uma frase ativa **Então** ela pode ser sorteada | RF-04, RN-02, RN-09 |
| CA-09 | **Dado** frase inativa **Quando** um USER abre o biscoito **Então** essa frase não é sorteada | RF-04, RN-03 |

## 10. Fluxos / casos de uso principais

### Fluxo: Abrir biscoito

- **Ator primário:** USER
- **Pré-condições:** login; frases ativas (senão CA-03)
- **Fluxo básico:** clicar → API valida elegibilidade do dia → sorteia → exibe diálogo → marca uso do dia
- **Alternativos:** já usado hoje → botão desabilitado
- **Exceção:** falha API → `showError` / erro HTTP
- **Pós-condições:** registro de uso do dia; frase exibida

### Fluxo: Me recoloquei

- **Ator primário:** USER
- **Pré-condições:** login
- **Fluxo básico:** abrir diálogo → escolher informar ou não → (opcional) preencher empresa/cargo/setor → confirmar → celebrar → persistir `REALOCATED` + evento emprego
- **Alternativos:** “cliquei por engano” fecha sem gravar (como no protótipo)
- **Pós-condições:** usuário realocado; evento de retorno tipo emprego

### Fluxo: Estou empreendendo

- **Ator primário:** USER
- **Pré-condições:** login
- **Fluxo básico:** abrir diálogo → descrever empreendimento → confirmar → celebrar → persistir descrição + evento empreendimento **sem** `REALOCATED`
- **Pós-condições:** evento na métrica; flag de empregado inalterada quanto a `REALOCATED`

### Fluxo: CRUD frases (admin)

- **Ator primário:** ADMIN
- **Fluxo básico:** menu → listagem → criar/editar → salvar ativa/inativa

## 11. Exceções e erros de negócio

| Situação | Comportamento esperado | Mensagem / código |
|----------|------------------------|-------------------|
| Segundo biscoito no mesmo dia | Recusa | 409 ou 400 com mensagem clara |
| Sem frases ativas | Recusa | 404/400 + UI “indisponível” |
| Empreendimento sem texto | Validação UI + API | Campo obrigatório |
| USER tenta CRUD frases | Bloqueio | 403 |
| Não autenticado | Bloqueio | 401 |

## 12. Dados de negócio

| Entidade | Atributos críticos | Regras / validade |
|----------|--------------------|-------------------|
| Frase do biscoito | texto, situação (ativa/inativa), id | Texto obrigatório; só ativas no sorteio |
| Uso diário do biscoito | usuário, data do dia, frase sorteada (opcional auditoria) | Único por usuário+dia |
| Declaração de emprego | empresa?, cargo?, setor?, flag “não informar”, usuário, data | Pode omitir detalhes; marca realocado |
| Declaração de empreendimento | descrição, usuário, data | Descrição obrigatória; não marca realocado |
| Evento de retorno | tipo (emprego \| empreendimento), usuário, data | Ambos contam na métrica mensal |
| Usuário | `realocated` | Só emprego altera para `REALOCATED` nesta feature |

## 13. Integrações

| Sistema | Direção | Objetivo | Dados |
|---------|---------|----------|-------|
| preparame-platform ↔ prepara-me-backend | Bi | UI e persistência | Frases, sorteio, declarações |
| Relatórios / NPS dashboard (existentes) | In | Métrica mensal | Eventos de retorno (emprego + empreendimento) |

## 14. Pontos de investigação técnica (para o analista)

| Área | O que investigar | Onde provavelmente está |
|------|-------------------|--------------------------|
| Flag e log atuais | Como `REALOCATED` e `users_realocated_logs` são gravados hoje | `User.ts`, `RealocateCompanyEmployeeUseCase`, `UsersRealocatedLogRepository` |
| Contagem no RH | Onde o % de realocados é calculado e se usa só a flag | `NPSSurveyAnswersUseCase`, `UsersReport` |
| Placeholder biscoito | Onde reativar UI | `ExternalUserWelcomeCard*.vue` |
| Padrão CRUD admin | Espelhar materials/products | `materials/*`, `menuConfig.js` ADMIN |
| Menu USER | Já alinhado; evitar regressão | `menuConfig.js` USER, entrega passos |

## 15. Rastreabilidade

| User story | RFs | RNs | Critérios |
|------------|-----|-----|-----------|
| US-01 | RF-01..03, RF-07 | RN-01..04, RN-10 | CA-01..03 |
| US-02 | RF-01, RF-05, RF-07, RF-08 | RN-05, RN-06, RN-08, RN-10 | CA-04, CA-05 |
| US-03 | RF-01, RF-06, RF-07, RF-08 | RN-07, RN-08, RN-10 | CA-06, CA-07 |
| US-04 | RF-04, RF-09 | RN-02, RN-03, RN-09 | CA-08, CA-09 |

## 16. Cenários de validação (pós-review)

| ID | Cenário | Entrada | Resultado esperado | RN/RF |
|----|---------|---------|--------------------|-------|
| VAL-01 | Primeiro biscoito do dia | USER + frases ativas | Frase exibida; segundo bloqueado | RN-01 |
| VAL-02 | Frase inativa | Só inativas / mistura | Inativa nunca sorteada | RN-02, RN-03 |
| VAL-03 | Emprego com dados | empresa/cargo/setor | `REALOCATED` + evento emprego | RN-05 |
| VAL-04 | Emprego sem informar | opção não informar | `REALOCATED` + evento sem detalhes | RN-06 |
| VAL-05 | Empreender | descrição | sem `REALOCATED`; métrica conta | RN-07, RN-08 |
| VAL-06 | Admin CRUD | criar/inativar | listagem e elegibilidade ok | RN-09 |

## 17. Assumptions e perguntas abertas

| ID | Tipo | Texto | Impacto |
|----|------|-------|---------|
| A-01 | assumption | “Dia civil” = timezone do servidor da API, documentado no ARCH | Médio |
| A-02 | assumption | Pode haver mais de uma declaração ao longo do tempo; MVP grava novo evento; flag `realocated` permanece `REALOCATED` após primeiro emprego | Médio |
| A-03 | assumption | “Cliquei por engano” no diálogo de recolocação não grava nada | Baixo |
| A-04 | assumption | Extensão do log/evento existente (ou tabela irmã) é preferível a misturar empreendimento na flag `realocated` | Alto |
| Q-01 | pergunta | Se o usuário já é `REALOCATED` e clica de novo em Me Recoloquei: atualizar dados/evento ou bloquear? (assumption: permitir novo evento e atualizar dados opcionais) | Médio |

## 18. Histórico de revisão

| Versão | Data | Autor | Mudança |
|--------|------|-------|---------|
| 0.1 | 2026-11-29 | Entrega autônoma | Rascunho a partir do Resumo da Descoberta |
