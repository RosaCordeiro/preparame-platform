# TEST-004 — Resultado dos testes automáticos (SPEC-004)

| Campo | Valor |
|-------|-------|
| Data | 2026-12-27 |
| Branch | `feat/canal-denuncias` |
| Alvo | SPEC-004 v0.1 |
| Recorte | Suite Jest do backend, lint do front, contrato HTTP do canal, pré-validação SI-5 |

## Comandos e evidência

| Repo | Comando | Exit | Resultado | Log |
|------|---------|------|-----------|-----|
| backend | `npm test` | 1 | 56 suites: 22 passed, 34 failed. 48 testes passed. Falhas são specs antigas que não compilam (`failed to run`). | `docs/entregas/pre-7-pre-8-denuncias/evidencias-fase7/backend-jest.log` |
| backend | `npm test -- src/modules/whistleblowing` | 0 | 5 suites, 13 testes passed (8 unitários + 5 de contrato). | `.../backend-whistleblowing.log` |
| front | `yarn lint` | 0 | ESLint ok. | `.../front-lint.log` |
| front | `npm test` | 0 | O projeto não tem suite: `No test specified`. | `.../front-test.log` |
| backend | `npm audit --omit=dev` | 1 | 41 vulnerabilidades: 5 critical, 20 high, 15 moderate, 1 low. | `.../backend-audit.log` |
| front | `npm audit --omit=dev` | 1 | 11 vulnerabilidades: 2 critical, 4 high, 4 moderate, 1 low. | `.../front-audit.log` |
| SI-5.1 | `trivy fs --scanners vuln,secret .` | — | `trivy` não está instalado. | — |
| SI-5.4 | `semgrep scan --config auto` | — | `semgrep` não está instalado. | — |

## Delta desta branch

- Os 4 specs unitários do canal passaram na suite completa e no recorte.
- Contrato novo: `src/modules/whistleblowing/http/WhistleblowingAuth.contract.spec.ts` cobre rota sem token e com token falso (401) no canal e nas rotas RH portadas. A API de teste precisa estar em `127.0.0.1:3334`.
- As 34 suites que falharam não foram alteradas nesta branch. São erros de tipo já existentes (`CompaniesRepositoryInMemory`, `ProductsRepositoryInMemory`, `CreateSpecialistUseCase` com 1 argumento).

## Falhas introduzidas por esta branch

Nenhuma.

## SI-5

- SI-5.1 PENDENTE: Trivy indisponível.
- SI-5.2 N/A: esta feat não gera imagem nova.
- SI-5.3 PENDENTE: audit com critical/high; correção pede upgrade de stack (Quasar, Vue, TypeORM) sem autorização nesta entrega.
- SI-5.4 PENDENTE: Semgrep indisponível.
- SI-5.5 N/A: Dockerfile não muda.
- SI-5.6 PENDENTE: achados do audit ainda sem alinhamento com a SI.

## Atualização 2026-12-28 — lacunas da revisão de testes

| Repo | Comando | Exit | Resultado |
|------|---------|------|-----------|
| backend | `npm test -- --coverage=false --bail=0 src/modules/whistleblowing src/reports` | 0 | 9 suites, 72 testes passed |
| front | `npm test` | 0 | 4 testes passed (`test/whistleblowingApi.test.js`, só `node`, sem dependência nova) |

- `WhistleblowingReportsRepository.spec.ts` roda o SQL real em um schema temporário do Postgres local, apagado no fim. Exige o banco de teste no ar e recusa host que não seja local.
- Conferência por mutação: 9 regras quebradas de propósito (mínimo de 5, filtro de empresa, lista por autor, resolve por outro autor, empresa pela query, RH em rota Admin, Admin em rota de usuário, exigência de empresa, paginação do front). As 9 foram detectadas.
- A suite completa do backend não foi rodada de novo: as 34 suites antigas que não compilam seguem como estavam.
