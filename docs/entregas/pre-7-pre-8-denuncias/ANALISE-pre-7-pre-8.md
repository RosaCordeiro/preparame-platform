# ANALISE — PRE-7 cruzado com PRE-8 (conflitos e denúncias)

Data: 2026-12-22
Tipo: Novo — descoberta
Modo: entender primeiro (analista). Sem implementação.

## 1. Pergunta

O que precisa existir para o ex-colaborador registrar problemas com a empresa de forma anônima, descrever cada um, marcar como resolvido com data auditável, o Admin cadastrar categorias, e o RH ver somente um relatório por categoria?

## 2. Resposta curta

Hoje não existe canal de denúncia nem painel de conflitos. O menu do usuário já mostra “Canal de Denúncia” como Em breve. O Painel Executivo RH mostra cards e o menu “Gestão de Conflitos” / “Canal de Denúncias” também Em breve.

O pedido novo junta PRE-7 e PRE-8 num fluxo só: o usuário registra; o Admin trata e cadastra categorias; o RH não lê a denúncia e vê só totais por categoria. Isso contradiz o texto atual do Linear, em que o RH abriria o painel Admin e o detalhe do canal.

A recomendação é um único canal, anônimo para a empresa, com três visões (usuário, Admin com autor, RH agregado com mínimo de amostra), e atualizar os cards do PRE-6 para não levarem o RH ao conteúdo.

## 3. Atores e dores

| Ator | Dor / necessidade | Fonte |
|------|-------------------|--------|
| Ex-colaborador (USER) | Relatar problemas com a empresa sem se identificar para ela; acompanhar a lista; marcar resolvido | Pedido do usuário, 2026-12-22 |
| Admin da plataforma | Cadastrar categorias; ver e gerir os registros | Pedido + PRE-7 + PRE-8 |
| RH da empresa (COMPANY_ADMIN) | Ver volume por categoria, sem o texto nem a pessoa | Pedido: “RH não pode ter acesso a essas denúncias”; depois: “RH pode ver um relatório apenas pela categoria” |
| Especialista | Fora deste fluxo | Perfis atuais |

## 4. O que já existe

### Linear (lido em 2026-12-22)

Todos em Backlog, “somente registro — sem implementação”:

- PRE-6 épico do Painel Executivo
- PRE-7 painel Admin de conflitos; destino dos cards RH
- PRE-8 denúncia do usuário + painel Admin + RH abre o detalhe
- PRE-9, PRE-11, PRE-12 cards RH de conflito ligam ao PRE-7
- PRE-10 card RH de denúncias abre o detalhe do PRE-8
- PRE-13 métrica Conflitos Resolvidos / Conflitos Total, fonte provável PRE-7

PRE-11 está Done só na renomeação. O deep-link ficou pendente.

### Produto

- RH vê indicadores agregados da própria empresa; a doc diz que não vê dado pessoal além do necessário para indicadores (`docs/04-plataforma-logada/painel-do-rh-empresa.md`).
- Admin da plataforma tem visão global (`docs/02-quem-usa/perfis-de-acesso.md`).
- “Canal de Denúncia” no menu do usuário está Em breve na branch atual (`docs/04-plataforma-logada/painel-do-ex-colaborador.md`).
- “Dúvidas sobre a Rescisão” já existe: um pedido único de contato, gravando `laborRiskAlert`. Não é lista de problemas, não é anônimo perante o RH no sentido deste pedido, e não tem categoria.

### Código

Branch atual do frontend: `feat/inicio-usuario-biscoito-recolocacao`. Ela tem o menu novo do usuário, inclusive Canal de Denúncia Em breve. Não tem `DashBoardRhMetrics.vue`.

`github/main` tem o Painel Executivo RH. Cards coming soon incluem `newConflictManagement`, `newWhistleblowingChannel` e `laborRiskReduction`. Menu COMPANY_ADMIN: Gestão de Conflitos e Canal de Denúncias com `comingSoon: true`. O menu USER em `github/main` ainda é o antigo (simulador e pedidos).

Backend: módulos accounts, company, clicks, materials, mentoring, orders, products, resume, specialists, interview, fortuneCookie. Nenhuma entidade, rota ou migration de denúncia ou conflito.

Perfis no código: `ADMIN`, `USER`, `SPECIALIST`, `COMPANY_ADMIN`.

### Acesso (fato com risco)

- API: `ensuredAuthenticated` só valida o token. `ensureAdmin` exige `user.type === ADMIN`. Não há middleware `COMPANY_ADMIN`.
- Front: `src/router/index.js` só chama `next()` cedo quando o perfil está na lista; se o perfil não está na lista, o guard cai no `return next()` final e a navegação segue. A proteção de tela hoje depende mais do menu do que do guard.
- Relatório NPS: `COMPANY_ADMIN` e `ADMIN` ignoram a regra de anonimato da pesquisa (`NPSSurveyAnswersUseCase.ts`, `getLaborIssues`). Esse precedente não pode ser copiado para denúncias.

## 5. Escopo

### Dentro (recomendado para a primeira entrega)

- USER autenticado e vinculado a uma empresa cria vários registros, cada um com descrição e categoria. Sem empresa, não registra.
- USER vê só os próprios registros e só ele marca resolvido; o sistema grava a data da resolução.
- Registro anônimo para a empresa: o RH não recebe texto, autor, nem lista.
- ADMIN cadastra categorias globais da plataforma (criar, editar, ativar/desativar).
- ADMIN lista e abre os registros para gestão.
- COMPANY_ADMIN vê relatório só por categoria, e só quando aquela categoria tiver pelo menos 5 registros da empresa.
- Menu USER “Canal de Denúncia” deixa de ser Em breve.
- Cards/menu RH de conflito e denúncia passam a abrir o relatório agregado, não o detalhe.

### Fora (nesta primeira entrega, salvo decisão contrária)

- RH abrir o painel Admin ou o texto da denúncia (PRE-9, PRE-10, PRE-12 como deep-link ao Admin).
- Especialista.
- Mediação, chat, anexo, prazo legal, protocolo externo.
- PRE-13 como card completo, se a métrica resolvidos/total não entrar no relatório por categoria.
- Unificar com “Dúvidas sobre a Rescisão” / `laborRiskAlert`.

## 6. Fluxos principais

1. Admin cadastra categorias.
2. USER abre Canal de Denúncia, escolhe categoria, escreve a descrição, envia.
3. USER vê a lista, abre um item, marca resolvido; a data fica gravada.
4. ADMIN vê a fila, filtra por empresa/categoria/status, lê o conteúdo.
5. RH abre o relatório e vê contagem por categoria da própria empresa, sem lista nominal.

## 7. Dados (proposta, ainda não é modelo aprovado)

| Entidade | Campos mínimos | Regra |
|----------|----------------|-------|
| Categoria | id, nome, ativa | Só ADMIN altera |
| Registro | id, empresa, autor (interno), categoria, descrição, status, criadoEm, resolvidoEm | Autor só o próprio USER e o ADMIN; RH nunca recebe autor nem descrição |
| Relatório RH | categoria, total, resolvidos, abertos | Agregado da empresa do login |

Anonimato: o sistema guarda o autor. O USER vê a própria lista. O Admin vê o autor. A empresa/RH não vê autor nem texto.

## 8. Riscos

- Texto do Linear ainda manda o RH ao detalhe; se implementar o card antigo, quebra a regra nova.
- Guard de rota do front não bloqueia perfil indevido.
- Relatório com uma única denúncia numa categoria pode identificar a pessoa numa empresa pequena. Falta regra de mínimo de amostra.
- Bases divergentes: menu USER novo está na branch atual; Painel RH está em `github/main`.
- `ensureAdmin` recusa COMPANY_ADMIN; o relatório RH precisa de checagem própria no backend, não só no menu.
- Pesquisa NPS já abre exceção de anonimato para COMPANY_ADMIN; não reutilizar esse atalho.

## 9. Fatias de entrega

1. Categorias no Admin + registro do USER (criar, listar os próprios, resolver com data).
2. Painel Admin de gestão dos registros.
3. Relatório RH só por categoria + cards/menu RH apontando para esse relatório.
4. Métrica PRE-13, se não tiver entrado na fatia 3.

Protótipo navegável das três visões antes da especificação.

## 10. Decisões e perguntas abertas

Decidido em 2026-12-22:

1. Anônimo só para a empresa/RH. O Admin da Prepara.me vê quem registrou.
2. PRE-7 e PRE-8 viram um único canal.
3. O RH vê totais por categoria somente quando houver um mínimo de registros.
4. O mínimo é 5 registros na categoria, daquela empresa.
5. Categorias são globais: o Admin cadastra uma lista única da plataforma.
6. Só o usuário que registrou marca como resolvido.

7. Ex-colaborador sem empresa (B2C) não registra. Só quem está vinculado a uma empresa.

Não há pergunta de negócio aberta que bloqueie o protótipo.

## 11. Opções e recomendação

| Opção | O que é | Quando faz sentido |
|-------|---------|-------------------|
| A | Um canal só: denúncia anônima = conflito do PRE-7/PRE-8 | Recomendada. O pedido falou em problemas, denúncias e categorias no mesmo fluxo |
| B | Dois módulos: conflitos (PRE-7) e denúncias (PRE-8) | Só se o negócio tratar os dois de jeitos diferentes |
| C | Só PRE-7 Admin, sem tela do usuário | Não atende o pedido atual |

Recomendação: opção A, RH só no agregado, Admin gere categorias e registros, USER resolve com data.

## 12. Próximo passo

Não implementar ainda. Entendimento de negócio fechado em 2026-12-22. Protótipo: `mocks/mock-canal-denuncias.html`. Próximo passo: especificação, depois da leitura do protótipo.

## 13. Frentes executadas

| Frente | Quem | Modelo | Nível |
|--------|------|--------|-------|
| Linear PRE-6 a PRE-13 | este chat | sessão | — |
| Docs de produto e perfis | este chat | sessão | — |
| Código front `github/main` e branch atual; backend | este chat | sessão | — |
| Guards de perfil e precedente de anonimato NPS | este chat | sessão | — |
