# ARCH-002 — Passos da área do ex-colaborador

| Campo | Valor |
|-------|-------|
| Código / versão | ARCH-002 / v1.0 |
| Branch | `feat/passos-area-usuario` |
| SPEC de origem | [SPEC-002-passos-usuario](../especificacoes/SPEC-002-passos-usuario.md) |
| Descoberta | [RESUMO-DESCOBERTA](../entregas/passos-usuario/RESUMO-DESCOBERTA.md) |
| Stack | Vue 2.6 + Quasar 1, Options API, sem TypeScript. Frontend only. |
| Status | rascunho para aprovação da Fase 3 |
| Data | 2026-11-28 |

Este desenho cobre só a fatia 1 da SPEC-002. Não há fase 2 neste ARCH.

Decisões fechadas estão na seção [ADR](#adr), neste arquivo. Não há pasta `.ai/decisions` (repositório legado; a SPEC e a descoberta já registram essa lacuna).

---

## 1. Contexto e objetivos

### Problema

O ex-colaborador (tipo `USER`) entra em `/platform` e o menu lateral lista só “Simulador de entrevistas” e “Meus Pedidos” (`menuByUserType.USER` em `src/components/platform/navMenu/menuConfig.js`). Avaliar a empresa, o calendário de mentorias coletivas, o agendamento por produto e o pedido de contato sobre a rescisão estão em botões da home (`UserCard.vue` + `HomeUser.vue`). Perfil e sair estão no dropdown da toolbar (`Toolbar.vue` / `ToolbarMobile.vue`), não no menu.

O protótipo organiza esses passos num menu único. Seis itens são “Em breve” e não têm jornada no front. Os dados de exemplo do protótipo (vagas restantes, mentores fictícios, fila de dúvidas, documentos para baixar, “Me Recoloquei”) não existem nas chamadas que o front já faz.

### Metas desta entrega

1. O menu USER passa a listar, na ordem da RN-01, os passos do protótipo mais “Meus Pedidos”.
2. Os seis itens da RN-02 aparecem com o texto “Em breve” e não mudam a rota.
3. Onde a ação já tem tela, o item aponta para ela (RF-07).
4. Onde a ação hoje só existe na home, uma página nova reusa a mesma chamada e as mesmas condições de negócio já codificadas (RF-02 a RF-06).
5. A home (`HomeUser`, `UserCard`, calendário, agenda) permanece com os atalhos atuais (RN-09).

### NFR

| ID | Requisito | Implicação de design |
|----|-----------|----------------------|
| RNF-01 | Vue 2, Quasar 1, tokens da área logada | Páginas novas em SFC Options API. Estilo importa `src/css/platform/_visao-usuarios-tokens.scss` no `<style lang="scss">` do componente. Sem paleta do protótipo React. Sem entrada nova em `app.scss` (o próprio partial manda importar só no componente). |
| RNF-02 | Mesmo cabeçalho `authorization` das telas de origem | Toda chamada nova passa por `filterCrud` ou `saveCrud`, que já enviam `authorization: Bearer ${localStorage.token}`. Nenhuma URL absoluta. Base: `baseApiUrl` (`process.env.API`). |
| RNF-03 | “Em breve” legível fora do menu recolhido ao ícone | O texto fica no item quando `isMiniMode` é falso (drawer largo ou overlay aberto). No mini (só ícone) o tooltip do item traz o rótulo e “Em breve”. |

### Restrições que o desenho não atravessa

- Sem endpoint novo, sem coluna nova, sem DDL. Backend fora deste repositório.
- Sem rota para item “Em breve”.
- Sem alteração de menu ADMIN, SPECIALIST ou COMPANY_ADMIN.
- Sem apagar botão, cartão ou diálogo da home.
- Sem trava nova de plano de aposentadoria (ADR-06).
- O guard global de `userTypes` em `src/router/index.js` não nega perfil fora da lista: quando o tipo não entra em `userTypes`, a função cai no `next()` final. Esta entrega não corrige esse guard. As rotas novas declaram `userTypes: ["USER"]` no mesmo formato das rotas existentes, para o dia em que o guard passar a negar. A barreira que hoje funciona é o `beforeEnter` de `src/router/platform/index.js` (sem `token` → `/login`).

---

## 2. Recomendação e alternativas

### Abordagem A — Recomendada: páginas novas finas + menu com item sem rota

Quatro SFCs novos em `src/components/platform/userSteps/`, registrados em `src/router/platform/platform.route.js`. Cada um chama `filterCrud` / `saveCrud` com o mesmo path, o mesmo corpo e o mesmo critério de sucesso da tela de origem. O menu ganha `comingSoon` e `action: "logout"` em `menuConfig.js`. `SideNavMenu.vue` deixa de navegar nesses casos. Sair chama uma função única com a mesma lista de chaves que `Toolbar.logout` já remove.

A home não é refatorada. A regra de data da coletiva e a regra de `scheduled` são copiadas para a página nova (comentário apontando o arquivo de origem), não extraídas num util compartilhado que obrigaria a editar a home.

| Prós | Contras |
|------|---------|
| A home continua observável no VAL-13: nenhum SFC dela muda | A conta da data (+3 h) e a conta de `scheduled` ficam duplicadas de propósito |
| “Minhas mentorias” não herda download, nota nem cancelamento de `EventSchedule.vue` | Quatro arquivos novos |
| Itens “Em breve” não existem no router, então não há URL para marcar como pronta por engano | O implementador precisa copiar a conta da data sem “corrigir” o fuso |
| Logout do menu e da toolbar removem as mesmas chaves | `Toolbar.vue` e `ToolbarMobile.vue` passam a delegar; o comportamento visível não muda |

### Abordagem B — Descartada: embutir os SFCs da home nas rotas novas

Montar `ExternalUserMentoringSchedule.vue` e `home/templates/Schedule.vue` direto nas rotas novas, e tratar “Em breve” como `url` vazio.

| Prós | Contras |
|------|---------|
| Menos código de lista | `Schedule.vue` renderiza `EventSchedule.vue`, que oferece currículo, relatório e “Baixar” — isso quebra RN-05 e CA-07 |
| | O calendário da home faz `document.location.reload(true)` depois da inscrição e não tem estado vazio com o texto da SPEC |
| | O calendário não tem detalhe da sessão (RF-02 pede lista e detalhe) |
| | `url` vazio em `goUrl` hoje vira `push("/")` se alguém passar string vazia sem guarda — o clique “não navega” precisa ser explícito |
| | Qualquer ajuste visual nesses SFCs altera a home, contra RN-09 |

### Por que A

A SPEC pede o mesmo serviço e a mesma regra, não o mesmo componente visual. Os SFCs da home carregam recarregar a página, upload e download. A abordagem A isola isso. A B economiza arquivo e falha CA-07.

---

## 3. Visão de sistema

```mermaid
flowchart TB
  subgraph browser [Browser - Vue 2.6 e Quasar 1]
    Platform[Platform.vue]
    Toolbar[Toolbar ou ToolbarMobile]
    Menu[SideNavMenu + menuConfig USER]
    Home[HomeUser e filhos - sem edição]
    Coletivas[CollectiveMentoringPage]
    Minhas[MyMentoringsPage]
    Agendar[ScheduleIndividualPage]
    Duvidas[LaborRiskContactPage]
    Grade[ScheduleSpecialistsList - sem edição]
    Prontos["/platform /survey /interviewSimulatorPresentation /profile /orders"]
  end

  LS[(localStorage)]
  API[API Prepara.me fora deste repo - baseApiUrl]

  Platform --> Toolbar
  Platform --> Menu
  Platform --> Home
  Platform --> Coletivas
  Platform --> Minhas
  Platform --> Agendar
  Platform --> Duvidas
  Platform --> Grade
  Platform --> Prontos

  Menu --> LS
  Toolbar --> LS
  Coletivas --> API
  Minhas --> API
  Agendar --> API
  Duvidas --> API
  Grade --> API
  Home --> API
  Agendar -->|produto livre| Grade
```

Router em hash (`quasar.conf.js`: `vueRouterMode: "hash"`). A URL visível é `/#/passos/...`. O `path` do Vue Router continua `/passos/...`.

### Fronteiras

| Caixa | FAZ | NÃO FAZ |
|-------|-----|---------|
| `menuConfig.js` + `SideNavMenu.vue` | Lista USER na ordem da RN-01; mostra “Em breve”; ignora clique sem mudar a rota; Sair chama `logoutPlatform` | Não filtra por plano de aposentadoria. Não altera grupos ADMIN nem itens SPECIALIST / COMPANY_ADMIN. Não cria rota. |
| Páginas `userSteps/` | Leem e disparam só as chamadas do catálogo da seção 7. Aplicam na tela as regras da seção 6. | Não gravam coluna nova. Não chamam `companies/employees`. Não oferecem download, vagas, fila de dúvidas nem “Me Recoloquei”. |
| Home (`HomeUser`, `UserCard`, `ExternalUserMentoringSchedule`, `home/templates/Schedule`, `EventSchedule`) | Continua como está, inclusive o diálogo de dúvidas e o `reload` do calendário | Não é refatorada nesta entrega. Não perde botão. |
| `ScheduleSpecialistsList.vue` | Continua sendo a grade de especialista e horário em `/products/schedule/:productId` | Não muda de contrato. A página nova só faz `push` até ela quando o produto está livre. |
| Toolbar | Continua com “Meu perfil” e “Sair”. O método `logout` delega à função única | Não perde o dropdown. Não é o lugar do menu de passos. |
| API externa | Persiste inscrição e alerta com os contratos que o front já usa | Não ganha endpoint, campo nem status de fila de dúvidas. |
| Backend / banco / `.ai` | — | Fora desta entrega. |

Não há serviço TypeScript nem Python nesta entrega. Não há use case, porta nem adapter de Clean Architecture para nomear.

---

## 4. Componentes e responsabilidades

### 4.1 Peças novas

| Peça | Responsabilidade | Não faz |
|------|------------------|---------|
| `src/utils/logoutPlatform.js` | Exporta `logoutPlatform(router)`. Remove as chaves listadas em ADR-03 e faz `router.push({ path: "/login" })`. | Não chama API. Não remove chave que a toolbar hoje não remove (`companyNameSignIn` e `companyNameSignInLogo` ficam, como hoje). |
| `CollectiveMentoringPage.vue` | Lista sessões de `GET mentoring`, detalhe da sessão escolhida, botão Participar. | Não mostra vagas. Não inscreve sem as três travas da RN-04. Não dá `document.location.reload`. |
| `MyMentoringsPage.vue` | Lista os dois conjuntos da agenda da home, com o tipo em cada item. | Não monta `EventSchedule`. Não oferece arquivo, nota, cancelamento nem link da reunião. |
| `ScheduleIndividualPage.vue` | Lista produtos `SCHEDULED` do usuário. Livre abre a grade existente. Marcado mostra “Agendamento realizado” e não é link. | Não monta a grade. Não chama `specialists/schedule-to-user` (isso continua dentro da tela existente). |
| `LaborRiskContactPage.vue` | Lê `laborRiskAlert` do `localStorage`. Confirma uma vez via PUT, ou informa que o pedido já existe. | Não cria fila, status nem histórico. Não consulta plano de aposentadoria. |

### 4.2 Peças alteradas

| Peça | Mudança | Não faz |
|------|---------|---------|
| `menuConfig.js` | Substitui `USER.items` pela lista da seção 4.3. | Não mexe em `ADMIN`, `SPECIALIST`, `COMPANY_ADMIN` nem em `EXTERNAL_OBJECTIVES_URL`. |
| `SideNavMenu.vue` | `goUrl` passa a receber o item inteiro. Três call sites (`@click="goUrl(menuItem.url)"`) passam o objeto. Ramo `comingSoon`, ramo `action === "logout"`, rótulo “Em breve”. | Não muda mini, overlay, largura 300 nem grupos do admin. |
| `platform.route.js` | Quatro rotas novas, cada uma com `components.site = Platform`, filho `content` no componente novo, `props.userTypes: ["USER"]`. | Não altera `/platform`, `/survey`, `/interviewSimulatorPresentation`, `/interviewSimulator`, `/replacementsReport`. |
| `Toolbar.vue` e `ToolbarMobile.vue` | `logout()` vira `logoutPlatform(this.$router)`. | Não remove “Meu perfil”. Não muda `canAccessProfile`. |

`router/platform/index.js` já espalha `platformRoutes` e aplica o `beforeEnter` do token. As rotas novas entram por esse spread. Não editar o `beforeEnter`.

### 4.3 Itens do menu USER (ordem fixa)

`url` é o path sem a barra inicial, como o `goUrl` atual faz `` `/${url}` ``.

| # | label | icon | Navegação |
|---|-------|------|-----------|
| 1 | Início | `mdi-home-outline` | `url: "platform"` → `/platform` |
| 2 | Avaliar Empresa | `mdi-star-outline` | `url: "survey"` → `/survey` |
| 3 | Banco de Talentos | `mdi-account-group-outline` | `comingSoon: true`, sem `url` |
| 4 | Agendar Mentoria Individual | `mdi-calendar-account` | `url: "passos/agendar-mentoria"` |
| 5 | Mentorias Coletivas | `mdi-account-multiple-outline` | `url: "passos/mentorias-coletivas"` |
| 6 | Minhas Mentorias | `mdi-calendar-check-outline` | `url: "passos/minhas-mentorias"` |
| 7 | Simulação de Entrevista | `mdi-monitor` | `url: "interviewSimulatorPresentation"` |
| 8 | Dúvidas sobre a Rescisão | `mdi-message-question-outline` | `url: "passos/duvidas-rescisao"` |
| 9 | Autogestão da Carreira | `mdi-briefcase-outline` | `comingSoon: true` |
| 10 | Canal de Denúncia | `mdi-alert-octagon-outline` | `comingSoon: true` |
| 11 | Indicação de Vagas | `mdi-briefcase-search-outline` | `comingSoon: true` |
| 12 | Dicas de Livros | `mdi-book-open-variant` | `comingSoon: true` |
| 13 | Meu Próximo Passo | `mdi-debug-step-over` | `comingSoon: true` |
| 14 | Meu Perfil | `mdi-account` | `url: "profile"` → `/profile` |
| 15 | Meus Pedidos | `mdi-cart` | `url: "orders"` → `/orders` |
| 16 | Sair | `mdi-logout-variant` | `action: "logout"`, sem `url` |

Os seis `comingSoon` são exatamente os da RN-02. “Meus Pedidos” fica depois de Meu Perfil e antes de Sair (Q-03).

### 4.4 Comportamento do clique no menu

`goUrl(menuItem)`:

1. Se `menuItem.comingSoon` é verdadeiro, ou se não há `url` nem `action`: return. Não chama `$router.push`. Não fecha o drawer. `$route.path` permanece.
2. Se `menuItem.action === "logout"`: chama `logoutPlatform(this.$router)` e return.
3. Se `url` começa com `http`: `window.open` em `_blank` (caminho que o admin já usa; nenhum item USER novo é externo).
4. Senão: `targetPath = "/" + url`. Se já é a rota atual, não dá push. Senão `this.$router.push({ path: targetPath })` com o `.catch` que já existe. Em overlay, fecha o drawer depois do push, como hoje.

“Em breve” no template do item plano (é o formato do USER; admin usa `groups` e não ganha esses itens):

- `!isMiniMode`: segunda linha do item, texto exato `Em breve`, classe própria, cor `$vu-texto-suave`, fonte Montserrat. O item continua `clickable` para o clique cair no passo 1 e não navegar.
- `isMiniMode`: o tooltip do ícone é `{{ label }} — Em breve`.

Itens normais no mini continuam com tooltip só do `label`.

### 4.5 Rotas novas

Padrão idêntico ao de `/survey` em `platform.route.js`.

| path | componente `content` | `props.userTypes` |
|------|----------------------|-------------------|
| `/passos/mentorias-coletivas` | `CollectiveMentoringPage` | `["USER"]` |
| `/passos/minhas-mentorias` | `MyMentoringsPage` | `["USER"]` |
| `/passos/agendar-mentoria` | `ScheduleIndividualPage` | `["USER"]` |
| `/passos/duvidas-rescisao` | `LaborRiskContactPage` | `["USER"]` |

Não criar `/passos/banco-de-talentos` nem qualquer path dos seis itens “Em breve”. Não usar `/mentoring` nem `/mentoring/:id`: esses paths já são o CRUD admin (`mentoring.route.js`).

Detalhe da coletiva não é rota filha. A seleção usa a query `sessao` com o `id` da sessão (ADR-02).

### 4.6 Visual das páginas novas

- Raiz: `q-page`.
- Título: elemento com o mixin `vu-section-title`. Textos: “Mentorias coletivas”, “Minhas mentorias”, “Agendar mentoria individual”, “Dúvidas sobre a rescisão”.
- Cards: mixin `vu-card`. Botão principal: `vu-btn-primary`. Sem breadcrumb para `/products` ou `/mentoring` admin.
- Ícones MDI, como o resto da plataforma.

Textos fixos de vazio e de falha de leitura (não vêm da API):

| Situação | Texto |
|----------|-------|
| `GET mentoring` devolve lista vazia | Não há sessão de mentoria coletiva. |
| Leitura da coletiva não devolve a coleção esperada (`filterCrud` não traz objeto com `data` array) | Não foi possível carregar as sessões. O `showError` de `filterCrud` já ter avisado a falha HTTP. Sem botão Participar. |
| Nenhum produto `SCHEDULED` | Não há produto para agendar. |
| Leitura de `users/products` não devolve array | Não foi possível carregar os produtos. Sem link para a grade. |
| As duas listas de “Minhas mentorias” vêm vazias | Você ainda não tem mentorias marcadas. |
| Uma das duas leituras da agenda falha | Mostra o que a outra devolveu. A que falhou entra como lista vazia. `showError` já ocorreu dentro de `filterCrud`. Não inventar mensagem extra. Se as duas falham, vale o texto de lista vazia acima, com o aviso de `showError`. |
| Pedido de contato já feito | Seu pedido de contato já foi registrado. |
| Explicação antes de confirmar o contato | Ao clicar em confirmar, entraremos em contato para esclarecer melhor suas pendências ou dúvidas trabalhistas com sua última empresa. (texto já usado no diálogo de `UserCard.vue`) |
| Sucesso do contato | Conversa sobre conciliação solicitada. |
| Sucesso da inscrição | Participação confirmada com sucesso! |
| Falha da inscrição | Erro ao confirmar participação! |
| Produto com horário marcado | Agendamento realizado |
| Mentor nulo | N/A |
| Produto sem nome na agenda | Serviço não identificado |

---

## 5. Modelo de dados

Não há banco novo, tabela nova, coluna nova nem migration. A consistência do que é gravado continua na API externa. O front só deixa de chamar a API quando a regra da tela não permite.

O que a UI lê está abaixo. Nomes são os que o código de origem já acessa. Onde o front calcula um campo, isso está dito.

### 5.1 Entidades e relacionamentos

Não há entidade nova. Visão do que a tela consome (cardinalidade do ponto de vista de um usuário logado):

```text
Usuário local (localStorage, 1)
  ├─ 0..N produtos do pacote          GET users/products  (já usado por HomeUser)
  │     └─ 0..1 produto aninhado      campos lidos: id, name, type, availableQuantity
  ├─ 0..N sessões coletivas           GET mentoring
  │     └─ 0..1 mentor                mentor.name ou null
  ├─ 0..N compromissos individuais    GET specialists/schedule
  │     ├─ 0..1 product.name
  │     └─ 0..1 specialist.name
  ├─ 0..N compromissos coletivos      GET mentoring/schedule-list
  │     ├─ 0..1 product.name
  │     └─ 0..1 specialist.name
  └─ 0..1 pedido de contato           localStorage.laborRiskAlert === "ALERT"
                                      gravação: PUT users/updateLaborRiskAlert
```

Não há N:N novo no front. A inscrição é um POST com o e-mail e o id da sessão; o front não monta tabela de inscrição.

### 5.2 Constraints / enforcement das RNs

Sem CHECK, UNIQUE, FK nem transação neste repositório. O enforcement desta entrega é no cliente, antes do POST/PUT. A API continua podendo recusar. Quando recusa, a tela não marca sucesso.

| Regra | Onde a tela segura | O que não é gravado se a trava dispara |
|-------|--------------------|----------------------------------------|
| RN-02 | `goUrl` retorna sem `push` | Nada. Nem há rota. |
| RN-04 | Botão desabilitado e o método `participate` confere de novo: adepto, `available`, não `participating` | Sem `POST mentoring/addParticipant` |
| RN-05 | A página não renderiza ação de arquivo | Sem chamada de download (o front desta página não conhece path de arquivo) |
| RN-06 | Item com `scheduled === true` é `div`, não navegação | Sem abertura de `/products/schedule/{id}` para esse produto |
| RN-07 | Se `laborRiskAlert === "ALERT"`, não há botão confirmar | Sem segundo PUT |
| RN-09 | Nenhum SFC da home é editado | A home segue gravando como hoje |

Não há operação multi-escrita nesta entrega. Inscrição é um POST. Pedido de contato é um PUT. “Minhas mentorias” e a lista de produtos são só leitura.

### 5.3 Atributos que a UI lê

Não são colunas novas. São campos já presentes na resposta ou no `localStorage`.

**Sessão coletiva** (cada elemento de `resposta.data` de `GET mentoring`, como `ExternalUserMentoringSchedule.listSchedule` já faz):

| Campo | Uso na tela nova |
|-------|------------------|
| `id` | Query `sessao` e corpo `mentoringId` |
| `title` | Lista e detalhe |
| `mentor` | `mentor.name` se não for `null`; senão `N/A` |
| `date` | `formatDateToStringWithHour` de `src/utils/formatDate` |
| `image` | `q-img` só no detalhe, quando houver string. A lista da RN-03 não depende da imagem. |
| `participating` | Verdadeiro: já inscrito, botão desabilitado. O valor vem da API. O front não inventa o campo. |
| `available` | **Recalculado no cliente e substitui o que a API tiver mandado.** Mesma conta do calendário (ADR-05). |

Conta de `available`, copiada sem ajuste de fuso:

```javascript
const eventDate = new Date(s.date).setHours(new Date(s.date).getHours() + 3);
const dateNow = new Date().setHours(new Date().getHours());
s.available = !(eventDate < dateNow);
```

`setHours` devolve número; a comparação é numérica. Não usar `available` cru da API (Q-02).

**Adepto** (não é campo da sessão; é leitura de `localStorage`, igual ao `data().adept` do calendário):

Verdadeiro quando `companyId` não é `""`, `null` nem `"null"`, **ou** `companyNameSignIn` não é `""`, `null` nem `"null"`.

**Inscrição** (corpo do POST, não é entidade local):

| Campo | Origem |
|-------|--------|
| `email` | `localStorage.userEmail` |
| `mentoringId` | `id` da sessão escolhida |

Sucesso: `response.status == 200`. Outro resultado: não marcar `participating`.

**Compromisso da agenda** (cada item de `GET specialists/schedule` e de `GET mentoring/schedule-list`):

O front, depois da leitura, grava `type` no objeto:

| Origem | `type` escrito pela página | Rótulo na tela |
|--------|----------------------------|----------------|
| `specialists/schedule` | `"individual"` | Mentoria individual |
| `mentoring/schedule-list` | `"group"` | Mentoria coletiva |

Campos lidos em cada item:

| Campo | Uso |
|-------|-----|
| `id` | Deduplicar (a mesma comparação de `Schedule.vue`: primeiro índice com aquele `id` permanece) |
| `dateSchedule` | Ordenação ascendente e texto via `formatDateToStringWithHour` |
| `product.name` | Nome. Se ausente: “Serviço não identificado” |
| `specialist.name` | Nome de quem conduz. Se a leitura estourar porque `specialist` não veio, mostrar o rótulo do tipo sem nome, e não quebrar a lista |
| `productId`, `userId`, `specialistId` | Não são exibidos. A home agrupa por eles; esta página **não agrupa**. Lista plana. |

Filtros enviados (os dois GETs, iguais ao ramo `homeType === "USER"` de `Schedule.vue`):

| Nome | Valor |
|------|-------|
| `userId` | `localStorage.userId` |
| `status` | `UNAVAILABLE` |
| `dateBegin` | hoje menos 1000 dias, `formatDateToStringMasked(data, "yyyy-mm-dd")` |
| `dateEnd` | hoje mais 1000 dias, mesmo formato |

`urlQueryBuilder` só anexa filtro com `model` truthy e não aplica `encodeURIComponent`. As datas `yyyy-mm-dd` não precisam de escape. Não codificar de outro jeito.

**Produto agendável** (derivado de `GET users/products?userId=...`, path já usado em `HomeUser.created` e em `ScheduleProductsList.vue`; ver seção 7):

Por linha `userProduct`:

| Campo lido | Onde está |
|------------|-----------|
| `availableQuantity` | na linha do vínculo usuário-produto |
| `product.id` | produto aninhado |
| `product.name` | produto aninhado |
| `product.type` | produto aninhado; a tela fica só com `=== "SCHEDULED"` |

Regra de `scheduled` que a página nova aplica **no objeto que ela renderiza** (ADR-04):

1. Copiar `availableQuantity` da linha para o produto aninhado, como `HomeUser` faz.
2. Somar `availableQuantity` por `product.id` quando o mesmo produto vier em mais de uma linha (`unirProdutos` de `HomeUser.vue`).
3. Depois da soma: `scheduled = !(availableQuantity > 0)`. Quantidade ausente ou não numérica cai no senão (`scheduled` verdadeiro), porque `undefined > 0` é falso — o mesmo senão de `HomeUser`.

A home hoje escreve `userProduct.scheduled` no wrapper e empurra `userProduct.product` para o card, que lê `product.scheduled`. A página nova não repete esse desencontro: o booleano fica no produto renderizado. A home não é “corrigida” (RN-09). Risco na seção 10.

**Pedido de contato:**

| Leitura | Significado |
|---------|-------------|
| `localStorage.laborRiskAlert === "ALERT"` | Pedido já feito. O login grava `user.user.laborRiskAlert.value` em `src/store/modules/users.js`. |
| qualquer outro valor, inclusive chave ausente (`null`) | Pode confirmar |

Corpo do PUT: `{ laborRiskAlert: "ALERT" }`. Sucesso: `status == 204`. Aí `localStorage.setItem("laborRiskAlert", "ALERT")` e a página troca para o texto de pedido já feito.

### 5.4 O que a tela não lê

Vagas restantes, catálogo semanal fictício, status de dúvida (não visualizada / em andamento / resolvida), arquivo da mentoria, confirmação “Me Recoloquei” / “Estou Empreendendo”, `rating`, `filesCountUser`, `filesCountSpecialist`, `hangoutLink`.

---

## 6. Fluxos de negócio no sistema

Cada fluxo é um caminho de tela. A chamada HTTP é um passo, não o fluxo inteiro. Falha de `filterCrud` / `saveCrud`: o util já chama `showError` (`src/global.js`), que mostra `response.data.message` quando a API manda isso.

### F1 — Abrir o menu (US-01, CA-01, VAL-01, RF-01, RN-01, RN-02)

1. Usuário USER já passou pelo login. `localStorage.userType === "USER"` e há `token`.
2. `SideNavMenu.created` chama `loadMenu("USER")`.
3. `menuByUserType.USER` não tem `groups`, então `menuList` recebe os 16 itens da seção 4.3 e `menuGroups` fica vazio.
4. O drawer lista os 16 rótulos nessa ordem.
5. Os seis itens da RN-02 mostram “Em breve” quando o menu não está no modo ícone.
6. Nenhum GET novo. A home não é montada por causa disso.

### F2 — Clicar em “Em breve” (CA-02, VAL-02, RN-02)

1. Usuário está em qualquer rota da plataforma, por exemplo `/platform`.
2. Aciona “Banco de Talentos” (ou qualquer um dos outros cinco).
3. `goUrl` vê `comingSoon` e retorna.
4. `$route.fullPath` não muda. O drawer não fecha por esse clique.
5. Vale para os seis rótulos. Nenhum deles tem entrada no router.

### F3 — Listar mentorias coletivas (US-02, CA-03, VAL-03, RF-02, RN-03)

1. Menu “Mentorias Coletivas” → `/passos/mentorias-coletivas`.
2. `mounted` chama `filterCrud([], "mentoring")`.
3. O retorno é o corpo do GET. A página usa `retorno.data` como array, igual ao calendário. Cada item passa pela conta de `available` da seção 5.3.
4. A lista renderiza, por sessão: `title`, mentor (`name` ou `N/A`), data formatada. Sem vaga, sem lotação, sem mentor de exemplo.
5. Lista com length 0: texto “Não há sessão de mentoria coletiva.” Sem detalhe e sem Participar.
6. Corpo inesperado: texto “Não foi possível carregar as sessões.” Sem Participar.
7. Nada é gravado.

### F4 — Ver o detalhe da sessão (RF-02)

1. Na lista do F3, a pessoa escolhe uma sessão.
2. A página faz `this.$router.replace({ query: { sessao: id } })` na mesma rota. Isso não cria rota nova.
3. O painel de detalhe mostra título, mentor, data, imagem se houver, e o botão Participar no estado do F5 ou do F6.
4. Se a query `sessao` não bater com nenhum `id` da lista carregada: a lista continua, o detalhe diz que a sessão não está na lista, sem Participar e sem POST.
5. Recarregar o browser com `?sessao=` repete o GET e restaura a seleção.

### F5 — Inscrição bloqueada (CA-05, VAL-05, RN-04)

O botão Participar fica `disable` e o método não chama a API quando qualquer condição falha:

| Condição | Efeito |
|----------|--------|
| Não adepto (seção 5.3) | Botão desabilitado. Sem POST. |
| `available === false` (data já passada pela conta +3 h) | Botão desabilitado. Sem POST. |
| `participating === true` | Botão desabilitado. Tooltip com o texto já usado no calendário: “Você já está participando dessa mentoria!” |

As três são conferidas de novo dentro de `participate` antes do `saveCrud`. Desabilitar o botão não é a única trava.

### F6 — Inscrever na coletiva (fluxo principal da SPEC, CA-04, VAL-04, RF-03, RN-04)

1. Pré-condição: adepto, sessão futura (`available`), `participating` falso, detalhe aberto nessa sessão.
2. A pessoa confirma Participar.
3. A página desabilita o botão enquanto a requisição corre (`submitting`), para não disparar dois POST.
4. `saveCrud("mentoring/addParticipant", { email, mentoringId })` — o terceiro argumento omisso, então o método é POST.
5. `status == 200`:
   - notify positivo com “Participação confirmada com sucesso!” (mesmo texto e o mesmo `$q.notify` do calendário: `color: "positive"`, `icon: "check"`).
   - marca `participating` verdadeiro na sessão local, para o botão não voltar a disparar se o GET seguinte atrasar.
   - chama de novo o GET do F3. Se o GET voltar com a sessão, o objeto do servidor substitui o local (`participating` do servidor manda).
   - não executa `document.location.reload`.
6. Qualquer outro resultado (incluindo `false`, que é o retorno de `showError` no `catch` do `saveCrud`):
   - notify negativo “Erro ao confirmar participação!” (`color: "negative"`, `icon: "warning"`), como o `else` do calendário.
   - `participating` permanece falso.
   - `submitting` volta a falso.
   - a pessoa continua não inscrita na tela.
7. Pode haver dois avisos na falha HTTP: o `showError` interno do `saveCrud` e o notify do `else`. É o que o calendário já faz (`saveCrud` no `catch` devolve `false`, e o `else` do calendário também avisa). A página nova repete esse par. Não criar um tratamento paralelo.

### F7 — Minhas mentorias (US-03, CA-06, CA-07, VAL-06, RF-04, RN-05)

1. Menu → `/passos/minhas-mentorias`.
2. Monta `dateBegin` / `dateEnd` como o ramo USER de `Schedule.init`.
3. Em sequência:
   - `filterCrud(filters, "specialists/schedule")` — o retorno já é a lista (o código da home dá `.map` direto). Cada item ganha `type = "individual"`. Se o retorno não for array, usa `[]`.
   - `filterCrud(filters, "mentoring/schedule-list")` — igual, `type = "group"`.
4. Concatena, ordena por `dateSchedule` ascendente, deduplica por `id`.
5. Cada card mostra: rótulo do tipo (seção 5.3), data/hora, `product.name`, `specialist.name`.
6. Não há botão, link nem ícone de baixar, visualizar arquivo, procurar arquivo, currículo ou relatório.
7. Lista final vazia: “Você ainda não tem mentorias marcadas.”
8. Nada é gravado. Não abre diálogo de nota. Não cancela.

### F8 — Agendar produto livre (US-04, CA-08, VAL-07, RF-05, RN-06)

1. Menu “Agendar Mentoria Individual” → `/passos/agendar-mentoria`.
2. `filterCrud([{ name: "userId", model: localStorage.userId }], "users/products")`.
3. Aplica a derivação da seção 5.3 e fica só com `type === "SCHEDULED"`.
4. Para item com `scheduled === false`: linha clicável com o `name`. O clique faz `this.$router.push({ path: "/products/schedule/" + product.id })`.
5. A rota existente carrega `ScheduleSpecialistsList.vue`. Essa tela segue com as chamadas que já tem, entre elas `GET specialists/schedule-to-user` quando `userType` não é `ADMIN`. Esta entrega não altera esse arquivo.
6. Se não houver nenhum `SCHEDULED`: texto “Não há produto para agendar.” e nenhum push.

### F9 — Produto já marcado (CA-09, VAL-08, RN-06)

1. Mesma lista do F8.
2. Item com `scheduled === true`: mostra o `name` e o texto “Agendamento realizado”.
3. O elemento não é botão nem `router-link`. Clique não chama `push`.
4. Não chama a grade e não chama `specialists/schedule-to-user` a partir desta página.

### F10 — Pedido de contato novo (US-05, CA-10, VAL-10, RF-06, RN-07)

1. Menu → `/passos/duvidas-rescisao`.
2. `created` lê `localStorage.getItem("laborRiskAlert") == "ALERT"`. Resultado falso (chave ausente ou outro valor).
3. A página mostra o parágrafo do diálogo da home e o botão Confirmar.
4. Clique: `submitting` verdadeiro.
5. `saveCrud("users/updateLaborRiskAlert", { laborRiskAlert: "ALERT" }, "put")`.
6. `status == 204`:
   - `localStorage.setItem("laborRiskAlert", "ALERT")`.
   - `$q.notify` de sucesso com “Conversa sobre conciliação solicitada.” (mesmo texto de `UserCard.laborRiskAlertUpdate`).
   - some o botão. Fica o texto “Seu pedido de contato já foi registrado.”
7. Outro resultado: `showError` já rodou dentro do `saveCrud` quando a falha veio do axios. A página não grava `localStorage`, não troca o texto para “já registrado” e devolve `submitting` a falso. O botão Confirmar continua. A pessoa pode tentar de novo.
8. Não há `v-close-popup`. O diálogo da home fecha pelo `v-close-popup` no mesmo clique; a página nova não copia esse fechamento antecipado, senão o botão sumiria antes da resposta. O diálogo da home permanece como está.

### F11 — Pedido já feito (CA-11, VAL-11, RN-07)

1. Abre `/passos/duvidas-rescisao` com `laborRiskAlert` já igual a `ALERT`.
2. Não renderiza Confirmar. Não chama o PUT no `created` nem no `mounted`.
3. Mostra “Seu pedido de contato já foi registrado.”

### F12 — Destinos que já existiam (US-06, CA-12, VAL-12, RF-07, RN-08)

| Item | Efeito | Onde isso já existe |
|------|--------|---------------------|
| Início | `push /platform` | `Toolbar.goHome` já usa esse path |
| Avaliar Empresa | `push /survey` | `UserCard.goUrl("survey")` |
| Simulação de Entrevista | `push /interviewSimulatorPresentation` | item atual do menu e botão da home |
| Meu Perfil | `push /profile` | `Toolbar.goToProfile` |
| Meus Pedidos | `push /orders` | item atual do menu |
| Sair | `logoutPlatform` | mesma lista de `removeItem` de `Toolbar.logout`, depois `/login` |

Nenhuma dessas rotas é recriada. `/profile` continua com `userTypes` ADMIN, USER e SPECIALIST em `users.route.js`. O dropdown da toolbar continua com Meu perfil e Sair.

### F13 — Home intacta (CA-13, VAL-13, RF-08, RN-09)

1. A pessoa abre `/platform`.
2. `HomeDynamicTemplate` segue carregando `HomeUser` para USER. Este ARCH não muda esse vínculo.
3. Continuam na tela, porque nenhum desses arquivos é editado:
   - botão “Avalie sua antiga empresa” (`UserCard`, quando a condição atual dele permitir);
   - botão “Calendário de mentorias coletivas”, que abre `ExternalUserMentoringSchedule` no lugar da agenda;
   - botões “Agendar {nome}” e o bloco “Agendamento {nome} realizado”;
   - “Conheça outros serviços” e “Trocar algum dos seus serviços”;
   - o diálogo “Dúvidas sobre encerramento de contrato”;
   - a agenda `home/templates/Schedule.vue`.
4. O menu é um caminho a mais. Não substitui o bloco “Disponível agora”.

### F14 — Sair pelo menu (RF-07)

1. Clique em Sair.
2. `logoutPlatform` remove, nesta ordem, as mesmas chaves de `Toolbar.logout`: `token`, `refresh_token`, `userAvatarUrl`, `userName`, `userType`, `userEmail`, `userId`, `surveyAnswered`, `laborRiskAlert`, `companyId`, `createdAt`, `expiresDate`, `periodTest`.
3. `push /login`.
4. O dropdown da toolbar, no desktop ou no mobile, chama a mesma função. Os dois caminhos não divergem na lista de chaves.

### F15 — Falha ao carregar a lista de coletivas

1. `filterCrud` sofre `catch` e chama `showError`.
2. A página não assume array, não mostra cards e não oferece Participar.
3. Texto fixo da seção 4.6. Nenhum POST.

### F16 — Usuário sem token tenta a rota nova

1. `beforeEnter` de `platformRoutesGroup` vê `token` nulo, vazio ou ausente.
2. `next({ path: "/login" })` e `sessionStorage.redirect = to.path`.
3. A página nova não monta e não chama a API.

---

## 7. API / contratos

Não há API nova neste repositório. Não há OpenAPI para escrever aqui. O contrato é o que `filterCrud` e `saveCrud` já montam.

Prefixo: `baseApiUrl` (`process.env.API`). Em desenvolvimento o Quasar já define `API: "http://localhost:3334"` em `quasar.conf.js`. Esta entrega não muda essa variável.

Cabeçalho das chamadas do catálogo: `authorization: Bearer ${localStorage.token}` (nome do header em minúsculas, como nos utils). Sem header novo.

Formato de erro: o que `showError` já faz. Não há `{ code, message }` padronizado no front além de `e.response.data.message` quando existe. Códigos de negócio desta entrega são os status que as telas de origem já comparam:

| Ação | Status de sucesso já usado na origem | Senão |
|------|--------------------------------------|-------|
| POST `mentoring/addParticipant` | `200` | notify “Erro ao confirmar participação!” e `showError` se o axios caiu no `catch` |
| PUT `users/updateLaborRiskAlert` | `204` | `showError`; botão permanece; `localStorage` não vira `ALERT` |

Versionamento: nenhum. Os paths não têm prefixo `/v1`. Não introduzir.

### 7.1 Catálogo das chamadas desta entrega

Só entram paths que a SPEC nomeia, mais `users/products`, que a seção 14 da SPEC manda localizar e que `HomeUser.vue` já chama. Não é endpoint novo. A grade existente não entra com paths que a SPEC não nomeou.

| Recurso | Método | Path relativo a `baseApiUrl` | Quem chama nesta entrega | Uso |
|---------|--------|------------------------------|--------------------------|-----|
| Sessões coletivas | GET | `/mentoring` | `CollectiveMentoringPage` via `filterCrud([], "mentoring")`. Corpo lido em `.data`. | Consulta. Lista e detalhe. |
| Inscrição na coletiva | POST | `/mentoring/addParticipant` | `CollectiveMentoringPage` via `saveCrud("mentoring/addParticipant", { email, mentoringId })`. | Ação. Só no F6. |
| Agenda individual já marcada | GET | `/specialists/schedule?userId&status=UNAVAILABLE&dateBegin&dateEnd` | `MyMentoringsPage` via `filterCrud`. Retorno tratado como array. | Consulta. |
| Agenda coletiva da pessoa | GET | `/mentoring/schedule-list?userId&status=UNAVAILABLE&dateBegin&dateEnd` | `MyMentoringsPage` via `filterCrud`. Retorno tratado como array. | Consulta. |
| Horários livres do especialista | GET | `/specialists/schedule-to-user` | Ninguém novo. `ScheduleSpecialistsList.loadSpecialists` já chama esse path quando o usuário não é ADMIN. A página de agendar só navega até `/products/schedule/:productId`. | Consulta já existente. Não alterar o caller. |
| Pedido de contato | PUT | `/users/updateLaborRiskAlert` | `LaborRiskContactPage` via `saveCrud(..., { laborRiskAlert: "ALERT" }, "put")`. | Ação. Só no F10. |
| Produtos do usuário | GET | `/users/products?userId={localStorage.userId}` | `ScheduleIndividualPage` via `filterCrud`, igual a `HomeUser.created`. Retorno tratado como array. | Consulta já existente. Reuso obrigatório do RF-05. |

Query de agenda: nomes `userId`, `status`, `dateBegin`, `dateEnd`. Valores na seção 5.3. O `urlQueryBuilder` monta a query na ordem do array de filtros.

Corpo do POST:

```json
{ "email": "<localStorage.userEmail>", "mentoringId": "<id da sessão>" }
```

Corpo do PUT:

```json
{ "laborRiskAlert": "ALERT" }
```

### 7.2 O que não entra no catálogo

- Paths que `ScheduleSpecialistsList` já usa por conta própria e que a SPEC não nomeia. A tela não muda; documentar esses paths aqui alargaria o contrato desta entrega.
- `GET companies/employees`, usado pela home para o plano de aposentadoria. A página de dúvidas não chama (ADR-06).
- `POST mentoring/removeParticipant`, `PUT specialists/schedule/:id`, `PUT mentoring/rate` e cancelamentos. Ficam na agenda da home. “Minhas mentorias” não os usa.
- Nenhuma rota de escrita para os seis itens “Em breve”.

### 7.3 Auth da rota de tela (não é endpoint)

| Barreira | Onde | Efeito nesta entrega |
|----------|------|----------------------|
| Token | `router/platform/index.js` `beforeEnter` | Sem token, `/login` e `sessionStorage.redirect`. |
| Perfil | `props.userTypes: ["USER"]` nas quatro rotas | Declarado. O `beforeEach` de `src/router/index.js` hoje não barra tipo fora da lista (seção 1). Não corrigir neste ARCH. |
| Header | `filterCrud` / `saveCrud` | Bearer do `token`. |

---

## 8. Infra

Não há serviço, porta, volume, rede, healthcheck nem variável nova.

Caminho para ver a entrega: o que o repositório já usa.

```bash
yarn dev
```

Quasar CLI v1, router hash, API em `process.env.API`. Lint dos arquivos alterados:

```bash
yarn lint
```

Não há Docker Compose nesta entrega. Não subir stack nova. WSL não é exigido pelo front: o projeto roda no ambiente em que `yarn dev` já roda.

Sem seed. Os dados vêm da API já apontada por `API`.

---

## 9. Estrutura de pastas / branch

Branch já aberta na SPEC: `feat/passos-area-usuario` (a partir de `feat/visao-usuarios-ex-colaborador`).

```text
src/utils/logoutPlatform.js                                          novo
src/components/platform/userSteps/CollectiveMentoringPage.vue        novo
src/components/platform/userSteps/MyMentoringsPage.vue               novo
src/components/platform/userSteps/ScheduleIndividualPage.vue         novo
src/components/platform/userSteps/LaborRiskContactPage.vue           novo
src/components/platform/navMenu/menuConfig.js                        alterado (só USER.items)
src/components/platform/navMenu/SideNavMenu.vue                      alterado
src/router/platform/platform.route.js                                alterado
src/components/platform/toolbar/Toolbar.vue                          alterado (logout delega)
src/components/platform/toolbar/ToolbarMobile.vue                    alterado (logout delega)
docs/arquitetura/ARCH-002-passos-usuario.md                          este arquivo
```

Não criar pasta de rota separada. Não criar módulo Vuex. O `laborRiskAlert` continua no `localStorage`, como o login e o `UserCard` já fazem.

### Fora de edição

`HomeUser.vue`, `UserCard.vue`, `ExternalUserWelcomeCard.vue`, `ExternalUserWelcomeCardMobile.vue`, `ExternalUserMentoringSchedule.vue`, `home/templates/Schedule.vue`, `home/templates/EventSchedule.vue`, `scheduleProducts/ScheduleSpecialistsList.vue`, `scheduleProducts/Schedule.vue`, `scheduleProducts/ScheduleProductsList.vue`, `NPSSurvey.vue`, `UserProfile.vue`, `Orders.vue`, `mentoring.route.js`, `products.route.js`, `users.route.js`, `router/index.js`, `router/platform/index.js`, `filterCrud.js`, `saveCrud.js`, `store/modules/users.js`, menus que não são USER, `quasar.conf.js`.

---

## 10. Riscos e decisões abertas

Não há pergunta aberta que a SPEC tenha deixado para este desenho. Q-01 a Q-04 estão fechadas na SPEC e viraram ADR-04, ADR-05 e a posição de “Meus Pedidos”.

| Risco | Impacto | O que o implementador faz |
|-------|---------|---------------------------|
| A home grava `scheduled` no wrapper `userProduct` e o card lê `product.scheduled`. A página nova calcula `scheduled` pela quantidade somada, no objeto renderizado. Os dois podem divergir se a API já mandar `scheduled` dentro de `product` com outro sentido. | Médio. VAL-08 passa na página nova e o botão da home pode continuar aparecendo. | Não alterar `HomeUser` nem `UserCard`. Se o aceite mostrar divergência, emendar o ARCH. Não inventar campo. |
| `available` da coletiva ignora lotação que a API mande no mesmo campo. | Médio. Igual ao calendário de hoje (Q-02). | Copiar a conta +3 h. Não ler `available` da API. |
| `saveCrud` na falha do POST pode gerar dois avisos (showError + notify do else). | Baixo. Já ocorre no calendário. | Repetir o par. Não silenciar o `else`, senão o texto exigido pela SPEC some quando o axios devolve `false`. |
| Guard `userTypes` não nega. ADMIN que souber a URL abre a página e a chamada usa o `userId` dele. | Baixo. Sem dado de outro usuário. | Declarar `["USER"]` e não mexer em `router/index.js`. |
| Plano de aposentadoria esconde o botão de dúvidas na home e o menu não esconde. | Médio. A pessoa nesse plano alcança o PUT pelo menu. | Aceito. ADR-06. A home continua escondendo o botão dela. |
| Copiar a conta de data errando o `+ 3` faz sessão passada aceitar inscrição. | Médio. | Copiar as três linhas do calendário literalmente. |
| `filterCrud` de `mentoring` espera `.data`, e os de agenda esperam array. Tratar os dois do mesmo jeito quebra a lista. | Alto para a tela. | Respeitar o formato de cada caller de origem, descrito na seção 7. |
| Extrair `logoutPlatform` e esquecer uma chave. | Alto para a sessão. | A lista da seção F14 é fechada. Não acrescentar `companyNameSignIn`. |
| “Em breve” com `url: ""` sem o guarda navegaria para `/`. | Alto para CA-02. | Itens sem `url`. Guarda no início de `goUrl`. |

Nenhuma decisão em aberto bloqueia a implementação.

---

## 11. Plano de implementação

Skill de código: `frontend` (plugin dev-pessoal), Options API, Vue 2.6, Quasar 1. Domínio no repo: agente `preparame-ex-colaborador` (só referência; não relançar arquiteto). Não usar skill de backend, modelagem nem Clean Architecture.

Ordem:

1. `logoutPlatform.js` e troca do corpo de `logout` em `Toolbar.vue` e `ToolbarMobile.vue`. Comportamento visível igual ao atual. Critério: as chaves de F14 e o `push /login`.
2. `menuConfig.js` (lista da seção 4.3) e `SideNavMenu.vue` (guarda, badge, três call sites passando o item). Critério: VAL-01, VAL-02, VAL-12 no menu, sem mudar admin.
3. Rotas em `platform.route.js`. Critério: as quatro paths resolvem dentro de `Platform` e exigem token.
4. `ScheduleIndividualPage.vue`. Critério: VAL-07, VAL-08, VAL-09. A grade existente abre só no produto livre.
5. `LaborRiskContactPage.vue`. Critério: VAL-10, VAL-11. Sem PUT quando já é `ALERT`.
6. `MyMentoringsPage.vue`. Critério: VAL-06. Ausência de controle de arquivo no template.
7. `CollectiveMentoringPage.vue`. Critério: VAL-03, VAL-04, VAL-05. Sem reload da página.
8. `yarn lint` nos arquivos novos e alterados.
9. Conferir `/platform` no browser e ver os atalhos da home ainda presentes (VAL-13) antes de dar a fase de código por encerrada.

Depois da aprovação deste ARCH, o orquestrador segue o fluxo dele:

| Fase | Skill |
|------|-------|
| Código | `frontend` |
| Revisão | `review` |
| Aceite de regra | `teste-regra-negocio` com VAL-01 a VAL-13 da SPEC |
| Teste automatizado | `teste-automatizado`. Este front não ganha runner novo. A evidência automatizada desta entrega é `yarn lint` nos arquivos tocados. |
| Documentação | `documentacao`, se o fluxo chegar na fase 9 |

Não há VAL que dependa de banco local.

---

## 12. Validação de arquitetura

Checklist para aprovar o desenho. Cada item aponta a seção que o cobre.

### 12.1 Modelo de dados

- [ ] Seção 5 declara que não há tabela, coluna nem DDL novo
- [ ] Seção 5.1 descreve o que um usuário já consome, com cardinalidade 0..N / 0..1
- [ ] Seção 5.3 lista os campos que a UI lê (sessão, inscrição, compromisso, produto, alerta)
- [ ] Seção 5.2 mostra que a trava é no cliente, antes do POST/PUT, e que não há escrita dupla

### 12.2 Cadastros (write)

- [ ] F6 é a única escrita de inscrição, com corpo `email` + `mentoringId` e sucesso 200
- [ ] F10 é a única escrita de contato, com corpo `laborRiskAlert: "ALERT"` e sucesso 204
- [ ] F5 e F11 não escrevem
- [ ] Itens “Em breve” não têm escrita

### 12.3 Consultas (read)

- [ ] F3 lê `GET mentoring` e mostra título, mentor e data, sem vagas
- [ ] F7 lê os dois GETs da agenda com `userId`, `UNAVAILABLE` e a janela de ±1000 dias
- [ ] F8 lê `GET users/products` e filtra `SCHEDULED`
- [ ] F4 restaura o detalhe pela query `sessao`
- [ ] Estados vazios têm o texto fixo da seção 4.6

### 12.4 Rotas / contratos

- [ ] Seção 7.1 lista método, path e caller das sete chamadas, sem path inventado
- [ ] Status 200 e 204 estão alinhados ao calendário e ao `UserCard`
- [ ] Auth é o Bearer já usado; rotas de tela dependem do token existente
- [ ] Não há versionamento novo nem OpenAPI fingido

### 12.5 Fluxos SPEC

- [ ] US-01 → F1, F2
- [ ] US-02 → F3, F4, F5, F6, F15
- [ ] US-03 → F7
- [ ] US-04 → F8, F9
- [ ] US-05 → F10, F11
- [ ] US-06 → F12, F13, F14
- [ ] VAL-01 a VAL-13 têm fluxo correspondente na seção 6

### 12.6 Infra

- [ ] Subida documentada: `yarn dev`
- [ ] Sem Compose, sem env novo, sem seed
- [ ] API continua em `baseApiUrl`

### 12.7 Escopo

- [ ] Só a fatia 1 da SPEC-002
- [ ] Home, grade, diálogos e menus de outros perfis estão na lista “fora de edição”
- [ ] Seis itens “Em breve” sem rota e sem página
- [ ] Sem backend, sem coluna, sem cópia do protótipo React

---

## ADR

Decisões fechadas para o implementador. Não criar arquivo em `.ai/decisions`.

### ADR-01 — Páginas novas, não reuso visual dos SFCs da home

**Contexto.** A inscrição, a agenda e o pedido de contato já têm componente na home. Esses componentes também recarregam o browser, enviam arquivo ou abrem diálogo.

**Decisão.** Quatro páginas em `src/components/platform/userSteps/` chamam os mesmos utils com os mesmos paths. Nenhum SFC da home é importado por elas. `EventSchedule.vue` não entra em “Minhas mentorias”.

**Consequência.** A regra de data e a regra de quantidade ficam copiadas, com comentário apontando o arquivo de origem. A home não muda de comportamento.

### ADR-02 — Rotas sob `/passos` e detalhe na mesma página

**Contexto.** `/mentoring` e `/mentoring/:id` são o CRUD admin. RF-02 pede lista e detalhe. RN-02 proíbe rota para “Em breve”.

**Decisão.** Quatro paths novos, só USER, prefixo `/passos`. O detalhe da coletiva é a query `sessao` na mesma rota, atualizada com `replace`. Item “Em breve” não tem `url` e não tem rota.

**Consequência.** Não há colisão com o CRUD. Recarregar o detalhe repete o GET. Não existe página “em construção”.

### ADR-03 — Logout numa função só

**Contexto.** Sair passa a existir no menu e já existe na toolbar desktop e mobile. Duas cópias da lista de `removeItem` iam divergir.

**Decisão.** `src/utils/logoutPlatform.js` concentra a lista de F14. `Toolbar.vue`, `ToolbarMobile.vue` e o item Sair do menu chamam essa função. A lista não ganha chave nova.

**Consequência.** Dois arquivos de toolbar mudam só o miolo de `logout`. O destino continua `/login`.

### ADR-04 — `scheduled` pela quantidade, no objeto renderizado

**Contexto.** Q-01 fecha que `scheduled` verdadeiro significa horário marcado e que o texto é “Agendamento realizado”. `HomeUser` deriva isso de `availableQuantity > 0`, mas grava o booleano no wrapper, enquanto `UserCard` lê `product.scheduled`.

**Decisão.** A página nova soma `availableQuantity` por `product.id`, filtra `type === "SCHEDULED"` e define `scheduled` no produto que a lista mostra: verdadeiro quando a quantidade somada não é maior que zero. Texto do item marcado: “Agendamento realizado”. Item marcado não navega. A home não é alterada para alinhar o wrapper.

**Consequência.** CA-09 não depende do desencontro atual da home. Pode haver divergência visual entre o botão da home e esta lista (risco da seção 10).

### ADR-05 — `available` da coletiva é a conta de data do calendário

**Contexto.** Q-02 fecha que sessão passada não inscreve, com a mesma conta do calendário. O calendário zera `available` com `+ 3` horas e ignora o valor vindo da API.

**Decisão.** `CollectiveMentoringPage` executa as mesmas três linhas e não lê `available` da resposta como regra.

**Consequência.** Lotação que a API mande nesse campo continua ignorada, como na home.

### ADR-06 — Sem trava nova de aposentadoria

**Contexto.** A home esconde parte dos botões quando o plano é aposentadoria, via `GET companies/employees` em `HomeUser`. A SPEC diz que esta entrega não inventa trava nova para esse plano e não cria endpoint. RN-01 lista o menu completo do USER. RN-07 só condiciona o pedido a `laborRiskAlert`.

**Decisão.** O menu não esconde item por plano. A página de dúvidas não chama `companies/employees` e não replica `isRetirementPlan`. Ela só distingue “já é ALERT” de “pode confirmar”. A home continua com as condições atuais dos botões dela.

**Consequência.** Quem está no plano de aposentadoria pode pedir contato pelo menu, caminho que o botão da home esconde. Isso é aceito para não criar trava nem chamada fora do catálogo.

### ADR-07 — “Minhas mentorias” é lista plana e só leitura

**Contexto.** `Schedule.vue` agrupa por produto, usuário, especialista e dia, e o filho oferece arquivo.

**Decisão.** A página nova deduplica por `id`, ordena por `dateSchedule` e mostra tipo, data, produto e especialista. Sem grupo, sem arquivo, sem nota, sem cancelar.

**Consequência.** A agenda da home segue responsável por arquivo e nota. Esta página não chama path de arquivo.

### ADR-08 — Nada de persistência nova

**Contexto.** SPEC seção 12: não há coluna nova. O banco não muda.

**Decisão.** Nenhum DDL, nenhum client de banco, nenhum campo novo no `localStorage` além do valor `ALERT` que o fluxo atual já grava.

**Consequência.** Se a API não devolver `participating`, `title` ou `mentor`, a tela degrada com os textos da seção 4.6 e não inventa o dado.

### ADR-09 — Catálogo fechado

**Contexto.** O pedido de arquitetura limita o catálogo aos paths que a SPEC nomeia, sem path inventado. RF-05 precisa da lista de produtos, e a seção 14 da SPEC aponta `HomeUser.vue`.

**Decisão.** Seção 7.1 tem as seis chamadas nomeadas na SPEC mais `GET /users/products`, já presente em `HomeUser.created`. Nenhuma outra.

**Consequência.** A grade de horário não é reimplementada. Quem precisar de horário livre entra na tela que já chama `specialists/schedule-to-user`.

## Fechamento das lacunas de leitura (LACUNAS-1-v1)

Decisões de tela. Não mudam regra de negócio. Fecham o que dois implementadores ainda poderiam escolher.

| ID | Decisão |
|----|---------|
| LACUNA-01 | Query `sessao` sem sessão correspondente: o detalhe mostra a frase exata "Esta sessão não está na lista." Sem botão Participar e sem POST. A lista permanece. |
| LACUNA-02 | Comparar `String(id)` com `String(query.sessao)`. A query grava o mesmo `id` que veio em `GET mentoring`. |
| LACUNA-03 | Coletivas na ordem de `retorno.data`, sem reordenar. Produtos na ordem em que ficarem depois de somar `availableQuantity` por `product.id`, sem ordenar por nome. |
| LACUNA-04 | Enquanto o GET da página não terminou: `q-spinner` do Quasar, sem texto de lista vazia, sem Participar e sem link para a grade. O texto de vazio só entra com a lista já resolvida. |
| LACUNA-05 | Pedido de contato já feito (ao abrir ou depois do 204): só a frase "Seu pedido de contato já foi registrado." O parágrafo "Ao clicar em confirmar..." fica apenas enquanto o botão Confirmar está na tela. |
| LACUNA-06 | Coletiva sem `title`: "N/A", no mesmo critério do mentor nulo. Produto sem `name`: "Serviço não identificado". Produto sem `id`: a linha não navega. |
