# SPEC-1 — Visão do ex-colaborador: padrão visual, clareza e praticidade

## 1. Identificação

| Campo | Valor |
|---|---|
| Tipo | **feat** (apenas apresentação: layout, rótulos e navegação; nenhuma função muda) |
| Título | Nova visão do ex-colaborador (perfil `USER`) |
| Código / versão | SPEC-1 / v0.1 |
| Branch | `feat/visao-usuarios-ex-colaborador` (aberta a partir de `feat/menu-colapsavel-plataforma`, porque `main` ainda não tem o menu lateral colapsável que esta entrega usa) |
| Objetivo | Tornar a área logada do ex-colaborador visualmente padronizada, clara no que oferece e mais prática de navegar, sem alterar nenhuma funcionalidade |
| Solicitante | Dono do produto Prepara.me |
| Atores | Ex-colaborador (`USER`). Os perfis `ADMIN` e `SPECIALIST` também acessam `/profile`, então a tela de perfil precisa funcionar para eles sem quebrar |
| Prioridade | MVP completo (uma entrega) |
| Status | rascunho |
| Data | 2026-11-22 |

## 2. Contexto e problema

- **Situação atual.** O ex-colaborador entra em `/platform`, vê um painel de cards e um menu lateral de 2 itens. As telas foram feitas em momentos diferentes e não seguem o mesmo padrão: raios de borda de 5px, 15px e padrão do Quasar; seis cores diferentes nos avisos da coluna esquerda; três famílias de fonte; botões com cores e estilos distintos; rótulos ora em CAIXA ALTA, ora normais.
- **Dor.** (1) o layout incomoda; (2) falta padrão entre telas; (3) falta clareza no que está disponibilizado (a pesquisa aparece 3 vezes, "Meus Pedidos" mostra `CREATED`/`PAID`, a agenda vazia não diz nada, não existe link para o perfil); (4) o ex-colaborador acha pouco prático (para ir a qualquer lugar precisa voltar ao painel; o menu só tem Simulador e Pedidos).
- **Por que agora.** A visão do RH (`DashBoardAnswers.vue`) foi redesenhada e agora é o padrão de qualidade percebido; o ex-colaborador é o perfil mais numeroso e o mais afetado.
- **Restrições.** Nenhuma funcionalidade pode mudar: rotas, endpoints, chaves de `localStorage`, regras de exibição por plano/patrocínio/pesquisa e guards permanecem. O backend não está neste repositório.

## 3. Objetivos e métrica de sucesso

| Objetivo | Como medir (negócio) |
|---|---|
| Aparência única entre as telas do ex-colaborador | Revisão visual: todas as telas em escopo usam o mesmo cartão, mesma escala de títulos, mesma fonte e as mesmas cores de estado |
| Clareza | Nenhum status técnico em inglês visível; pesquisa com 1 ponto de convite na home (mais o pop-up já existente); agenda vazia com mensagem |
| Praticidade | A partir de qualquer tela, chegar a Início, Simulador, Pedidos, Serviços e Perfil em **1 clique** no desktop |
| Sem regressão | Todos os destinos e condições de exibição atuais continuam iguais (VAL-01 a VAL-06) |

## 4. Escopo

### 4.1 Em escopo
- Painel inicial `HomeUser` e seus cards (`externalUser/*`, `user/UserCard`, `templates/Schedule`, `EventSchedule`).
- Menu lateral do `USER` e cabeçalho (`Toolbar`, `ToolbarMobile`) para esse perfil.
- Tela `/profile` (hoje vazia) e o link para ela.
- Tela "Meus Pedidos" (`Orders.vue`) e telas de simulador/pesquisa apenas nos itens de padrão visual.
- Documento do padrão visual ("Padrão Prepara.me — cartão") para ser reaproveitado pelos outros perfis depois.

### 4.2 Fora de escopo (cada item com motivo)
- Perfis Admin, Especialista e RH: foram adiados para uma próxima entrega; o RH só é referência.
- Mudar regras de exibição (plano de aposentadoria, patrocínio, produto agendável): são regras de negócio, não de apresentação.
- Texto de marketing do card de pesquisa ("estudo do 3º trimestre, mais de 500 respostas"): é conteúdo de negócio que só o dono do produto pode atualizar; fica como está (Q-02).
- Motivo do botão "Ir para reunião" desabilitado: exige conhecer a regra de habilitação; não será alterado (Q-03).
- Refatorar duplicação desktop/mobile (`Toolbar`/`ToolbarMobile`, `WelcomeCard`/`WelcomeCardMobile`): não é pedido e aumenta o risco; ambos recebem o mesmo padrão visual.
- Corrigir `Platform.vue` (chamada a `refreshToken` sem import) e userIds fixos no `UserCard`: defeitos sem relação com layout; registrados em Riscos.
- Novas funções, rotas novas, novos endpoints.

### 4.3 Premissas e dependências
- Premissas: Vue 2.6 + Quasar 1, Options API, sem TypeScript. Sem workbook `.ai/`; o padrão deriva da visão do RH.
- Observabilidade: N/A (frontend Vue; não é projeto Node de serviço).
- Dependências: menu colapsável (`SideNavMenu.vue`, `menuConfig.js`) já presente nesta branch.

## 5. Glossário

| Termo | Definição |
|---|---|
| Ex-colaborador | Perfil `USER`: pessoa desligada da empresa, usuária do programa de recolocação |
| Cartão | Bloco branco com título que agrupa um assunto no painel |
| Lista de ações | Cartão que reúne os avisos e atalhos que hoje aparecem como faixas coloridas soltas no `UserCard` |
| Padrão Prepara.me | Conjunto único de medidas e cores de cartões, títulos, botões e estados definido nesta SPEC |
| Plano de aposentadoria | Condição que oculta pesquisa e simplifica boas-vindas (ver `docs/09-gestao-operacional/usuarios-e-perfis.md`) |

## 6. Regras de negócio (RN)

| ID | Regra | Obrigatória |
|---|---|---|
| RN-01 | Nenhuma rota, endpoint, chave de `localStorage`, guard ou evento existente é alterado | Sim |
| RN-02 | Toda condição de exibição existente (pesquisa respondida, plano de aposentadoria, produto agendável, patrocínio, alerta trabalhista) continua exatamente igual | Sim |
| RN-03 | Cada atalho, aviso ou cartão que existe hoje continua levando ao mesmo destino, exceto os duplicados/mortos listados em RN-06 | Sim |
| RN-04 | O padrão visual vale para todas as telas em escopo: cartão (fundo branco, raio 5px, padding 20px, sombra `0 4px 4px rgba(0,0,0,.25)`, espaçamento 20px), título de cartão 24px peso 700 em `$secondary`, fonte única Nunito, botões primários `color="secondary"` do Quasar, sem cores em hexadecimal solto | Sim |
| RN-05 | Cores de estado são semânticas e únicas: pendente/ação = `$accent`; concluído = `$primary`; neutro/informação = `$secondary`; erro/expirado = `$negative` | Sim |
| RN-06 | A pesquisa "Avalie sua antiga empresa" tem um único ponto de convite na home (cartão `ExternalSurvey`) mais o pop-up já existente; o aviso equivalente na lista de ações sai. O aviso do simulador na lista de ações, que nunca aparece hoje, e os componentes não importados saem | Sim |
| RN-07 | Textos visíveis em português, sentence case (sem CAIXA ALTA corrida) e sem erros de digitação conhecidos ("destualizado", "Curriculo", "responde-la") | Sim |
| RN-08 | Status de pedido tem rótulo em português: `CREATED` = "Aguardando pagamento", `PAID` = "Pago", `EXPIRED` = "Expirado", `RESCUED` = "Resgatado" (Q-01); o valor técnico não muda | Sim |
| RN-09 | `/profile` é somente leitura e usa apenas dados já gravados no navegador no login; campo ausente ou com texto "null"/"undefined" não é exibido | Sim |

## 7. Requisitos funcionais (RF)

| ID | Requisito | MoSCoW | RN |
|---|---|---|---|
| RF-01 | Aplicar o Padrão Prepara.me aos cartões do painel: boas-vindas, agenda, pesquisa, simulador + perguntas frequentes, currículo + LinkedIn | Must | RN-04, RN-05 |
| RF-02 | Reorganizar os avisos do `UserCard` em uma "lista de ações" única, com itens padronizados (ícone, título, descrição curta, estado), mantendo ordem, condições e destinos | Must | RN-02, RN-03, RN-05 |
| RF-03 | Remover da lista de ações o aviso duplicado da pesquisa e o aviso morto do simulador | Must | RN-06 |
| RF-04 | Menu lateral do `USER` com 5 itens: Início (`/platform`), Simulador de entrevistas (`interviewSimulatorPresentation`), Meus pedidos (`orders`), Conhecer serviços (`ProductList`), Meu perfil (`profile`) | Must | RN-01, RN-03 |
| RF-05 | Título "Prepara.me" do cabeçalho vira link para `/platform`, em `Toolbar` e `ToolbarMobile` | Must | RN-01 |
| RF-06 | Dropdown "Perfil" do cabeçalho ganha o item "Meu perfil" que abre `/profile` | Must | RN-01 |
| RF-07 | Avatar do cabeçalho mostra as iniciais do nome quando não há imagem válida (ausente, "null" ou "undefined") | Should | RN-09 |
| RF-08 | `/profile` exibe, em um cartão no padrão, avatar/iniciais, nome, e-mail, empresa patrocinadora, "Cliente desde" e "Kit expira em" quando houver | Must | RN-09 |
| RF-09 | "Meus pedidos" no padrão visual, com status em português, mesmo botão "Pagar" e mesma regra de habilitação | Must | RN-08 |
| RF-10 | Agenda vazia mostra a mensagem "Você não tem compromissos agendados." | Should | RN-07 |
| RF-11 | Calendário de mentorias coletivas ganha botão "Voltar ao painel" que restaura o painel (`showMentoringCalendar = false`) | Could | RN-01 |
| RF-12 | Remover o `Toolbar` duplicado dentro de `UpdateMentoring`, se confirmado na leitura de código | Could | RN-04 |
| RF-13 | Corrigir os textos com erro de digitação e padronizar rótulos para sentence case | Should | RN-07 |
| RF-14 | Gravar o "Padrão Prepara.me" em `docs/desenvolvimento/` para reuso pelos demais perfis | Must | RN-04 |
| RF-15 | Remover componentes não importados da visão do ex-colaborador (`OrdersList`, `OrderBanner`, `EventScheduleMobile`) e o `IndividualMentorshipCard` com `v-if="false"`, apenas se a busca confirmar que nada os usa | Could | RN-06 |

## 8. Requisitos não funcionais (RNF)

| ID | Categoria | Requisito | Critério |
|---|---|---|---|
| RNF-01 | Usabilidade | Telas em escopo sem rolagem horizontal | Larguras 360px, 768px, 1280px sem barra horizontal |
| RNF-02 | Consistência | Estilo centralizado em um único arquivo SCSS de tokens/classes | Nenhum hexadecimal de cor novo fora da paleta em `quasar.variables.scss`; cartões usam a mesma classe |
| RNF-03 | Isolamento | CSS novo com `scoped` ou prefixo exclusivo | Sem estilos globais novos que afetem Admin, Especialista ou RH |
| RNF-04 | Qualidade | `yarn lint` sem erro nos arquivos alterados | Saída do lint sem erros |
| RNF-05 | Acessibilidade | Itens do menu e links com texto legível e foco visível | Contraste mínimo 4,5:1 para texto de corpo sobre branco |

## 9. User stories e critérios de aceite

### US-01 — Painel claro e padronizado
**Como** ex-colaborador, **quero** um painel com aparência única, **para** entender o que está disponível sem esforço.

| ID | Critério | RF / RN |
|---|---|---|
| CA-01 | **Dado** que entro em `/platform` **Quando** o painel carrega **Então** todos os cartões têm o mesmo fundo, raio, sombra, espaçamento e escala de títulos | RF-01, RN-04 |
| CA-02 | **Dado** que tenho produto agendável, pesquisa pendente e patrocinador **Quando** vejo a lista de ações **Então** vejo os mesmos itens de hoje na mesma ordem, com mesma condição e mesmo destino, sem o aviso de pesquisa duplicado | RF-02, RF-03, RN-02, RN-03, RN-06 |
| CA-03 | **Dado** que estou em plano de aposentadoria **Quando** o painel carrega **Então** não vejo pesquisa nem pop-up de pesquisa (como hoje) | RN-02 |
| CA-04 | **Dado** que não tenho compromissos **Quando** vejo "Minha agenda" **Então** aparece "Você não tem compromissos agendados." | RF-10 |

### US-02 — Navegar com poucos cliques
**Como** ex-colaborador, **quero** chegar às áreas principais direto do menu, **para** não voltar ao painel a cada passo.

| ID | Critério | RF / RN |
|---|---|---|
| CA-05 | **Dado** que estou no desktop **Quando** clico no ícone/nome de Início, Simulador, Pedidos, Serviços ou Perfil **Então** chego à tela em 1 clique | RF-04 |
| CA-06 | **Dado** que estou em qualquer tela **Quando** clico em "Prepara.me" no cabeçalho **Então** vou ao painel | RF-05 |
| CA-07 | **Dado** que abro o dropdown "Perfil" **Quando** clico em "Meu perfil" **Então** abre `/profile` | RF-06 |
| CA-08 | **Dado** que estou no celular **Quando** abro o menu **Então** vejo os mesmos 5 itens e o menu fecha após escolher | RF-04 |

### US-03 — Meus dados e meus pedidos
**Como** ex-colaborador, **quero** ver meus dados e entender o status dos meus pedidos.

| ID | Critério | RF / RN |
|---|---|---|
| CA-09 | **Dado** que abro `/profile` **Quando** a tela carrega **Então** vejo nome, e-mail e, se existirem, empresa, "Cliente desde" e "Kit expira em"; nenhum campo mostra "null" | RF-08, RN-09 |
| CA-10 | **Dado** que não tenho foto **Quando** o avatar é exibido **Então** vejo minhas iniciais | RF-07 |
| CA-11 | **Dado** pedidos com status `CREATED`, `PAID`, `EXPIRED`, `RESCUED` **Quando** abro "Meus pedidos" **Então** vejo os rótulos em português e o botão "Pagar" habilitado só em `CREATED` | RF-09, RN-08 |

## 10. Fluxos principais

### Fluxo: entrar e navegar
- **Ator:** ex-colaborador autenticado.
- **Pré-condições:** token válido; `userType = USER`.
- **Fluxo básico:** 1) entra em `/platform`; 2) vê boas-vindas, lista de ações, agenda, pesquisa (se pendente), simulador, serviços de currículo/LinkedIn; 3) usa o menu para ir a Simulador, Pedidos, Serviços ou Perfil; 4) volta ao painel por Início ou pelo título "Prepara.me".
- **Alternativos:** plano de aposentadoria (sem pesquisa, boas-vindas simplificada); patrocínio (logo e nome da empresa); calendário de mentorias coletivas ativo (RF-11).
- **Exceção:** sem sessão → login (guard existente, inalterado).
- **Pós-condição:** nenhum dado do usuário é alterado.

## 11. Exceções e erros de negócio

| Situação | Comportamento | Mensagem |
|---|---|---|
| Avatar ausente/inválido | Iniciais do nome | — |
| Campo de perfil ausente | Campo não aparece | — |
| Sem compromissos | Mensagem na agenda | "Você não tem compromissos agendados." |
| Sem pedidos | Cartão sem lista (comportamento atual) | — |
| Erros de API | `showError()` existente (inalterado) | existente |

## 12. Dados de negócio
Sem entidade nova. `/profile` lê do navegador, gravados em `src/store/modules/users.js` no login: `userName`, `userEmail`, `userAvatarUrl`, `createdAt`, `expiresDate`, `companyNameSignIn`.

## 13. Integrações
N/A: nenhuma chamada nova. As existentes (`users/:id`, `users/products`, `companies/employees`, `specialists/schedule`, `mentoring/*`, `clicks`, `orders`) permanecem intactas.

## 14. Pontos de investigação técnica

| Área | O que investigar | Onde provavelmente está |
|---|---|---|
| Home | Confirmar que `OrdersList`, `OrderBanner`, `EventScheduleMobile` e `IndividualMentorshipCard` não são usados em outro lugar | `src/` (busca por import) |
| Estilos | Onde ficam as classes `.bg-prepara-me-pink` redefinida com `!important`; quem depende dela fora do `USER` | `EventSchedule.vue`, `app.scss` |
| Simulador | Estilo da apresentação e do simulador (raio 5px, gradiente próprio) | `components/site/kitProPage/Presentation.vue`, `interviewSimulator/*` |
| Pedidos | Onde `order.status` é usado além do rótulo | `Orders.vue` |
| UpdateMentoring | Confirmar o `Toolbar` interno duplicado e quem acessa a tela (ADMIN/USER) | `components/platform/updateProduct/*`, `mentoring.route.js` |
| Menu | Efeito de adicionar itens no modo mini (tooltip, tamanho) | `SideNavMenu.vue`, `menuConfig.js` |
| Perfil | Rota `/profile` aceita ADMIN, USER, SPECIALIST; garantir exibição correta para todos | `users.route.js`, `UserProfile.vue` |

## 15. Rastreabilidade

| US | RF | RN | CA |
|---|---|---|---|
| US-01 | RF-01, 02, 03, 10, 13, 15 | RN-02, 03, 04, 05, 06, 07 | CA-01 a CA-04 |
| US-02 | RF-04, 05, 06, 11 | RN-01, RN-03 | CA-05 a CA-08 |
| US-03 | RF-07, 08, 09 | RN-08, RN-09 | CA-09 a CA-11 |
| Transversal | RF-12, RF-14 | RN-01, RN-04 | VAL-01 a VAL-06 |

## 16. Cenários de validação

| ID | Cenário | Entrada | Resultado esperado | RN/RF |
|---|---|---|---|---|
| VAL-01 | Usuário patrocinado com produto agendável e pesquisa pendente | login `USER` | Lista de ações com os mesmos itens/ordem/destinos de antes, sem aviso de pesquisa duplicado | RN-02, RN-03, RN-06 |
| VAL-02 | Plano de aposentadoria | login `USER` com plano | Sem pesquisa, sem pop-up, boas-vindas simplificada | RN-02 |
| VAL-03 | Menu desktop e mobile | clicar cada item | 5 destinos corretos; no mobile o menu fecha | RF-04 |
| VAL-04 | `/profile` com e sem foto/empresa | perfis com dados parciais | Campos ausentes somem; iniciais no avatar; sem "null" | RN-09, RF-07 |
| VAL-05 | Status de pedido | pedidos nos 4 status | Rótulos em português; "Pagar" só em `CREATED` | RN-08 |
| VAL-06 | Admin, Especialista e RH | login em cada perfil | Telas e menus idênticos aos de hoje (exceto `/profile` acessível a ADMIN/SPECIALIST) | RN-01, RNF-03 |

## 17. Assumptions e perguntas abertas

| ID | Tipo | Texto | Impacto se errado |
|---|---|---|---|
| Q-01 | pergunta | Significado de pedido `RESCUED` ("Resgatado"?) não está no código | Baixo: só o rótulo |
| Q-02 | pergunta | Texto "3º trimestre, mais de 500 respostas" está desatualizado? Fica como está até o dono do produto informar | Baixo |
| Q-03 | pergunta | Regra do botão "Ir para reunião" desabilitado: fica sem explicação nesta entrega | Baixo |
| A-01 | assumption | Escala de título 24px (RH usa 32px em dashboard de dados) e fonte única Nunito: o painel tem mais cartões de texto e precisa funcionar em mobile | Médio: ajuste visual no mock |
| A-02 | assumption | "Conhecer serviços" no menu leva a `/ProductList` (destino que o `UserCard` já usa) | Baixo |
| A-03 | assumption | Itens "Agenda" e "Pesquisa" não entram no menu: Agenda não tem rota própria e Pesquisa só deve aparecer quando pendente (regra que o menu estático não conhece) | Médio |

## 18. Histórico de revisão

| Versão | Data | Autor | Mudança |
|---|---|---|---|
| 0.1 | 2026-11-22 | Agente (entrega autônoma) | Rascunho inicial |
