# PACOTE-1-v2 — Passos da área do ex-colaborador

## O que mudou

A v1 deixava seis detalhes de tela para o implementador inventar. A v2 fecha os seis, no desenho (seção “Fechamento das lacunas de leitura”) e aqui:

- Sessão da query que não existe: frase “Esta sessão não está na lista.” Sem participar.
- O id da query compara como texto (`String`).
- Coletivas na ordem da API. Produtos na ordem depois de somar a quantidade, sem ordenar por nome.
- Enquanto a lista não chegou: só o indicador de espera. Texto de vazio só depois.
- Contato já pedido: só “Seu pedido de contato já foi registrado.”
- Sem título: “N/A”. Sem nome de produto: “Serviço não identificado”. Sem id de produto: a linha não abre a agenda.

Fonte para o infográfico do plano. Não acrescentar decisão fora deste arquivo.

## 1. Pedido

O ex-colaborador não acha os próximos passos: o menu só tem simulador e pedidos, e o resto está em botões da home. O protótipo organiza esses passos num menu. Esta fatia traz essa organização e usa o que o sistema já grava. Não copia os dados de exemplo do protótipo.

## 2. Fluxo do processo

Hoje:

1. A pessoa entra em `/platform`.
2. Avalia a empresa, abre o calendário de coletivas, agenda um produto ou pede contato sobre a rescisão por botões da home.
3. Perfil e sair ficam na barra de cima.

Depois:

1. O menu lista os passos, na ordem do protótipo, e mantém Meus Pedidos.
2. Seis itens mostram “Em breve” e não abrem página.
3. Coletivas, minhas mentorias, agendar individual e dúvidas abrem página própria.
4. Início, pesquisa, simulador, perfil, pedidos e sair continuam no destino de hoje.
5. A home e os botões dela continuam.

## 3. O que muda

- Menu do usuário USER, só esse perfil.
- Página de mentorias coletivas: sessões reais (título, mentor, data). Participar só se tem empresa, a sessão não passou e a pessoa ainda não está inscrita. Sem vagas restantes.
- Página Minhas mentorias: horários individuais já marcados e coletivas da agenda. Sem download, nota ou cancelamento.
- Página Agendar mentoria individual: produtos do pacote que se agendam. Sem horário, abre a grade que já existe. Com horário, o texto é “Agendamento realizado” e não abre de novo.
- Página Dúvidas sobre a rescisão: um pedido de contato. Se já foi feito, a página só avisa.
- Itens Em breve no menu, sem rota: Banco de Talentos, Autogestão da Carreira, Canal de Denúncia, Indicação de Vagas, Dicas de Livros, Meu Próximo Passo.
- Textos de borda, na ordem acima: sessão inexistente, comparação do id, ordem das listas, espera do carregamento, frase única quando o contato já foi pedido, título ou nome vazio. O desenho repete isso na seção “Fechamento das lacunas de leitura”.

## 4. Banco de dados

Não. Nenhuma tabela e nenhuma coluna. A tela lê e grava o que a home já lê e grava.

## 4-A. Tecnologia e objetos

Stack: Vue 2.6, Quasar 1, Options API. API em `baseApiUrl` (em desenvolvimento, `http://localhost:3334`). Sem TypeScript e sem serviço novo.

Contratos (quem chama):

- `GET /mentoring` — página de coletivas.
- `POST /mentoring/addParticipant` com e-mail e id da sessão — só ao participar.
- `GET /specialists/schedule` com usuário, status indisponível e intervalo de datas — minhas mentorias, lado individual.
- `GET /mentoring/schedule-list` com os mesmos filtros — minhas mentorias, lado coletivo.
- `GET /users/products` — lista de produtos para agendar. Já existe na home.
- `GET /specialists/schedule-to-user` — continua só na grade que já existe. A página nova não chama.
- `PUT /users/updateLaborRiskAlert` com `laborRiskAlert: ALERT` — pedido de contato. Sucesso quando a API responde 204.

Rotas novas: `/passos/mentorias-coletivas` (detalhe na query `sessao`), `/passos/minhas-mentorias`, `/passos/agendar-mentoria`, `/passos/duvidas-rescisao`. A grade continua em `/products/schedule/{id}`.

Objetos:

| Objeto | Ação |
|--------|------|
| `src/utils/logoutPlatform.js` | Criar. Mesmas chaves que a barra já apaga, e volta para `/login`. |
| `src/components/platform/userSteps/CollectiveMentoringPage.vue` | Criar. Lista e detalhe da coletiva. |
| `src/components/platform/userSteps/MyMentoringsPage.vue` | Criar. Lista só leitura. |
| `src/components/platform/userSteps/ScheduleIndividualPage.vue` | Criar. Lista de produtos agendáveis. |
| `src/components/platform/userSteps/LaborRiskContactPage.vue` | Criar. Pedido de contato único. |
| `src/components/platform/navMenu/menuConfig.js` | Alterar. Só a lista USER. |
| `src/components/platform/navMenu/SideNavMenu.vue` | Alterar. Clique em “Em breve” não navega; Sair chama o logout único. |
| `src/router/platform/platform.route.js` | Alterar. Quatro rotas. |
| `src/components/platform/toolbar/Toolbar.vue` | Alterar. Logout usa a função única. |
| `src/components/platform/toolbar/ToolbarMobile.vue` | Alterar. O mesmo logout. |
| Home, calendário, agenda, grade de horário, menus dos outros perfis, utils de API | Não tocar. |

## 5. Mocks

`docs/entregas/passos-usuario/mocks/mock-passos-usuario.html` — menu, quatro páginas novas e destinos que já existem. Dados de exemplo. Itens “Em breve” não trocam a tela.

## 6. Riscos e perguntas abertas

- “Agendamento realizado” significa horário marcado, não mentoria já feita. A home e a página nova podem divergir se o campo vier noutro sentido. A home não será ajustada nesta fatia.
- Sessão coletiva “disponível” segue a conta de data do calendário atual (passado não inscreve), inclusive o ajuste de 3 horas. Lotação que a API mande continua ignorada, como hoje.
- Plano de aposentadoria esconde pesquisa e dúvidas na home. O menu não cria essa trava: o item abre a página mesmo assim.
- Perguntas de negócio desta fatia estão fechadas. Não há pergunta aberta bloqueante.

Fora de propósito: páginas dos seis itens “Em breve”, documentos da mentoria, fila de dúvidas com status, confirmação “Me Recoloquei”, backend novo, menu de admin, especialista e empresa.

## 7. Evidencias

- Descoberta: `docs/entregas/passos-usuario/RESUMO-DESCOBERTA.md` (conferência OK).
- Especificação: `docs/especificacoes/SPEC-002-passos-usuario.md` (conferência OK).
- Desenho: `docs/arquitetura/ARCH-002-passos-usuario.md` (conferência OK).
- Estado: `docs/entregas/passos-usuario/ESTADO-1.md`.
- Código de origem: `menuConfig.js`, `ExternalUserMentoringSchedule.vue`, `home/templates/Schedule.vue`, `UserCard.vue`, `scheduleProducts/ScheduleSpecialistsList.vue`, `Toolbar.vue`.
