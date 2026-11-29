## Resumo da Descoberta

- **Pedido original:** ajustar toda a visão de usuários da plataforma Prepara.me (layout, padrão, clareza, praticidade para ex-colaboradores), com referência no RH; sem mudar funcionalidades no geral.
- **Objetivo de negócio:** ex-colaboradores (e demais perfis na visão de usuários) entendem rápido o que está disponível e conseguem agir com menos atrito; telas alinhadas ao visual do painel do RH.
- **Atores / sistemas envolvidos:** USER (ex-colaborador), ADMIN, SPECIALIST, COMPANY_ADMIN; frontend Vue 2.6 + Quasar 1; API externa (sem mudar contrato).
- **Gatilho:** uso diário pós-login — sobretudo home `/platform` do USER; também gestão admin `/users` e rota `/profile`.
- **O que muda (esperado):** layout, hierarquia visual, padrão de cards/espaçamento/rótulos e clareza do “o que posso usar agora”; home do ex-colaborador como prioridade de praticidade.
- **Fora de escopo (conhecido até aqui):** novas regras de negócio; novos endpoints; redesenhar o dashboard analítico do RH (é a referência); mudar permissões/menus de perfil.
- **Restrições / dependências:** stack Vue 2 + Quasar 1; reaproveitar componentes existentes; sem workbook `.ai/`; referência visual em `DashBoardAnswers` + cards `home/company/*` (Montserrat, gradientes marca, cards arredondados, filtros claros).
- **ROI / benefício esperado:** N/A — ainda não estimado (ganho qualitativo: praticidade e clareza).
- **Classificação preliminar:** feat (melhoria de UX/UI de telas existentes)

### Evidências (código)

| Achado | Evidência |
|---|---|
| RH = dashboard com filtros + cards métricos | `HomeCompany.vue` → `DashBoardAnswers.vue`; cards `NpsCard.vue` etc. |
| Tokens RH: Montserrat, gradiente `#5C31AC`→`#16AB7D`, `#1a27b7`→`#ff4690`, radius ~10–25px | `home/company/*.vue`, estilos em `DashBoardAnswers.vue` ~1624+ |
| Home USER: welcome + sidebar de banners coloridos + agenda + cards misturados | `HomeUser.vue`, `UserCard.vue` (vários `q-banner` CTAs) |
| Clareza fraca: CTAs em banners empilhados; kit pro comentado; mentoria individual `v-if="false"` | `HomeUser.vue` ~88–97; `UserCard.vue` ~4–100 |
| `/profile` rota existe, componente vazio | `users.route.js`; `UserProfile.vue` |
| Admin `/users`: CRUD genérico denso; create bloqueado; save com `console.log` | `UsersQueryCrud.vue`, `UsersRegisterCrud.vue` |
| SPECIALIST home = só agenda; COMPANY_ADMIN menu mínimo (dashboard + perguntas) | `HomeSpecialist.vue`, `menuConfig.js` |
| COMPANY_ADMIN “pessoas” via funcionários (CRUD), não `/users` | `CompanyEmployeesQueryCrud.vue` |

### Confiança
Alta nos arquivos mapeados. Média em “o que o usuário chama de RH bonitinho” (dashboard vs também CRUD funcionários).

### Decisão pós-descoberta
- 2026-11-22 — Completar `/profile` com dados pessoais já existentes (sem campos novos). Opção 1 do usuário.
