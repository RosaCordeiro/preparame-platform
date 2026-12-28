# REVIEW-TESTES-004 — Revisao de testes automatizados

- **Branch:** `feat/canal-denuncias` (front `preparame-platform` e backend `prepara-me-backend`)
- **Base:** working tree da branch vs evidência da Fase 7 (`TEST-004-resultado.md` + `evidencias-fase7/`)
- **SPEC/CORR:** SPEC-004 v0.1 (`docs/especificacoes/SPEC-004-canal-denuncias.md`); ARCH-004; VAL-004 (aceitou); REVIEW-004 (achados importantes corrigidos)
- **Data:** 2026-12-27
- **Model:** cursor-grok-4.6-medium
- **Evidencia Fase 7:** `docs/especificacoes/TEST-004-resultado.md` e `docs/entregas/pre-7-pre-8-denuncias/evidencias-fase7/`

## Veredito

`Corrigir testes`

## Resumo

A Fase 7 rodou de verdade: o recorte `src/modules/whistleblowing` passou 5 suites / 13 testes; os 4 unitários do canal também passaram na suite completa. Não há sinal de teste adaptado ao bug (RT5). O `npm test` do backend com exit 1 é débito pré-existente (34 suites antigas que não compilam), não regressão desta feat. O risco é cobertura: a regra do mínimo 5 (HAVING no repositório) não é exercitada; não há teste de resolve por outro autor, isolamento entre empresas, 403/404 HTTP por perfil, nem regressão dos fixes do REVIEW-004 (`getAllPages`, `resolveReportCompanyId`). O front só tem placeholder `No test specified`. Sem esses testes a suite não protege o núcleo da SPEC-004.

## Evidencia de execucao

| Item | Valor |
|------|--------|
| Comando | backend `npm test` |
| Exit code | 1 |
| Pass / fail / skip | 56 suites: 22 passed, 34 failed; 48 testes passed, 0 skip. Specs do canal no log: PASS `CreateReport`, `ResolveReport`, `GetMyReport`, `CompanyReport`. Falhas: `failed to run` por TS em módulos antigos (`CompaniesRepositoryInMemory`, `ProductsRepositoryInMemory`, `CreateSpecialistUseCase`, etc.). `WhistleblowingAuth.contract.spec.ts` **não** aparece neste log (o contrato foi acrescentado depois da suite completa). |
| Observacao | Log: `evidencias-fase7/backend-jest.log`. Exit 1 **não** é falha introduzida pelo canal. |

| Item | Valor |
|------|--------|
| Comando | backend `npm test -- src/modules/whistleblowing` |
| Exit code | 0 |
| Pass / fail / skip | 5 suites, 13 testes passed (8 unitários + 5 de contrato). 0 fail / 0 skip. |
| Observacao | Log: `evidencias-fase7/backend-whistleblowing.log`. Contrato HTTP bateu em `127.0.0.1:3334` (~15 s). |

| Item | Valor |
|------|--------|
| Comando | front `yarn lint` |
| Exit code | 0 |
| Pass / fail / skip | ESLint ok |
| Observacao | `evidencias-fase7/front-lint.log` |

| Item | Valor |
|------|--------|
| Comando | front `npm test` |
| Exit code | 0 |
| Pass / fail / skip | `echo "No test specified" && exit 0` — **não há suite** |
| Observacao | `evidencias-fase7/front-test.log`. Placeholder do `package.json`. |

| Item | Valor |
|------|--------|
| Comando | `npm audit --omit=dev` (front e backend) |
| Exit code | 1 nos dois |
| Pass / fail / skip | backend: 41 vulns (5 critical, 20 high, 15 moderate, 1 low); front: 11 vulns (2 critical, 4 high, 4 moderate, 1 low) |
| Observacao | Pré-existente; correção pede upgrade de stack (fora desta feat). `trivy` e `semgrep` não instalados. |

## Mapeamento testes vs SPEC-004 / VAL / delta

| ID | O que a spec exige | Teste automatizado | Julgamento |
|----|--------------------|--------------------|------------|
| VAL-01 / CA-01 / RF-01 | USER com empresa cria aberto | `CreateReportUseCase.spec` happy path (status OPEN, trim da descrição) | Parcial — não asserta `company_id`/`author_id` gravados a partir do usuário |
| VAL-02 / CA-02 / RF-04 | USER sem empresa não grava | `CreateReportUseCase.spec` recusa + `create` não chamado | Parcial — só `toBeInstanceOf(AppError)`, sem `CHANNEL_REQUIRES_COMPANY`; `ListMyReportsUseCase` sem spec |
| CA-03 / RN-02 | Descrição vazia recusa | `CreateReportUseCase.spec` `"   "` → `DESCRIPTION_REQUIRED` | OK |
| VAL-09 / CA-08 / RN-10 | Categoria inativa | `CreateReportUseCase.spec` → `CATEGORY_NOT_AVAILABLE` | OK no create; listagem de ativas sem spec |
| VAL-03 / CA-04 / RN-03 | Isolamento da lista; id alheio 404 | `GetMyReportUseCase.spec` 404 `Report not found` | Parcial — detalhe sim, lista (`findByAuthorPaginated`) não |
| VAL-04 / CA-05 / RN-04 | Autor resolve + data | `ResolveReportUseCase.spec` happy | Parcial — `resolvedAt` só `toBeTruthy()` |
| CA-06 / RN-05 | Já resolvido não reabre | `ResolveReportUseCase.spec` `REPORT_ALREADY_RESOLVED` + `resolve` não chamado | OK |
| Exceção SPEC §11 | Outro USER/RH resolve → recusa | Nenhum | Gap |
| VAL-05 / CA-10 / RN-07 | ≥ 5 aparece, sem texto/autor | `CompanyReportUseCase.spec` | **Não cobre a regra** — mock já devolve 5; HAVING não roda |
| VAL-06 / CA-11 | 4 registros → linha ausente | Nenhum | Gap |
| VAL-07 / CA-12 / RN-08 | Empresa B não entra no RH A | Nenhum (só `toHaveBeenCalledWith("company-a", 5)`) | Gap |
| VAL-08 / CA-13 / RF-08 | RH lê detalhe → recusa sem descrição | Nenhum | Gap (VAL manual passou) |
| VAL-10 / CA-09 / RN-11/12 | Admin vê autor; não resolve | Nenhum | Gap |
| CA-07 / RF-05 / RN-09 | Admin CRUD categorias | Nenhum | Gap |
| RF-11 / RN-15 | SPECIALIST 403 | Nenhum (VAL manual) | Gap |
| RNF-01 | Sem token / token falso → 401 | `WhistleblowingAuth.contract.spec.ts` (canal, report, admin, rotas RH portadas) | OK no recorte; não entrou no log da suite completa |
| RNF-04 | Rotas admin só ADMIN | Contrato só 401; sem 403 por perfil | Gap |
| RF-09 / CA-14, RF-10 / CA-15 | Menus | Front sem suite | Gap consciente do repo, não automatizado |
| REVIEW-004 | `getAllPages` (limit 50, junta páginas) | Nenhum | Gap de regressão |
| REVIEW-004 | `resolveReportCompanyId` ignora `companyId` na query do RH | Contrato só 401 nas rotas RH | Gap de regressão |

## Achados

| Sev. | Arquivo | Problema | Correcao sugerida | Destino |
|------|---------|----------|-------------------|---------|
| importante | `prepara-me-backend/src/modules/whistleblowing/useCases/companyReport/CompanyReportUseCase.spec.ts` + `WhistleblowingReportsRepository.ts` | RN-07/VAL-05/06/07 não são testadas. O spec mocka `countByCompanyAndCategory` com um item já filtrado e só checa a chamada `(company-a, 5)` e ausência de `description` no objeto mockado (tautologia). O `HAVING COUNT(*) >= :minimum` e o `WHERE company_id` nunca executam. | In-memory (ou integração) com 4 vs 5 da empresa A e 5 da empresa B; assertir linha presente/ausente e DTO só com `categoryId`, `categoryName`, `total`, `resolved`, `open`. | testes |
| importante | `ResolveReportUseCase.spec.ts` | SPEC §11 / RN-04: outro autor (e, via HTTP, RH/ADMIN) deve ser recusado. O use case já faz `author_id !== userId` → 404; o spec não cobre. | Caso `execute(outroUserId, reportId)` → `Report not found` 404 e `resolve` não chamado. | testes |
| importante | `src/modules/whistleblowing/http/` (contrato ou supertest) | REVIEW CR12 pediu testes HTTP na Fase 7; só entrou 401. Faltam: USER/RH/SPECIALIST em `/admin/*` (400/403), RH em `/reports/mine/:id` e `/admin/reports/:id` (VAL-08), ADMIN em PUT resolve (403), SPECIALIST em `/categories` (RF-11). Autorização por perfil é o núcleo de RNF-02/04/10. | Matriz mínima de status por rota × perfil, sem exigir 13 rotas × todos os verbos. | testes |
| importante | `prepara-me-backend/src/reports/resolveReportCompanyId.ts` | Fix do REVIEW-004 (RH amarrado à empresa do login; query `companyId` falsa ignorada) sem teste que falharia antes do fix. | Spec do helper (ou do controller): COMPANY_ADMIN com query de outra empresa devolve o `companyId` do login; USER/SPECIALIST 403. | testes |
| importante | `preparame-platform/src/components/platform/whistleblowing/whistleblowingApi.js` | `getAllPages` foi o outro fix importante do REVIEW-004 (antes só `page=1`). Front `npm test` é placeholder; regressão de paginação volta invisível. | Extrair/testar `getAllPages` com axios mockado: 2 páginas, `total` 69, concatena; para no `items.length === 0`. Sem mudar a stack do front (não introduzir Jest/Vue Test Utils se o repo não tiver). Se o repo recusar qualquer runner no front, documentar débito explícito e cobrir o contrato de `total`/`items` na API. | testes |
| importante | `ListMyReportsUseCase` (sem spec) | VAL-03 / RN-03: isolamento da **lista**. Só o get por id está coberto. | Spec: repositório recebe o `userId` do token; USER sem empresa → `CHANNEL_REQUIRES_COMPANY` e não lista. | testes |
| sugestao | `CreateReportUseCase.spec.ts` | Recusa sem empresa não trava a mensagem. Happy path não asserta `create` com `author_id` e `company_id` do usuário. | `rejects.toMatchObject({ message: "CHANNEL_REQUIRES_COMPANY" })`; `toHaveBeenCalledWith` no `create`. | testes |
| sugestao | `ResolveReportUseCase.spec.ts` | `expect(result.resolvedAt).toBeTruthy()` não garante data persistida. | Assertir `resolvedAt` instância de `Date` (ou ISO) e `status === "RESOLVED"`. | testes |
| sugestao | `WhistleblowingAuth.contract.spec.ts` | Depende de API viva em `:3334`; não rodou na suite completa (arquivo ausente no log de 56 suites). No CI sem API o recorte quebra; no `npm test` default o contrato pode ficar fora do hábito. | Marcar como teste de contrato opt-in (env `CONTRACT_API_URL`) **ou** garantir que a suite completa o colete; não deixar 401 só no recorte manual. | testes |
| sugestao | Specs antigos (`ListProductUseCase.spec.ts`, `*Company*.spec.ts`, `CreateSpecialistUseCase.spec.ts`, …) | Suite completa exit 1: 34 `failed to run` por tipos. Não é desta entrega; mascara regressão futura (sinal de vermelho permanente). | Débito consciente: corrigir in-memory **fora** desta feat, ou excluir specs mortos do `testMatch` com acordo do time. | testes |
| sugestao | Front `package.json` `test` | `No test specified` exit 0. RF-09/10 e telas só no VAL manual. | Aceitar como débito de plataforma (sem suite) **desde que** os gaps de API acima existam. Não pedir Vue 3 / runner novo nesta feat. | testes |

Nenhum achado de **código de produto** nesta revisão: VAL-004 passou; RT5 não viu expectativa enfraquecida para coincidir com bug. Destino dos itens acima: **testes**.

## Checklist RT1–RT12

| # | Status | Nota |
|---|--------|------|
| RT1 | OK | Logs da Fase 7 conferidos. Recorte canal exit 0 (13/13). Suite completa exit 1 documentado. Front lint 0; front test placeholder 0. Audit 1 pré-existente. |
| RT2 | FALHA | Unitários cobrem create/get/resolve happy + algumas recusas. Não cobrem VAL-05/06/07/08/10, RF-05/11, menus, nem os dois fixes do REVIEW-004. TEST-004 não registra esses gaps como débito consciente (só as 34 suites antigas e SI-5). |
| RT3 | FALHA | Bordas úteis: descrição vazia, categoria inativa, já resolvido, id alheio no get. Faltam: 4 vs 5, outra empresa, resolve alheio, 403 por perfil, listagem B2C. |
| RT4 | OK | Sem `skip`/`only`/`todo`/`xit` nos specs do canal. Suites não estão vazias. Placeholder do front é o script npm, não um spec oco do canal. |
| RT5 | OK | Asserts não foram relaxados para um bug. `toBeTruthy` e mock tautológico são fraqueza (RT6/RT7), não adaptação ao erro. Produto no VAL está alinhado à spec (404 alheio, HAVING 5, 401). |
| RT6 | FALHA | `CompanyReportUseCase` mocka a porta que implementa a regra de negócio. Isolamento USER no get está no use case (OK). Create/resolve não mockam o SUT. |
| RT7 | FALHA | `resolvedAt` genérico; recusa B2C só `AppError`; anti-`description` no relatório contra fixture sem o campo. Contrato 401 tem asserts de status (e mensagem na maioria). |
| RT8 | OK | Describes/its em comportamento (`refuses USER without company`, `returns 404 when the report belongs to another USER`, `returns 401 when …`). |
| RT9 | FALHA | Contrato HTTP contra processo externo em `:3334` — flakiness ambiental óbvia. Unitários sem clock/sleep/ordem. |
| RT10 | OK | Jest `**/*.spec.ts` ao lado dos use cases, padrão do backend. Contrato em `http/` é extra, aceitável. Front sem runner é o padrão atual do repo, não uma invenção desta branch. |
| RT11 | FALHA | Bugs corrigidos na review (`getAllPages`, `resolveReportCompanyId`) sem teste que falharia antes. 401 do canal é regressão útil de RNF-01, só no recorte. |
| RT12 | FALHA | Débito da suite antiga e SI-5 está no TEST-004. Gaps de RN-07, HTTP por perfil e regressão do REVIEW-004 **não** estão assumidos como débito; foram deixados em silêncio. |

**Gate:** RT1 OK, RT5 OK — não bloqueia por adaptação ao bug nem por suite inventada. RT2/RT6/RT11 falham: **não** seguir para Documentação até corrigir os testes listados ou o usuário aceitar débito explícito.

## HANDOFF_CORRECAO

```text
- [importante] CompanyReportUseCase.spec.ts / repositório — cobrir VAL-05/06/07: 4 oculto, 5 visível, empresa B isolada, DTO sem description/autor (destino: testes)
- [importante] ResolveReportUseCase.spec.ts — recusa de outro author_id com 404 e sem resolve (destino: testes)
- [importante] contrato HTTP ou equivalente — matriz mínima 403/400/404 por perfil (RH detalhe, não-ADMIN em /admin, SPECIALIST, ADMIN no resolve) (destino: testes)
- [importante] resolveReportCompanyId.ts — regressão do REVIEW-004: COMPANY_ADMIN ignora query companyId (destino: testes)
- [importante] getAllPages (whistleblowingApi.js) — regressão do REVIEW-004: percorre páginas até total (destino: testes)
- [importante] ListMyReportsUseCase.spec.ts — isolamento da lista + B2C CHANNEL_REQUIRES_COMPANY (destino: testes)
- [sugestao] CreateReportUseCase.spec.ts — mensagem CHANNEL_REQUIRES_COMPANY e create com author/company do usuário (destino: testes)
- [sugestao] suite completa exit 1 — débito antigo, fora do escopo desta feat; não silenciar no TEST/REVIEW-TESTES (destino: testes)
```

## Historico

| Data | Acao |
|------|------|
| 2026-12-27 | Fase 8 — primeira revisão de testes (revisor-testes, readonly). Veredito: Corrigir testes. |
| 2026-12-27 | Usuário escolheu seguir para Documentação. O veredito e os gaps não foram explicados a ele nessa pergunta, então não vale como aceite de débito. |
| 2026-12-28 | Usuário pediu a correção. Os 6 achados importantes e as sugestões de `CreateReport` e `ResolveReport` foram cobertos; evidência em TEST-004. Falta nova rodada do revisor-testes para trocar o veredito. |
