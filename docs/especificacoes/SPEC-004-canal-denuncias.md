# SPEC-004 — Canal de Denúncias (PRE-7 + PRE-8)

## 1. Identificação do documento

| Campo | Valor |
|-------|-------|
| Tipo | **feat** |
| Título | Canal de Denúncias: registro do usuário, gestão Admin, categorias e relatório do RH |
| Código / versão | SPEC-004 / v0.1 |
| Branch | `feat/canal-denuncias` (front e backend) |
| Arquitetura | [ARCH-004](../arquitetura/ARCH-004-canal-denuncias.md) |
| Review de código | [REVIEW-004](REVIEW-004-resultado.md) |
| Aceite | [VAL-004](VAL-004-resultado.md) — VAL-01..10 passaram |
| Testes automáticos | [TEST-004](TEST-004-resultado.md) |
| Review de testes | [REVIEW-TESTES-004](REVIEW-TESTES-004-resultado.md) — débitos de cobertura aceitos ao seguir para documentação |
| Objetivo (1-2 frases) | Permitir que o ex-colaborador vinculado a uma empresa registre problemas com descrição e categoria, acompanhe a própria lista e marque resolvido com data. O Admin gere categorias e registros; o RH vê só totais por categoria, com mínimo de amostra. |
| Solicitante / stakeholders | Produto Prepara.me; Admin da plataforma; RH da empresa; ex-colaborador |
| Atores / personas | USER (ex-colaborador), ADMIN (plataforma), COMPANY_ADMIN (RH da empresa) |
| Prioridade | MVP |
| Status | verificado |
| Data | 2026-12-22 |

## 2. Contexto e problema (BRD)

- **Situação atual:** o menu do ex-colaborador já mostra “Canal de Denúncia” como Em breve, sem página. O Painel Executivo do RH e o menu da empresa mostram “Gestão de Conflitos” e “Canal de Denúncias” também Em breve. Não há tabela, rota nem tela de denúncia ou conflito. “Dúvidas sobre a Rescisão” só registra um pedido único de contato (`laborRiskAlert`) e não serve como lista de problemas.
- **Dor / oportunidade:** o ex-colaborador precisa relatar problemas com a empresa sem que o RH leia o texto ou saiba quem escreveu. A Prepara.me precisa de um canal único, com categorias e auditoria da resolução. O RH precisa de volume por categoria, sem o conteúdo.
- **Por que agora:** os cards do Painel Executivo (PRE-6) dependem desse canal. PRE-7 e PRE-8 estavam só registrados. O produto unificou os dois num único canal.
- **Restrições de negócio:** anônimo para a empresa, não para a Prepara.me. Só USER com empresa registra. Só o autor marca resolvido. Categorias globais. RH só vê categoria com pelo menos 5 registros da própria empresa. Stack atual: Vue 2 + Quasar 1 e API Node existente. Não misturar com o pedido de contato da rescisão.

O protótipo de referência das três visões está em `docs/entregas/pre-7-pre-8-denuncias/mocks/mock-canal-denuncias.html`. A análise de origem está em `docs/entregas/pre-7-pre-8-denuncias/ANALISE-pre-7-pre-8.md`.

## 3. Objetivos e métrica de sucesso

| Objetivo | Como medir (negócio) |
|----------|----------------------|
| USER com empresa registra e acompanha problemas | Aceite: cria com categoria e descrição; vê só os próprios; resolve com data |
| Empresa não acessa o conteúdo | Aceite: RH não vê texto, autor nem lista; API do RH não devolve esses campos |
| Admin opera o canal | Aceite: cadastra categoria global; lista registros com autor e empresa |
| RH vê volume seguro | Aceite: categoria com 4 registros da empresa não aparece; com 5 aparece só o total |

ROI numérico: N/A — ainda não estimado.

## 4. Escopo

### 4.1 Em escopo

- Página USER do Canal de Denúncia: listar os próprios registros, criar, abrir e marcar resolvido.
- Bloqueio de USER sem empresa.
- Cadastro Admin de categorias globais: criar, listar, ativar e desativar.
- Painel Admin de registros: listar e abrir, com autor, empresa, categoria, descrição, status e datas.
- Relatório COMPANY_ADMIN por categoria, só da própria empresa, só se a categoria tiver pelo menos 5 registros.
- Tirar o Em breve do menu USER “Canal de Denúncia” e apontar para a página nova.
- No menu e nos cards do RH ligados a conflito/denúncia, abrir o relatório agregado, sem texto e sem autor.
- Persistência no backend, com autorização por perfil e por dono do registro.
- Datas de criação e de resolução para auditoria.

### 4.2 Fora de escopo

- RH abrir o painel Admin ou o texto da denúncia: a regra de negócio proíbe a empresa de acessar o conteúdo.
- Admin marcar resolvido: só o autor encerra, para a data refletir a declaração de quem registrou.
- USER sem empresa (B2C): o registro precisa de empresa para o recorte do RH e para o anonimato perante ela.
- Especialista: não participa deste canal.
- Chat, anexo, mediação, protocolo externo ou prazo legal: não foram pedidos neste MVP.
- Unificar com “Dúvidas sobre a Rescisão” / `laborRiskAlert`: é outro fluxo, de pedido de contato.
- Métrica PRE-13 como card próprio do Painel Executivo, além do relatório por categoria: fica para fatia seguinte, para não misturar o card executivo com o canal. **Atualização (28/12/2026):** entregue depois, no card "Conflitos resolvidos / total", que soma só as categorias com 5 ou mais registros do relatório.
- Introduzir hub Clamed, procedimento SC, `@clamed/logger` ou `light-node-metrics`: o produto autentica com o token próprio e ainda não usa essa stack.

### 4.3 Premissas e dependências

- Premissas: um canal só cobre conflito e denúncia. Categorias ativas aparecem no formulário do USER. Categoria inativa não recebe registro novo; registros antigos permanecem. O mínimo de 5 vale por categoria e por empresa. Resolução é irreversível neste MVP.
- Dependências: login e perfis atuais; vínculo USER–empresa já existente; menus USER e COMPANY_ADMIN; Painel Executivo RH.
- Observabilidade: o backend atual não usa `@clamed/logger` nem `light-node-metrics`. Esta feat segue o padrão atual (`AppError` e logs existentes) e não introduz stack nova.
- Base de código: a branch `feat/canal-denuncias` nasceu da linha do menu USER. O Painel Executivo RH está em `github/main` e precisa entrar na implementação, senão os cards do RH não existem nesta linha.
- Protótipo: `docs/entregas/pre-7-pre-8-denuncias/mocks/mock-canal-denuncias.html`.

## 5. Glossário

| Termo | Definição de negócio |
|-------|----------------------|
| Canal de Denúncias | Canal único em que o ex-colaborador registra problemas com a empresa |
| Registro | Um problema descrito pelo USER, com categoria, status e datas |
| Categoria | Classificação global cadastrada pelo Admin |
| Resolvido | Estado marcado só pelo autor, com data gravada |
| Relatório por categoria | Visão do RH com totais, sem texto e sem autor |
| Mínimo de amostra | 5 registros da mesma empresa na mesma categoria; abaixo disso o RH não vê a linha |
| Anônimo para a empresa | RH não vê autor nem descrição; o sistema e o Admin sabem quem registrou |

## 6. Regras de negócio (RN)

| ID | Regra | Obrigatória? |
|----|-------|--------------|
| RN-01 | Só USER autenticado e vinculado a uma empresa cria registro. Sem empresa, o canal informa o bloqueio e não grava. | Sim |
| RN-02 | Todo registro tem categoria ativa e descrição não vazia. | Sim |
| RN-03 | O USER vê somente os próprios registros. | Sim |
| RN-04 | Só o autor marca o próprio registro como resolvido. A data da resolução é gravada e não se apaga neste MVP. | Sim |
| RN-05 | Registro resolvido não volta a aberto neste MVP. | Sim |
| RN-06 | O RH (COMPANY_ADMIN) não recebe descrição, autor, nem lista de registros. | Sim |
| RN-07 | O RH vê uma categoria somente se essa categoria tiver pelo menos 5 registros da empresa do login. | Sim |
| RN-08 | O relatório do RH é só da empresa do login. | Sim |
| RN-09 | Categorias são globais da plataforma. Só ADMIN cria, edita nome e ativa/desativa. | Sim |
| RN-10 | Categoria inativa não aparece para novo registro. | Sim |
| RN-11 | ADMIN lista e abre qualquer registro, inclusive autor e descrição, porque a operação da Prepara.me precisa auditar o canal. | Sim |
| RN-12 | ADMIN não marca registro como resolvido. | Sim |
| RN-13 | O menu USER “Canal de Denúncia” deixa de ser Em breve e abre a página do canal. | Sim |
| RN-14 | Menu e cards do RH de conflito/denúncia abrem o relatório por categoria, não o painel Admin. | Sim |
| RN-15 | Especialista não acessa o canal. | Sim |

## 7. Requisitos funcionais (RF / FRD)

| ID | Requisito | Prioridade (MoSCoW) | RNs relacionados |
|----|-----------|---------------------|------------------|
| RF-01 | O sistema deve permitir ao USER com empresa criar registro com categoria ativa e descrição. | Must | RN-01, RN-02, RN-10 |
| RF-02 | O sistema deve listar ao USER somente os próprios registros, com categoria, descrição, status e datas. | Must | RN-03 |
| RF-03 | O sistema deve permitir ao autor marcar o próprio registro aberto como resolvido e gravar a data. | Must | RN-04, RN-05 |
| RF-04 | O sistema deve impedir USER sem empresa de criar ou listar registros do canal. | Must | RN-01 |
| RF-05 | O sistema deve permitir ao ADMIN criar, listar, ativar e desativar categorias globais. | Must | RN-09, RN-10 |
| RF-06 | O sistema deve permitir ao ADMIN listar e abrir registros com autor, empresa, categoria, descrição, status e datas. | Must | RN-11, RN-12 |
| RF-07 | O sistema deve mostrar ao COMPANY_ADMIN o relatório por categoria da própria empresa, só com totais, e só das categorias com pelo menos 5 registros. | Must | RN-06, RN-07, RN-08 |
| RF-08 | O sistema deve recusar a COMPANY_ADMIN e a USER qualquer leitura de registro de outra pessoa, salvo o ADMIN no RF-06. | Must | RN-03, RN-06 |
| RF-09 | O menu USER deve abrir o Canal de Denúncia. | Must | RN-13 |
| RF-10 | O menu e os cards RH de conflito/denúncia devem abrir o relatório por categoria. | Must | RN-14 |
| RF-11 | O sistema deve recusar acesso de SPECIALIST às rotas e telas do canal. | Must | RN-15 |

## 8. Requisitos não funcionais (RNF)

| ID | Categoria | Requisito | Critério / métrica |
|----|-----------|-----------|--------------------|
| RNF-01 | Acesso | Toda rota nova do canal exige o token já usado pela plataforma. Sem token ou token inválido: 401. | Chamada sem `Authorization` não devolve dado |
| RNF-02 | Acesso | USER só lê e resolve os próprios registros. Trocar o id na URL não devolve registro de outro USER. | Teste com dois USERs |
| RNF-03 | Acesso | COMPANY_ADMIN só chama o relatório da própria empresa e a resposta não contém descrição nem autor. | Corpo da resposta sem esses campos |
| RNF-04 | Acesso | Rotas de categoria e de gestão de registros: só ADMIN. COMPANY_ADMIN, USER e SPECIALIST recebem recusa. | 403 ou erro de permissão já usado pela API |
| RNF-05 | Acesso | Procedimento SC e hub Clamed: N/A. A API Prepara.me autentica com o token próprio; não há hub nem SC neste produto. | Rotas novas usam `ensuredAuthenticated` e checagem de perfil |
| RNF-06 | SI-1 | Responsável técnico: desenvolvimento Prepara.me. Responsável de negócio: produto Prepara.me. | Nomes registrados nesta spec |
| RNF-07 | SI-1 | Dados: descrição e autor são dado pessoal; categoria, status, datas e totais são dado de negócio. RH recebe só totais. | Relatório RH sem dado pessoal |
| RNF-08 | SI-1 | Integração: só o banco da própria plataforma, leitura e escrita. Sem API externa. | Sem chamada a terceiro |
| RNF-09 | SI-1 | Exposição: a mesma da plataforma logada atual, não um canal público novo. | Sem rota anônima |
| RNF-10 | SI-1 | Perfis: USER cria e resolve os seus; ADMIN gere categorias e lê todos; COMPANY_ADMIN só o relatório agregado; SPECIALIST sem acesso. | Matriz da seção 8 aplicada nas rotas |
| RNF-11 | Auditoria | Criação e resolução guardam data. | Campo de data preenchido na resolução |
| RNF-12 | Privacidade | Log da API não grava descrição nem token. | Revisão de log nas rotas novas |
| RNF-13 | Usabilidade | Telas no padrão Vue 2 + Quasar 1 da área logada. | Aceite visual nas três visões |
| RNF-14 | Observabilidade | Sem logger/métricas novos. | Nenhuma dependência nova de observabilidade |

## 9. User stories e critérios de aceite (Gherkin)

### US-01 — Registrar problema

**Como** ex-colaborador vinculado a uma empresa, **quero** registrar um problema com categoria e descrição, **para** deixar o fato no canal sem expor meu nome à empresa.

| ID | Critério (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-01 | **Dado** USER com empresa e categoria ativa **Quando** envia descrição preenchida **Então** o registro aparece na lista dele como Aberto, com data de criação. | RF-01, RN-01, RN-02 |
| CA-02 | **Dado** USER sem empresa **Quando** abre o canal **Então** vê o bloqueio e nenhum registro é gravado. | RF-04, RN-01 |
| CA-03 | **Dado** descrição vazia **Quando** tenta enviar **Então** o sistema recusa e não grava. | RF-01, RN-02 |

### US-02 — Acompanhar e resolver

**Como** autor do registro, **quero** ver minha lista e marcar resolvido, **para** encerrar o problema com data auditável.

| ID | Critério (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-04 | **Dado** dois USERs com registros **Quando** o primeiro abre o canal **Então** não vê o registro do segundo. | RF-02, RN-03 |
| CA-05 | **Dado** registro aberto do próprio USER **Quando** marca resolvido **Então** o status fica Resolvido e a data da resolução aparece. | RF-03, RN-04 |
| CA-06 | **Dado** registro já resolvido **Quando** o autor abre de novo **Então** não há ação para reabrir. | RF-03, RN-05 |

### US-03 — Categorias e gestão Admin

**Como** Admin da plataforma, **quero** cadastrar categorias e ler os registros, **para** operar o canal.

| ID | Critério (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-07 | **Dado** ADMIN **Quando** cadastra categoria **Então** ela fica disponível para novo registro do USER. | RF-05, RN-09 |
| CA-08 | **Dado** categoria inativa **Quando** o USER abre o formulário **Então** essa categoria não aparece. | RF-05, RN-10 |
| CA-09 | **Dado** ADMIN **Quando** abre um registro **Então** vê autor, empresa, descrição, status e datas, e não vê ação de resolver. | RF-06, RN-11, RN-12 |

### US-04 — Relatório do RH

**Como** RH da empresa, **quero** ver totais por categoria, **para** acompanhar volume sem ler denúncias.

| ID | Critério (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-10 | **Dado** categoria com 5 registros da empresa **Quando** o RH abre o relatório **Então** vê o nome da categoria e os totais, sem texto e sem autor. | RF-07, RN-06, RN-07 |
| CA-11 | **Dado** categoria com 4 registros da empresa **Quando** o RH abre o relatório **Então** essa categoria não aparece. | RF-07, RN-07 |
| CA-12 | **Dado** RH da empresa A **Quando** consulta o relatório **Então** não entram registros da empresa B. | RF-07, RN-08 |
| CA-13 | **Dado** RH **Quando** tenta abrir um registro pelo id **Então** a API recusa e não devolve descrição. | RF-08, RN-06 |

### US-05 — Menus

**Como** USER ou RH, **quero** achar o canal pelo menu, **para** não depender de URL escondida.

| ID | Critério (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-14 | **Dado** USER com empresa **Quando** escolhe Canal de Denúncia **Então** abre a página do canal, sem selo Em breve. | RF-09, RN-13 |
| CA-15 | **Dado** RH **Quando** escolhe o item de conflito ou denúncia **Então** abre o relatório por categoria. | RF-10, RN-14 |

## 10. Fluxos / casos de uso principais

### Fluxo: Registrar problema

- **Ator primário:** USER com empresa
- **Pré-condições:** autenticado; existe ao menos uma categoria ativa
- **Fluxo básico:** abre Canal de Denúncia; escolhe Novo registro; seleciona categoria; escreve a descrição; envia; vê o item na lista como Aberto
- **Fluxos alternativos:** USER sem empresa vê o bloqueio; categoria inativa não aparece
- **Fluxos de exceção:** descrição vazia ou falha da API: nada é gravado e a tela informa o erro
- **Pós-condições:** registro persistido com autor, empresa, categoria, descrição, status aberto e data de criação

### Fluxo: Marcar resolvido

- **Ator primário:** USER autor
- **Pré-condições:** registro próprio em Aberto
- **Fluxo básico:** abre o registro; marca resolvido; vê a data
- **Fluxos alternativos:** registro já resolvido só mostra a data
- **Fluxos de exceção:** outro USER ou o RH tenta resolver: a API recusa
- **Pós-condições:** status resolvido e data gravada

### Fluxo: Relatório do RH

- **Ator primário:** COMPANY_ADMIN
- **Pré-condições:** autenticado como RH da empresa
- **Fluxo básico:** abre o relatório; vê só categorias com 5 ou mais registros da empresa, com totais
- **Fluxos alternativos:** nenhuma categoria atinge o mínimo: a tela informa que não há linha disponível
- **Fluxos de exceção:** tentativa de ler um registro individual: recusa
- **Pós-condições:** nenhum texto nem autor foi mostrado ao RH

## 11. Exceções e erros de negócio

| Situação | Comportamento esperado | Mensagem / código (se houver) |
|----------|------------------------|-------------------------------|
| USER sem empresa | Não grava; informa o bloqueio | Texto de que o canal é só para quem está vinculado a uma empresa |
| Descrição vazia | Não grava | A descrição é obrigatória |
| Sem categoria ativa | Não permite envio | Não há categoria disponível |
| USER tenta ler registro de outro | Recusa | Sem conteúdo do registro |
| RH tenta ler registro individual | Recusa | Sem conteúdo do registro |
| Não ADMIN tenta cadastrar categoria | Recusa | Sem alteração |
| ADMIN tenta resolver | Recusa | Só o autor resolve |
| Falha da API | Mantém a tela; não finge sucesso | `showError` no padrão da plataforma |

## 12. Dados de negócio

| Entidade | Atributos críticos | Regras / validade |
|----------|--------------------|-------------------|
| Categoria | id, nome, ativa | Nome obrigatório; só ADMIN altera; inativa não entra em registro novo |
| Registro | id, empresa, autor, categoria, descrição, status, criadoEm, resolvidoEm | Status aberto ou resolvido; resolvidoEm obrigatório se resolvido; autor e empresa gravados no momento do envio |
| Relatório RH | categoria, total, resolvidos, abertos | Só categorias com total ≥ 5 da empresa; sem autor e sem descrição |

## 13. Integrações (se houver)

| Sistema | Direção | Objetivo de negócio | Dados trocados (resumo) |
|---------|---------|---------------------|-------------------------|
| API e banco Prepara.me | Bi | Gravar e ler o canal | Categorias, registros, totais |
| Sistemas externos | N/A | Sem integração externa neste MVP | — |

## 14. Pontos de investigação técnica (para o analista)

| Área | O que investigar | Onde provavelmente está |
|------|-------------------|--------------------------|
| Vínculo USER–empresa | Como saber se o USER tem empresa no login e no backend | `companyId` no front; usuário/funcionário no backend |
| Auth atual | Como as rotas autenticadas recusam perfil | `ensuredAuthenticated`, `ensureAdmin` |
| Menu USER | Item Canal de Denúncia Em breve | `menuConfig.js` da branch do menu USER |
| Menu e cards RH | Itens coming soon de conflito e denúncia | `github/main`: `menuConfig.js`, `DashBoardRhMetrics.vue` |
| Guard de rota | O guard atual não bloqueia perfil indevido | `src/router/index.js` |
| CRUD admin existente | Padrão de lista/cadastro Admin | skills e telas CRUD da plataforma |
| Anonimato NPS | COMPANY_ADMIN hoje ignora anonimato da pesquisa | `NPSSurveyAnswersUseCase.ts` — não copiar esse atalho |

## 15. Rastreabilidade (mínima)

| User story | RFs | RNs | Critérios de aceite |
|------------|-----|-----|---------------------|
| US-01 | RF-01, RF-04 | RN-01, RN-02, RN-10 | CA-01, CA-02, CA-03 |
| US-02 | RF-02, RF-03 | RN-03, RN-04, RN-05 | CA-04, CA-05, CA-06 |
| US-03 | RF-05, RF-06 | RN-09, RN-10, RN-11, RN-12 | CA-07, CA-08, CA-09 |
| US-04 | RF-07, RF-08 | RN-06, RN-07, RN-08 | CA-10, CA-11, CA-12, CA-13 |
| US-05 | RF-09, RF-10, RF-11 | RN-13, RN-14, RN-15 | CA-14, CA-15 |

## 16. Cenários de validação de regra de negócio (fase dedicada pós-review)

| ID | Cenário | Entrada | Resultado esperado | RN/RF |
|----|---------|---------|--------------------|-------|
| VAL-01 | USER com empresa cria registro | Categoria ativa + descrição | Registro aberto na lista do autor | RN-01, RN-02, RF-01 |
| VAL-02 | USER sem empresa | Abre o canal | Bloqueio; nada gravado | RN-01, RF-04 |
| VAL-03 | Isolamento da lista | Dois USERs | Cada um vê só os seus | RN-03, RF-02 |
| VAL-04 | Resolução | Autor marca resolvido | Status resolvido + data | RN-04, RF-03 |
| VAL-05 | RH com 5 registros | Categoria com 5 | Linha com totais, sem texto/autor | RN-06, RN-07, RF-07 |
| VAL-06 | RH com 4 registros | Categoria com 4 | Linha ausente | RN-07, RF-07 |
| VAL-07 | RH de outra empresa | Relatório | Sem dados da outra empresa | RN-08, RF-07 |
| VAL-08 | RH tenta ler registro | Id de registro | Recusa | RN-06, RF-08 |
| VAL-09 | Categoria inativa | Formulário USER | Categoria ausente | RN-10, RF-05 |
| VAL-10 | Admin lê registro | Abre detalhe | Vê autor; não resolve | RN-11, RN-12, RF-06 |

## 17. Assumptions e perguntas abertas

| ID | Tipo (assumption / pergunta) | Texto | Impacto se errado |
|----|------------------------------|-------|-------------------|
| A-01 | assumption | Resolução é irreversível neste MVP. | Médio — se o negócio quiser reabrir, muda RN-05 |
| A-02 | assumption | O mínimo de 5 conta todos os registros da categoria na empresa, abertos e resolvidos. | Alto — muda o que o RH vê |
| A-03 | assumption | Auth continua o token próprio da Prepara.me, sem hub/SC. | Alto — mudaria RNF de acesso |
| A-04 | assumption | A implementação precisa juntar o menu USER desta linha com o Painel RH de `github/main`. | Alto — cards RH não existem só nesta branch |
| Q-01 | pergunta | Nenhuma pergunta de negócio bloqueia o MVP. | — |

## 18. Histórico de revisão

| Versão | Data | Autor | Mudança |
|--------|------|-------|---------|
| 0.1 | 2026-12-22 | Desenvolvimento Prepara.me | Rascunho inicial a partir da análise e do protótipo |
| 0.1 | 2026-12-22 | Desenvolvimento Prepara.me | Status aprovado pelo usuário; próxima fase = arquitetura |
| 0.1 | 2026-12-27 | Desenvolvimento Prepara.me | VAL-01..10 executados; resultado em `VAL-004-resultado.md` |
| 0.1 | 2026-12-27 | Desenvolvimento Prepara.me | Status verificado. Escopo entregue igual ao planejado. REVIEW-TESTES-004: gaps de cobertura corrigidos em 2026-12-28 (TEST-004). |
