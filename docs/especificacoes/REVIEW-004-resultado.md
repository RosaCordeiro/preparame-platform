# REVIEW-004 — Resultado code review (SPEC-004)

| Campo | Valor |
|-------|-------|
| Data | 2026-12-27 |
| Branch | `feat/canal-denuncias` (front e backend) |
| Alvo | SPEC-004 v0.1 / ARCH-004 v0.1 |
| Diff base | working tree vs HEAD da branch; painel RH comparado com `github/main` (front) e `github/master` (backend) |
| Revisor | chat direto; subagent `revisor-codigo` indisponível nesta sessão |
| Veredito | Fechado para esta entrega. Achados importantes corrigidos. Nits como débito; gaps de teste corrigidos em 2026-12-28 (TEST-004). |

## Escopo revisado

- Backend: módulo `src/modules/whistleblowing`, middlewares `ensureUser`/`ensureCompanyAdmin`, migration, rotas `/whistleblowing`, rotas RH `/reports/exEmployeeEvaluation` e `/reports/realocationTimeline`.
- Front: páginas do canal, menus, cards RH, rotas `/canal-denuncia`, `/whistleblowing-*`, `/rh/canal-denuncias`.
- Re-review após correção: `quasar.conf.js`, `whistleblowingApi.js`, listas USER/ADMIN, `resolveReportCompanyId.ts` e controllers RH portados.
- Fora de escopo consciente: CORS global `*`, guard global do router, login, hub/SC, PRE-13.

## Checklist CR1–CR17

| # | Status | Nota |
|---|--------|------|
| CR1 | OK | Branch `feat/canal-denuncias` ok. `quasar.conf.js` voltou a `http://localhost:3334`. `package.json` declara `apexcharts`; `yarn.lock` e `package-lock.json` já existiam e o README aceita yarn ou npm, então os dois locks ficam alinhados. |
| CR2 | OK | RN-01..15 e rotas do ARCH presentes. Admin de categorias ficou em uma página só, equivalente ao CRUD do ARCH. `swagger.json` do ARCH não foi atualizado; o arquivo atual não lista as rotas recentes da plataforma. |
| CR3 | OK | Create/list/resolve, 404 de id alheio, mínimo 5, categoria inativa e resolução irreversível conferidos. Listas USER/ADMIN agora percorrem as páginas (`getAllPages`, limit 50). Ambiente de teste: 69 registros do USER e 69 do ADMIN. |
| CR4 | OK | Sem segredo novo no módulo do canal. |
| CR5 | OK | 13 rotas com `ensuredAuthenticated` + perfil. Sem token: 401. Id de outro USER: 404. Hub/SC N/A pela SPEC A-03. Rotas RH portadas: COMPANY_ADMIN usa a empresa do login; USER/SPECIALIST: 403; query `companyId` falsa no RH devolve o mesmo corpo da chamada sem query. |
| CR6 | OK | TypeORM/query builder no canal. Relatórios RH portados usam SQL com parâmetro em recolocação; avaliação usa SQL fixo sem input concatenado. Vue interpola texto, sem `v-html`. |
| CR7 | OK | Prefixo `/whistleblowing`, 201 no create, 404 no id alheio, `{ message }` no erro. `ensureAdmin` segue o 400 já usado pela API. |
| CR8 | OK | UUID, varchar/text, CHECK de status e `resolved_at`, FK RESTRICT, índices. Sem seed de categoria. |
| CR9 | OK | Repo não usa `@clamed/logger`. Módulo do canal sem `console.log`. |
| CR10 | OK | Use cases lançam `AppError`. Front usa `showError`. |
| CR11 | OK | Controllers finos, use cases com porta, SQL no repositório. ADR-01 respeitado. |
| CR12 | OK | 8 testes unitários nos fluxos críticos (create, get, resolve, relatório RH). Gap: sem teste HTTP das 13 rotas; fica para a Fase 7. |
| CR13 | OK | `yarn lint` no front passou. Testes unitários do módulo: 8 passed. Backend não tem script `lint`; o `.editorconfig` pede CRLF e o código novo do canal está em LF, igual aos middlewares já existentes. |
| CR14 | N/A | Compose/Dockerfile/CI não tocados. |
| CR15 | OK | `quasar.conf.js` de desenvolvimento usa `http://localhost:3334`. UI conferida chamando `localhost:3334`. |
| CR16 | N/A | Não-SAP. |
| CR17 | OK | Diff do canal não introduz CORS `*`, campo extra no relatório RH, nem log de descrição/token. `SEGURANCA-SI.md` segue com PENDENTE de deploy (CORS global, SI-5 na Fase 7). |

## Achados

| Severidade | Onde | Problema | Correção sugerida | Status |
|------------|------|----------|-------------------|--------|
| importante | `preparame-platform/quasar.conf.js` | API de desenvolvimento apontava para o IP local desta máquina. | Voltar `API` para `http://localhost:3334` antes de qualquer commit/merge. | corrigido |
| importante | `preparame-platform/package-lock.json` e `yarn.lock` | Os dois locks mudaram com `apexcharts`. | Manter os dois locks alinhados: ambos já pertenciam ao repo e o README aceita yarn ou npm. | corrigido |
| importante | `UserChannelPage.vue`, `AdminCategoriesPage.vue`, `AdminReportsPage.vue` | A UI pedia só `page=1&limit=50` e não paginava. | Pedir as páginas seguintes até completar `total`. | corrigido |
| importante | `ExEmployeeEvaluationController` e `RealocationTimelineController` | Qualquer token autenticado podia informar `companyId` na query. | Amarrar COMPANY_ADMIN à empresa do login, como o relatório do canal. | corrigido |
| nit | `ensureAdmin.ts` | Recusa não-ADMIN com 400, não 403. | Opcional: 403. A SPEC aceita o erro já usado pela API. | aberto |
| nit | `swagger.json` | ARCH pedia o contrato; o arquivo não documenta o canal. | Atualizar se o swagger voltar a ser mantido. | aberto |
| nit | testes | Faltam testes HTTP das rotas e dos demais use cases. | Cobrir na Fase 7. | parcial — contrato 401 entrou; matriz por perfil ficou no REVIEW-TESTES-004 |

Nenhum achado bloqueante de autenticação, isolamento do USER ou vazamento do relatório RH.

## Débitos aceitos

- CORS `*` global permanece PENDENTE no `SEGURANCA-SI.md`, fora desta feat pelo ARCH-004.
- Nits de `ensureAdmin` 400 e `swagger.json` seguem abertos, sem bloquear.
- Gaps de cobertura automática do REVIEW-TESTES-004: o usuário aceitou ao escolher seguir para documentação em 2026-12-27.

## Riscos

- Deploy continua bloqueado pelos PENDENTE da SI.
- Sem paginação na API o teto continua 50 por página; a UI agora junta as páginas.

## Histórico

| Data | Nota |
|------|------|
| 2026-12-22 | Review inicial — veredito Quase. `revisor-codigo` indisponível; revisão feita neste chat. |
| 2026-12-27 | Achados importantes corrigidos e re-revisados. UI: USER 69 cards, ADMIN 69 linhas, API em localhost:3334. COMPANY_ADMIN ignora `companyId` de outra empresa nas rotas RH portadas. Veredito: pronto para aceite. |
| 2026-12-27 | Review fechado após aceite, testes e revisão de testes. Débitos de cobertura aceitos pelo usuário. |

## Próxima fase

Documentação (Fase 9), depois encerramento.
