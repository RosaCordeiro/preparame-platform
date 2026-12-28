# Validação SI — Canal de Denúncias (SPEC-004)

Fase: encerramento (Fase 10). Relatório relido contra o código final.

| Item | Status | Evidência ou justificativa | Aceite SI |
|------|--------|----------------------------|-----------|
| SI-1.1 | OK | Responsável técnico: desenvolvimento Prepara.me. Responsável de negócio: produto Prepara.me. SPEC-004 RNF-06. | — |
| SI-1.2 | OK | Descrição e autor = dado pessoal. RH recebe só totais. SPEC-004 RNF-07. `mapReport.ts` e `CompanyReportUseCase`. | — |
| SI-1.3 | OK | Só banco da própria plataforma, leitura e escrita. SPEC-004 RNF-08. | — |
| SI-1.4 | OK | Mesma exposição da plataforma logada; sem rota anônima. SPEC-004 RNF-09. | — |
| SI-1.5 | OK | USER, ADMIN, COMPANY_ADMIN, SPECIALIST. SPEC-004 RNF-10. ARCH-004 §4.3 e §7.1. | — |
| SI-2.1 | OK | 13 rotas em `whistleblowing.routes.ts` com `ensuredAuthenticated`. GET `/whistleblowing/categories` sem token: 401. | — |
| SI-2.2 | N/A | Canal não tem rota aberta. ARCH-004 §7.3. | — |
| SI-2.3 | PENDENTE | Plataforma usa JWT simétrico (HS256) com validade 8h. Esta feat não altera o login. Hub/SC não se aplica (A-03). | — |
| SI-2.4 | OK | `ensureUser`, `ensureAdmin` e `ensureCompanyAdmin` nas rotas. SPECIALIST em `/whistleblowing/categories`: 403. RH em rota Admin: 400. | — |
| SI-2.5 | OK | USER lê só `author_id` do token. Id de outro autor: 404, sem descrição. Relatório RH usa `companyId` do login. | — |
| SI-2.6 | PENDENTE | Login já existe; esta feat não altera o login. Conferência de bloqueio e remoção de acesso segue na plataforma. | — |
| SI-3.1 | OK | Módulo `whistleblowing` sem senha, chave ou token no código. Auth reusa o JWT já existente. | — |
| SI-3.2 | N/A | Sem integração externa. | — |
| SI-3.3 | N/A | Nenhum segredo novo nesta feat. | — |
| SI-4.1 | PENDENTE | `app.ts` usa `cors()` sem origem restrita (`app.use(cors())` e `app.options("*", cors())`). ARCH-004 deixa a restrição global fora desta feat. | — |
| SI-4.2 | OK | Relatório RH: `{ items: [{ categoryId, categoryName, total, resolved, open }] }`. API e tela sem descrição e sem autor. | — |
| SI-4.3 | OK | Recusas do canal usam `AppError` `{ message }`. Handler global pré-existente. | — |
| SI-4.4 | OK | `parsePagination`: page padrão 1, limit padrão 20, máximo 50. | — |
| SI-4.5 | OK | UUID nas rotas de id; trim e limites de nome/descrição; TypeORM e query builder parametrizado no relatório RH. | — |
| SI-4.6 | N/A | Sem busca de URL informada pelo usuário. | — |
| SI-4.7 | N/A | Sem API de terceiros. | — |
| SI-4.8 | N/A | Sem rota de métricas nova. | — |
| SI-5.1 | PENDENTE | `trivy` não está instalado neste ambiente. Comando previsto: `trivy fs --scanners vuln,secret .`. | — |
| SI-5.2 | N/A | Sem imagem nova nesta feat. | — |
| SI-5.3 | PENDENTE | `npm audit --omit=dev`: backend 5 critical / 20 high; front 2 critical / 4 high. Logs em `evidencias-fase7/`. Correção exige upgrade de stack. | — |
| SI-5.4 | PENDENTE | `semgrep` não está instalado neste ambiente. | — |
| SI-5.5 | N/A | Dockerfile não muda nesta feat. | — |
| SI-5.6 | PENDENTE | Achados critical/high do audit ainda sem aceite da SI. | — |
| SI-6.1 | PENDENTE | Ambientes já existem; conferir no deploy. | — |
| SI-6.2 | PENDENTE | Conferir no build de produção. | — |
| SI-6.3 | PENDENTE (go-live) | HTTPS só se verifica no ar. | — |
| SI-7.1 | PENDENTE (go-live) | Monitoramento pós-deploy. | — |
| SI-7.2 | OK | `created_at` no insert; `resolved_at` no resolve. Resolução irreversível conferida na API. | — |
| SI-7.3 | OK | Use cases e controllers do canal não logam body, descrição nem `Authorization`. | — |
| SI-7.4 | PENDENTE | Varredura Backstage pulada: `git ls-remote` em `git-repo.clamed.com.br` falhou (host não resolve). Remotes do produto são `gitlab.okn.com.br` e GitHub, sem `catalog-info.yaml`. | — |
| SI-8.1 | PENDENTE (go-live) | Chamado de reteste SI antes de divulgar. | — |
| SI-8.2 | PENDENTE (go-live) | Contrato local: sem token e token falso retornam 401 (`WhistleblowingAuth.contract.spec.ts`). Go-live continua pendente. | — |
| SI-8.3 | OK | POST categoria/registro, PUT resolve e PATCH status conferidos no ambiente de teste, sem teste destrutivo. | — |
| SI-8.4 | N/A | Nenhuma API antiga deste canal para desligar. | — |

Resumo: 16 OK, 9 N/A, 14 PENDENTE (0 com aceite). Destes, 4 são go-live.
Deploy: bloqueado (itens de pre-deploy ainda PENDENTE: SI-2.3, SI-2.6, SI-4.1, SI-5.1, SI-5.3, SI-5.4, SI-5.6, SI-6.1, SI-6.2, SI-7.4).
