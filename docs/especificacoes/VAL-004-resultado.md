# VAL-004 — Resultado do aceite de negócio (SPEC-004)

| Campo | Valor |
|-------|-------|
| Data | 2026-12-27 |
| Branch | `feat/canal-denuncias` |
| Alvo | SPEC-004 v0.1 |
| Ambiente | API `http://localhost:3334`, front `http://localhost:8080` |
| Veredito | Passou |

## Cenários VAL

| ID | Resultado | Evidência |
|----|-----------|-----------|
| VAL-01 | Passou | USER com empresa criou registro: HTTP 201, lista do autor com status OPEN e data de criação. |
| VAL-02 | Passou | USER sem empresa: list e create HTTP 400 `CHANNEL_REQUIRES_COMPANY`. Tela mostrou o bloqueio e escondeu Novo registro. Vínculo de teste restaurado depois. |
| VAL-03 | Passou | USER2 não viu o id do USER1; GET do id alheio: 404. |
| VAL-04 | Passou | Autor resolveu: status RESOLVED e `resolvedAt` preenchido. Segunda resolução: 400 `REPORT_ALREADY_RESOLVED`. |
| VAL-05 | Passou | Categoria com 5 registros da empresa apareceu no relatório RH com totais; corpo só com `categoryId`, `categoryName`, `total`, `resolved`, `open`. |
| VAL-06 | Passou | Categoria com 4 registros da empresa não apareceu no relatório RH. |
| VAL-07 | Passou | Categoria com 5 registros só da empresa B não entrou no relatório do RH da empresa A. |
| VAL-08 | Passou | RH em detalhe Admin: 400. RH em detalhe USER: 403. Sem descrição no corpo. |
| VAL-09 | Passou | Categoria inativa sumiu do formulário USER; create com ela: 400. |
| VAL-10 | Passou | Admin abriu detalhe com autor e descrição. Tela sem ação de resolver. PUT resolve como Admin: 403. |

## Critérios extras conferidos

| ID | Resultado | Evidência |
|----|-----------|-----------|
| RNF-01 | Passou | GET `/whistleblowing/categories` sem token: 401. Hub/SC N/A (A-03). |
| RF-11 | Passou | SPECIALIST em `/categories`: 403. |
| CA-03 | Passou | Descrição só com espaço: 400 `DESCRIPTION_REQUIRED`. |
| CA-07 | Passou | Categoria nova ativa apareceu no formulário USER. |
| CA-14 | Passou | Menu USER “Canal de Denúncia” sem Em breve; abriu a página com Novo registro. |
| CA-15 | Passou | Menu RH “Canal de Denúncias” abriu Relatório por categoria, sem autor e sem resolver. |

## Falhas

Nenhuma.

## Próxima fase

Testes automáticos, depois da aprovação deste aceite.
