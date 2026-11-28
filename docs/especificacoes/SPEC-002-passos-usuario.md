# SPEC-002 — Passos da área do ex-colaborador

## 1. Identificacao do documento

| Campo | Valor |
|-------|-------|
| Tipo | **feat** |
| Titulo | Passos da área do ex-colaborador |
| Codigo / versao | SPEC-002 / v0.1 |
| Branch | `feat/passos-area-usuario` (criada a partir de `feat/visao-usuarios-ex-colaborador`, porque a home atual do usuário ainda não está em `main`) |
| Objetivo | O ex-colaborador encontra no menu os passos do protótipo de recolocação, e cada passo pronto abre o fluxo que o sistema já executa hoje. |
| Solicitante / stakeholders | Produto Prepara.me |
| Atores / personas | Ex-colaborador logado (tipo de usuário USER) |
| Prioridade | MVP (fatia 1) |
| Status | entregue |
| Data | 2026-11-28 |

## 2. Contexto e problema (BRD)

O ex-colaborador entra na área logada e vê a home em `/platform`. O menu desse perfil lista só “Simulador de entrevistas” e “Meus Pedidos”. Os outros passos estão espalhados em botões da home: avaliar a empresa, calendário de mentorias coletivas, agendar cada produto, dúvidas sobre o encerramento do contrato. Perfil e sair ficam na barra superior, não no menu.

Um protótipo de interface (aplicação React separada, só com dados de exemplo) organiza esses passos num menu único: Início, Avaliar Empresa, Banco de Talentos, Agendar Mentoria Individual, Mentorias Coletivas, Minhas Mentorias, Simulação de Entrevista, Dúvidas sobre a Rescisão, Autogestão da Carreira, Canal de Denúncia, Indicação de Vagas, Dicas de Livros, Meu Próximo Passo, Meu Perfil e Sair. Seis desses itens aparecem como “Em breve” no protótipo.

A dor é achar o próximo passo. O protótipo mostra a organização desejada. Os dados de exemplo dele (mentores fictícios, vagas restantes, fila de dúvidas com status, documentos para baixar) não existem na API que o front já chama. Esta entrega traz a organização e reaproveita o comportamento real.

Restrições: o front é Vue 2 e Quasar 1; a API fica em outro repositório; não se cria endpoint novo. O plano de aposentadoria já esconde parte da home; esta entrega não inventa trava nova para esse plano.

## 3. Objetivos e metrica de sucesso

| Objetivo | Como medir (negocio) |
|----------|----------------------|
| O ex-colaborador alcança cada passo pronto pelo menu | Cada item pronto do menu abre a tela descrita em RF-02 a RF-08 |
| Nada é gravado que a API atual não grave | Inscrição coletiva, agendamento e pedido de contato usam as mesmas chamadas de hoje |
| Itens ainda sem produto não fingem funcionar | Os seis itens “Em breve” não abrem página |

ROI numérico: N/A — ainda não estimado. Não há meta de recolocação nesta fatia.

## 4. Escopo

### 4.1 Em escopo

- Menu do usuário USER com os passos do protótipo, mais “Meus Pedidos”, que já funciona e não pode sumir.
- Página de mentorias coletivas (lista e detalhe) com as sessões reais.
- Página “Minhas mentorias” com os compromissos que a agenda da home já busca.
- Entrada de menu para agendar mentoria individual, usando a tela de agenda que já existe por produto.
- Página “Dúvidas sobre a rescisão” no lugar do diálogo da home, com o mesmo pedido de contato.
- Itens de menu para Início, Avaliar Empresa, Simulação de Entrevista, Meu Perfil e Sair, apontando para o que já existe.
- Os seis itens “Em breve” visíveis no menu e sem navegação.

### 4.2 Fora de escopo

- Páginas de Banco de Talentos, Autogestão da Carreira, Canal de Denúncia, Indicação de Vagas, Dicas de Livros e Meu Próximo Passo. Motivo: no protótipo estão como “Em breve” e não há jornada correspondente no front.
- Catálogo fictício de mentorias semanais, contagem de vagas restantes e mentores de exemplo. Motivo: a API devolve sessões com data real; o calendário atual não exibe vagas.
- Fila de dúvidas com status (não visualizada, em andamento, resolvida). Motivo: o sistema só registra um pedido de contato (`laborRiskAlert`).
- Download de documentos da mentoria. Motivo: a agenda não busca arquivo.
- Confirmação “Me Recoloquei” ou “Estou Empreendendo”. Motivo: é a métrica de norte do protótipo, sem fluxo no front.
- Menu de administrador, especialista e empresa. Motivo: o pedido é a área do ex-colaborador.
- Apagar os atalhos da home. Motivo: a home continua sendo o painel; o menu soma um caminho, não substitui o painel nesta fatia.
- Backend novo, banco novo e cópia do código React.

### 4.3 Premissas e dependencias

- Premissa: “Meus Pedidos” permanece porque escondê-lo tiraria uma função que o usuário já usa (`/orders`).
- Premissa: a marca de produto já agendado significa “horário marcado”, não “mentoria já realizada”. O botão da home some quando `product.scheduled` é verdadeiro; isso não é presença na sessão.
- Premissa: inscrição em coletiva continua exigindo vínculo com empresa (`companyId` ou nome da empresa no armazenamento local), como o calendário faz hoje.
- Dependência: API já usada pelo front (`mentoring`, `mentoring/addParticipant`, `mentoring/schedule-list`, `specialists/schedule`, `specialists/schedule-to-user`, `users/updateLaborRiskAlert`).
- Observabilidade Node: N/A — esta entrega é front Vue, não serviço Node.

## 5. Glossario

| Termo | Definicao de negocio |
|-------|----------------------|
| Ex-colaborador | Pessoa demitida que usa a plataforma para se recolocar. No sistema, tipo USER. |
| Mentoria coletiva | Sessão em grupo, com data, mentor e inscrição. Não é o produto individual do pacote. |
| Mentoria individual | Horário de um produto do tipo agendável com um especialista. |
| Produto agendável | Produto do pacote do usuário cujo tipo é SCHEDULED. |
| Adepto | Usuário com empresa vinculada, condição atual para participar de uma coletiva. |
| Pedido de contato | Registro único de que a pessoa quer falar sobre o encerramento do contrato. |
| Em breve | Passo visível no menu que ainda não tem tela. |

## 6. Regras de negocio (RN)

| ID | Regra | Obrigatoria? |
|----|-------|--------------|
| RN-01 | O menu do ex-colaborador lista, nesta ordem: Início, Avaliar Empresa, Banco de Talentos, Agendar Mentoria Individual, Mentorias Coletivas, Minhas Mentorias, Simulação de Entrevista, Dúvidas sobre a Rescisão, Autogestão da Carreira, Canal de Denúncia, Indicação de Vagas, Dicas de Livros, Meu Próximo Passo, Meu Perfil, Meus Pedidos, Sair. | Sim |
| RN-02 | Banco de Talentos, Autogestão da Carreira, Canal de Denúncia, Indicação de Vagas, Dicas de Livros e Meu Próximo Passo aparecem com o rótulo “Em breve” e não navegam. | Sim |
| RN-03 | A lista de mentorias coletivas mostra sessões reais (título, mentor, data). Não mostra vagas restantes nem mentores de exemplo. | Sim |
| RN-04 | Participar de uma coletiva só é possível se a pessoa é adepta, a sessão ainda não passou e ela ainda não está inscrita. A gravação é a mesma inscrição de hoje. | Sim |
| RN-05 | “Minhas mentorias” lista compromissos individuais já marcados e coletivas em que a pessoa está inscrita. Não oferece download de documento. | Sim |
| RN-06 | Agendar mentoria individual lista os produtos agendáveis do usuário. Abrir um produto usa a tela de escolha de especialista e horário que já existe. Se o produto já tem horário marcado, o item mostra “Agendamento realizado” e não oferece novo agendamento por esse atalho. | Sim |
| RN-07 | “Dúvidas sobre a rescisão” pede contato uma vez. Se o pedido já foi feito, a página informa isso e não envia de novo. | Sim |
| RN-08 | Início, Avaliar Empresa, Simulação de Entrevista, Meu Perfil, Meus Pedidos e Sair executam o destino que já existe hoje. | Sim |
| RN-09 | A home continua com os atalhos atuais. O menu não os remove. | Sim |

## 7. Requisitos funcionais (RF / FRD)

| ID | Requisito | Prioridade (MoSCoW) | RNs relacionados |
|----|-----------|---------------------|------------------|
| RF-01 | O sistema deve montar o menu do usuário USER conforme RN-01 e RN-02. | Must | RN-01, RN-02 |
| RF-02 | O sistema deve abrir uma página de mentorias coletivas com lista e detalhe da sessão selecionada. | Must | RN-03, RN-04 |
| RF-03 | O sistema deve inscrever o usuário na coletiva pelo mesmo serviço usado no calendário da home e avisar sucesso ou falha. | Must | RN-04 |
| RF-04 | O sistema deve abrir “Minhas mentorias” com os dois conjuntos que a agenda da home já carrega (individual e coletiva), identificando o tipo de cada item. | Must | RN-05 |
| RF-05 | O sistema deve listar os produtos agendáveis do usuário e levar à rota de agenda já existente daquele produto. | Must | RN-06 |
| RF-06 | O sistema deve abrir uma página de dúvidas sobre a rescisão que confirma o pedido de contato ou informa que ele já existe. | Must | RN-07 |
| RF-07 | O sistema deve ligar Início a `/platform`, Avaliar Empresa a `/survey`, Simulação de Entrevista a `/interviewSimulatorPresentation`, Meu Perfil a `/profile`, Meus Pedidos a `/orders` e Sair ao logout atual. | Must | RN-08 |
| RF-08 | O sistema deve manter os botões e cartões da home. | Must | RN-09 |

## 8. Requisitos nao funcionais (RNF)

| ID | Categoria | Requisito | Criterio / metrica |
|----|-----------|-----------|--------------------|
| RNF-01 | Consistência | Telas novas usam Vue 2, Quasar 1 e os tokens visuais já aplicados na área logada. | Nenhuma tela nova em React ou com paleta própria do protótipo. |
| RNF-02 | Segurança | Chamadas autenticadas seguem o token já usado nas telas atuais. | As requisições novas reutilizam o mesmo cabeçalho `authorization` das telas de origem. |
| RNF-03 | Usabilidade | O rótulo “Em breve” é legível no item de menu. | O texto “Em breve” aparece no item quando o menu não está recolhido ao ícone. |

## 9. User stories e criterios de aceite (Gherkin)

### US-01 — Achar os passos no menu

**Como** ex-colaborador, **quero** ver os passos da recolocação no menu, **para** não depender só dos botões da home.

| ID | Criterio (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-01 | **Dado** um usuário USER logado **Quando** o menu abre **Então** os itens de RN-01 aparecem nessa ordem e os seis de RN-02 trazem “Em breve”. | RF-01, RN-01, RN-02 |
| CA-02 | **Dado** o menu aberto **Quando** a pessoa aciona um item “Em breve” **Então** a rota não muda. | RF-01, RN-02 |

### US-02 — Entrar numa mentoria coletiva

**Como** ex-colaborador adepto, **quero** ver as sessões reais e me inscrever, **para** participar da coletiva certa.

| ID | Criterio (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-03 | **Dado** sessões retornadas por `GET mentoring` **Quando** a pessoa abre Mentorias Coletivas **Então** vê título, mentor e data de cada sessão, sem vagas restantes. | RF-02, RN-03 |
| CA-04 | **Dado** uma sessão futura em que ela ainda não está inscrita e ela é adepta **Quando** confirma participar **Então** o sistema chama `POST mentoring/addParticipant` com e-mail e id da sessão e mostra sucesso. | RF-03, RN-04 |
| CA-05 | **Dado** sessão passada, pessoa já inscrita, ou pessoa sem empresa **Quando** ela tenta participar **Então** a ação fica indisponível. | RF-03, RN-04 |

### US-03 — Ver o que já marquei

**Como** ex-colaborador, **quero** uma página com minhas mentorias, **para** ver individual e coletiva no mesmo lugar.

| ID | Criterio (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-06 | **Dado** horários individuais com status indisponível e coletivas da lista de agenda **Quando** a pessoa abre Minhas Mentorias **Então** os dois grupos aparecem, cada um com o tipo. | RF-04, RN-05 |
| CA-07 | **Dado** a página Minhas Mentorias **Quando** a pessoa procura baixar um documento **Então** não há ação de download. | RF-04, RN-05 |

### US-04 — Agendar mentoria individual

**Como** ex-colaborador, **quero** escolher o produto e o horário, **para** marcar a mentoria individual.

| ID | Criterio (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-08 | **Dado** produtos SCHEDULED ainda sem horário **Quando** a pessoa escolhe um **Então** abre `/products/schedule/{id}` na grade de especialista e horário já existente. | RF-05, RN-06 |
| CA-09 | **Dado** um produto com `scheduled` verdadeiro **Quando** a lista de agendamento mostra esse produto **Então** o texto é “Agendamento realizado” e esse item não abre nova marcação. | RF-05, RN-06 |

### US-05 — Pedir contato sobre a rescisão

**Como** ex-colaborador, **quero** registrar que preciso de contato sobre o encerramento, **para** alguém retomar o assunto.

| ID | Criterio (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-10 | **Dado** `laborRiskAlert` diferente de ALERT **Quando** a pessoa confirma na página de dúvidas **Então** o sistema chama `PUT users/updateLaborRiskAlert` e avisa que a conversa foi solicitada. | RF-06, RN-07 |
| CA-11 | **Dado** `laborRiskAlert` igual a ALERT **Quando** a página abre **Então** não há novo envio e a pessoa vê que o pedido já foi feito. | RF-06, RN-07 |

### US-06 — Usar o que já existia

**Como** ex-colaborador, **quero** que os passos antigos continuem no destino de sempre, **para** não perder pesquisa, simulador, perfil, pedidos e saída.

| ID | Criterio (Given / When / Then) | RFs / RNs |
|----|--------------------------------|-----------|
| CA-12 | **Dado** o menu novo **Quando** a pessoa escolhe Início, Avaliar Empresa, Simulação, Perfil, Meus Pedidos ou Sair **Então** o destino é o de RF-07. | RF-07, RN-08 |
| CA-13 | **Dado** a home **Quando** a pessoa entra em `/platform` **Então** os botões de avaliar, calendário coletivo, agendar produto, trocar serviço e o diálogo antigo de dúvidas continuam presentes. | RF-08, RN-09 |

## 10. Fluxos / casos de uso principais

### Fluxo: Inscrever-se numa coletiva

- **Ator primario:** ex-colaborador adepto
- **Pre-condicoes:** sessão futura em que ele ainda não participa
- **Fluxo basico (passos):** abre Mentorias Coletivas; escolhe a sessão; confirma participar; vê a mensagem de sucesso; a sessão passa a constar como participação.
- **Fluxos alternativos:** sem empresa, sessão passada ou já inscrito: o botão não dispara a chamada.
- **Fluxos de excecao:** a API não confirma: mensagem de erro e a pessoa continua não inscrita na tela.
- **Pos-condicoes:** inscrição gravada pelo serviço atual, ou nada gravado.

### Fluxo: Pedir contato da rescisão

- **Ator primario:** ex-colaborador
- **Pre-condicoes:** ainda não existe alerta de risco trabalhista
- **Fluxo basico (passos):** abre Dúvidas sobre a Rescisão; lê que a equipe entrará em contato; confirma; vê sucesso.
- **Fluxos alternativos:** alerta já existente: a página só informa.
- **Fluxos de excecao:** a API não retorna sucesso: a pessoa pode tentar de novo.
- **Pos-condicoes:** `laborRiskAlert` fica ALERT no armazenamento local quando a API aceita, como o diálogo da home faz hoje.

## 11. Excecoes e erros de negocio

| Situacao | Comportamento esperado | Mensagem / codigo (se houver) |
|----------|------------------------|-------------------------------|
| Falha ao inscrever na coletiva | Não marcar a pessoa como inscrita na tela | “Erro ao confirmar participação!” (texto já usado no calendário) |
| Pessoa sem empresa tenta participar | Ação desabilitada | Sem chamada à API |
| Falha no pedido de contato | Manter o botão de confirmar | Aviso de erro no padrão `showError` da plataforma |
| Usuário sem produto agendável | Lista de agendamento individual vazia, com texto de que não há produto para agendar | Texto fixo na página, sem chamar agenda |
| Lista de coletivas vazia | Página sem cards e com texto de que não há sessão | Texto fixo na página |

## 12. Dados de negocio

| Entidade | Atributos criticos | Regras / validade |
|----------|--------------------|-------------------|
| Sessão coletiva | título, mentor, data, imagem, se a pessoa já participa, se está disponível | Disponível na tela nova segue a regra do calendário: sessão com data já passada não aceita inscrição |
| Inscrição | e-mail do usuário, id da sessão | Só adepto |
| Compromisso individual | data do horário, produto, especialista, status indisponível | Vem da busca que a agenda da home já faz |
| Compromisso coletivo da pessoa | data, sessão, usuário | Vem de `mentoring/schedule-list` |
| Produto agendável | nome, id, se já tem horário marcado | Tipo SCHEDULED |
| Pedido de contato | `laborRiskAlert` = ALERT | Um pedido por usuário |

Não há coluna nova. O banco não muda.

## 13. Integracoes (se houver)

| Sistema | Direcao | Objetivo de negocio | Dados trocados (resumo) |
|---------|---------|---------------------|-------------------------|
| API de mentorias | Out | Listar sessões e inscrever | `GET mentoring`; `POST mentoring/addParticipant` |
| API de agenda | In | Mostrar o que a pessoa já marcou e os horários livres | `GET specialists/schedule`; `GET mentoring/schedule-list`; `GET specialists/schedule-to-user` na tela já existente |
| API de usuário | Out | Registrar pedido de contato | `PUT users/updateLaborRiskAlert` |

## 14. Pontos de investigacao tecnica (para o analista)

| Area | O que investigar | Onde provavelmente esta |
|------|------------------|--------------------------|
| Menu USER | Como um item deixa de navegar e mostra “Em breve” | `src/components/platform/navMenu/menuConfig.js` e o componente que renderiza o menu |
| Coletiva | Confirmar campos `participating`, `mentor`, `date`, `title`, `image` no retorno de `GET mentoring` | `ExternalUserMentoringSchedule.vue` |
| Minhas mentorias | Reusar o recorte de datas e o status UNAVAILABLE da agenda da home | `src/components/platform/home/templates/Schedule.vue` |
| Agendar | De onde a home obtém a lista de produtos SCHEDULED | `HomeUser.vue` e `UserCard.vue` |
| Dúvidas | Onde `laborRiskAlert` é lido no login | `UserCard.vue` e o fluxo de login que grava o armazenamento local |
| Visual | Tokens já usados na área logada | `src/css/platform/` (entrega de visão de usuários) |

## 15. Rastreabilidade (minima)

| User story | RFs | RNs | Criterios de aceite |
|------------|-----|-----|---------------------|
| US-01 | RF-01 | RN-01, RN-02 | CA-01, CA-02 |
| US-02 | RF-02, RF-03 | RN-03, RN-04 | CA-03, CA-04, CA-05 |
| US-03 | RF-04 | RN-05 | CA-06, CA-07 |
| US-04 | RF-05 | RN-06 | CA-08, CA-09 |
| US-05 | RF-06 | RN-07 | CA-10, CA-11 |
| US-06 | RF-07, RF-08 | RN-08, RN-09 | CA-12, CA-13 |

## 16. Cenarios de validacao de regra de negocio (fase dedicada pos-review)

| ID | Cenario | Entrada | Resultado esperado | RN/RF |
|----|---------|---------|--------------------|-------|
| VAL-01 | Menu completo | Usuário USER | Itens de RN-01 na ordem; seis com “Em breve” | RN-01, RF-01 |
| VAL-02 | Em breve não navega | Clique em Banco de Talentos | URL permanece | RN-02, RF-01 |
| VAL-03 | Lista coletiva real | `GET mentoring` com uma sessão | Card com título, mentor e data; sem vagas | RN-03, RF-02 |
| VAL-04 | Inscrição feliz | Adepto, sessão futura, não inscrito | `POST mentoring/addParticipant` e aviso de sucesso | RN-04, RF-03 |
| VAL-05 | Inscrição bloqueada | Sem empresa, ou sessão passada, ou já inscrito | Botão desabilitado, sem POST | RN-04, RF-03 |
| VAL-06 | Minhas mentorias | Um individual UNAVAILABLE e uma coletiva na agenda | Os dois aparecem com tipo; sem download | RN-05, RF-04 |
| VAL-07 | Agendar produto livre | Produto SCHEDULED com `scheduled` falso | Abre `/products/schedule/{id}` | RN-06, RF-05 |
| VAL-08 | Produto já marcado | `scheduled` verdadeiro | Texto “Agendamento realizado”; não abre agenda | RN-06, RF-05 |
| VAL-09 | Sem produto | Lista SCHEDULED vazia | Texto de lista vazia | RN-06, RF-05 |
| VAL-10 | Pedido de contato novo | `laborRiskAlert` ausente | PUT e aviso de conversa solicitada | RN-07, RF-06 |
| VAL-11 | Pedido já feito | `laborRiskAlert` = ALERT | Sem PUT; texto de pedido já feito | RN-07, RF-06 |
| VAL-12 | Destinos antigos | Clique em Início, pesquisa, simulador, perfil, pedidos, sair | Rotas e logout de RF-07 | RN-08, RF-07 |
| VAL-13 | Home intacta | Abrir `/platform` | Atalhos da home ainda visíveis | RN-09, RF-08 |

Execução em 2026-11-28, registrada em `docs/entregas/passos-usuario/EVIDENCIA-VAL-1.md`: VAL-01, 02, 03, 05, 09, 11, 12 e 13 passaram. VAL-06 e VAL-10 passaram no que o ambiente permitiu (lista vazia sem download; tela de confirmar sem disparar o PUT). VAL-04, VAL-07 e VAL-08 ficaram bloqueados por falta de sessão futura e de produto agendável nos usuários de teste. Nenhuma falha de comportamento.

## 17. Assumptions e perguntas abertas

| ID | Tipo (assumption / pergunta) | Texto | Impacto se errado |
|----|------------------------------|-------|-------------------|
| Q-01 | assumption | A marca do produto usa `scheduled` como “horário já marcado”, e o texto na tela é “Agendamento realizado”. | Medio — se o campo significar outra coisa, a pessoa deixa de conseguir remarcar por esse atalho |
| Q-02 | assumption | Sessão coletiva disponível na página nova usa a mesma conta da data que o calendário da home (passado não inscreve). | Medio — uma regra de lotação que a API mande em `available` continuaria ignorada, como hoje |
| Q-03 | assumption | “Meus Pedidos” fica no menu, depois de Meu Perfil e antes de Sair. | Baixo — só posição |
| Q-04 | assumption | Itens “Em breve” não têm página intermediária. | Baixo — se o produto quiser uma tela “em construção”, isso fica para outra entrega |

Não há pergunta que bloqueie o desenho: as quatro decisões acima estão fechadas nesta especificação para o implementador não inventar o comportamento do protótipo de exemplo.

## 18. Historico de revisao

| Versao | Data | Autor | Mudanca |
|--------|------|-------|---------|
| 0.1 | 2026-11-28 | Entrega autônoma | Rascunho inicial a partir da descoberta conferida |
| 0.2 | 2026-11-28 | Entrega autônoma | Status entregue. VAL registrados. Links da revisão. |

Desenho: `docs/arquitetura/ARCH-002-passos-usuario.md`. Revisão de código: `docs/entregas/passos-usuario/REVIEW-1-codigo.md` (fechada, sem bloqueante). Revisão de testes: `docs/entregas/passos-usuario/REVIEW-1-testes.md` (sem bloqueante, aprovada em 2026-11-28). O escopo entregue é o da fatia 1. VAL-04, VAL-07 e VAL-08 não rodaram o caso feliz porque o ambiente de teste não tinha sessão futura nem produto agendável.

## Validacao da especificacao

Validacao: PASS

Itens FAIL: nenhum

Acao: corrigido na redação (stack Vue, sem backend novo, “Em breve” sem página, horário marcado diferente de mentoria realizada).
