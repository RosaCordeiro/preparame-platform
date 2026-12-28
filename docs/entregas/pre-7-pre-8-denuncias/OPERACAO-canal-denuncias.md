# Operação — Canal de Denúncias (SPEC-004)

## Subir o ambiente de teste

1. Backend em `/home/guilherme/dev/prepara.me/prepara-me-backend`: banco Postgres e API na porta 3334.
2. Rodar a migration `1775000000000-CreateWhistleblowing` (`npm run typeorm migration:run` no padrão do repo).
3. Front em `/home/guilherme/dev/prepara.me/preparame-platform`: `yarn` ou `npm install`, depois `quasar dev` (porta 8080).
4. Em desenvolvimento, `quasar.conf.js` aponta `API` para `http://localhost:3334`. Em produção o front usa `API_PROD_URL`.

Não há variável de ambiente nova nesta feat. O backend segue `.env.exemple` (`APP_API_URL`, `APP_API_URL_PLATFORM`, credenciais AWS, mail, storage, calendário, `TIMEZONE`).

## Rotas HTTP

Prefixo: `/whistleblowing`. Todas exigem `Authorization: Bearer` do token da plataforma. Sem token ou token inválido: 401. Não há rota anônima neste canal.

| Método | Caminho | Perfil |
|---|---|---|
| GET | `/whistleblowing/categories` | USER |
| GET | `/whistleblowing/reports/mine` | USER |
| GET | `/whistleblowing/reports/mine/:id` | USER |
| POST | `/whistleblowing/reports` | USER |
| PUT | `/whistleblowing/reports/mine/:id/resolve` | USER |
| GET | `/whistleblowing/report` | COMPANY_ADMIN |
| GET | `/whistleblowing/admin/categories` | ADMIN |
| GET | `/whistleblowing/admin/categories/:id` | ADMIN |
| POST | `/whistleblowing/admin/categories` | ADMIN |
| PUT | `/whistleblowing/admin/categories/:id` | ADMIN |
| PATCH | `/whistleblowing/admin/categories/:id/status` | ADMIN |
| GET | `/whistleblowing/admin/reports` | ADMIN |
| GET | `/whistleblowing/admin/reports/:id` | ADMIN |

Listas paginam com `page` e `limit` (padrão 20, máximo 50). A UI junta as páginas até completar `total`.

O relatório RH devolve `{ items: [{ categoryId, categoryName, total, resolved, open }] }` só para categorias com pelo menos 5 registros da empresa do login.

As rotas RH portadas `/reports/exEmployeeEvaluation` e `/reports/realocationTimeline` exigem token. COMPANY_ADMIN usa a empresa do login; USER e SPECIALIST recebem 403.

## Telas

| Rota hash | Perfil |
|---|---|
| `/#/canal-denuncia` | USER |
| `/#/whistleblowing-categories` | ADMIN |
| `/#/whistleblowing-reports` | ADMIN |
| `/#/rh/canal-denuncias` | COMPANY_ADMIN |

O guard global do router ainda não bloqueia perfil indevido. A API é a autorização. As páginas novas conferem o perfil no `mounted`.

## Testes

Backend, recorte do canal (API precisa estar em `127.0.0.1:3334` para o contrato 401):

```bash
npm test -- src/modules/whistleblowing
```

A suite completa `npm test` ainda falha em specs antigas de outros módulos. Front: `yarn lint`. `npm test` no front cobre a paginação da API e os filtros do canal.

Aceite de negócio: `docs/especificacoes/VAL-004-resultado.md`.
Evidência automática: `docs/especificacoes/TEST-004-resultado.md`.

## Observabilidade

O módulo não loga descrição, body nem `Authorization`. Datas de auditoria: `created_at` no insert e `resolved_at` no resolve.

## Segurança

Checklist: [SEGURANCA-SI.md](SEGURANCA-SI.md). Deploy continua bloqueado enquanto houver PENDENTE de pré-deploy sem aceite da SI.

Responsável técnico: desenvolvimento Prepara.me. Responsável de negócio: produto Prepara.me.
