# Prepara.me Platform (frontend)

Frontend Quasar/Vue 2 da plataforma **Prepara.me | Demissão Responsável** (`prepara-me-platform`).

Documentação de produto: [`docs/`](docs/README.md).  
Desenvolvimento / agentes: [`docs/desenvolvimento/`](docs/desenvolvimento/README.md) e [`AGENTS.md`](AGENTS.md).  
Histórico de mudanças: [`CHANGELOG.md`](CHANGELOG.md).

## Subir em desenvolvimento

```bash
npm install
# ou: yarn

npm run dev
# equivalente: NODE_OPTIONS='--openssl-legacy-provider' npx quasar dev
```

A API e o banco ficam no backend (Compose em `preparame-backend`, tipicamente API `:3334`). Ajuste o `.env` do frontend para apontar ao host da API.

Anonimato dos filtros RH é enforcement na API (`insufficientSample` / `Sem informações`). Ver backend `SURVEY_ANONYMITY_MIN_RESPONDENTS`.

### Área do ex-colaborador

O menu do usuário logado lista os passos de recolocação. O que cada item faz está em [Painel do ex-colaborador](docs/04-plataforma-logada/painel-do-ex-colaborador.md). A especificação desta entrega é [SPEC-002](docs/especificacoes/SPEC-002-passos-usuario.md).

### Canal de Denúncias

O USER com empresa registra problemas em `/#/canal-denuncia`. O ADMIN gere categorias e registros. O RH vê só totais por categoria em `/#/rh/canal-denuncias`. Detalhe de uso: [Canal de Denúncias](docs/04-plataforma-logada/canal-de-denuncias.md). Operação, rotas e testes: [OPERACAO-canal-denuncias](docs/entregas/pre-7-pre-8-denuncias/OPERACAO-canal-denuncias.md). Especificação: [SPEC-004](docs/especificacoes/SPEC-004-canal-denuncias.md).

Em desenvolvimento a API esperada é `http://localhost:3334` (`quasar.conf.js`, campo `API`). Em produção o front lê `API_PROD_URL`.

### Lint e build

```bash
npm run lint
npm run build
```

### Testes

```bash
npm test
```

Roda `node --test` em `src/utils/adminImportDashboard.test.js` (guard de `companyId`, toast/refresh pós-import, política de não zerar empresa no refresh).

Validação de features maiores segue os cenários `VAL-*` / `V-*` nas specs/CORR. Testes do limiar de anonimato ficam no backend (`NPSSurveyAnswersUseCase.spec.ts`).

## UI — menu do RH (COMPANY_ADMIN)

| Menu | Rota | Conteúdo |
|------|------|----------|
| Painel Executivo de Riscos e Impactos | `/platform` | Demais cards de impacto (placeholders) |
| Indicadores → Pesquisa quantitativa | `/rh/indicadores/quantitativa` | KPIs (e-NPS, riscos, realocação, etc.) + pós-demissão / sentimentos |
| Indicadores → Pesquisa qualitativa | `/rh/indicadores/qualitativa` | Respostas textuais (consulta; cadastro só no Admin) |
| Contrate Open to Work | `/replacementsReport` | Lista OTW (outras empresas); filtros cargo/área/cidade/estado/segmento/subsegmento |

Tipografia: no perfil **COMPANY_ADMIN**, o shell RH usa base `html.app-rh` com `font-size: 18px` (+1 nível sobre ~16px). Site público e outros perfis não mudam.

Saudações **“Olá”** (menu lateral RH e card de boas-vindas do ex-colaborador) usam só o **primeiro nome**; a toolbar/conta continua com o nome completo. Spec: [`2026-08-05-boas-vindas-primeiro-nome.md`](docs/desenvolvimento/especificacoes/2026-08-05-boas-vindas-primeiro-nome.md).

Cadastro de perguntas qualitativas: perfil **ADMIN** → Cadastros → Perguntas Qualitativas (`/surveyQuestions`).

### Admin — importação de pesquisa / refresh do dash

Após importar Excel de respostas NPS no Admin:

- Toast positivo e refresh do dashboard **somente** se `success > 0`
- O refresh **não** zera a empresa selecionada (evita `GET /companies/config/null` e erro UUID)
- Util compartilhado: `src/utils/adminImportDashboard.js` (coberto por `npm test`)

CORR: [`docs/desenvolvimento/correcoes/2026-08-16-admin-import-survey-uuid-null.md`](docs/desenvolvimento/correcoes/2026-08-16-admin-import-survey-uuid-null.md).

### Admin — Segmento / Subsegmento

| Menu | Rota |
|------|------|
| Cadastros → Segmentos | `/segments` |
| Cadastros → Subsegmentos | `/subsegments` |

Na **Empresa** (`/companies/:id`): Segmento e Subsegmento são **opcionais**.

### RH — Open to Work / Recolocações

Rota típica: `/replacementsReport`. Filtros de **cargo, área, cidade, estado, Segmento e Subsegmento** no mesmo card; a lista mostra colunas de segmento a partir da empresa do candidato e **não** exibe a empresa.

Detalhe de produto: [Painel do RH](docs/04-plataforma-logada/painel-do-rh-empresa.md).

## UI — Ver Produtos do Usuário (ADMIN / SPECIALIST)

Rota: `/viewProductsUser` (Consultas / menu do especialista).

| Comportamento | Detalhe |
|---------------|---------|
| Busca | Por CPF, nome ou empresa em **colaboradores RH** (`companyEmployees`) |
| Produtos/arquivos | Carregados pela **conta** vinculada (`userId`), não pelo CPF do RH |
| Banner laranja | Aparece se CPF do RH ≠ CPF da conta vinculada (ou sem `userId`) — não troca a busca |
| Lista | Não exibe produtos **cancelados**; se a foto do especialista falhar, mostra o nome |
| LinkedIn | Pode salvar URL do colaborador na mesma tela |

Correção / RCA: [`docs/desenvolvimento/correcoes/2026-08-04-view-products-user-userid.md`](docs/desenvolvimento/correcoes/2026-08-04-view-products-user-userid.md).  
Fixture local (repro vínculo): [`docs/desenvolvimento/correcoes/repro-view-products-user.sql`](docs/desenvolvimento/correcoes/repro-view-products-user.sql).

## Analytics / rastreadores

O app **não** carrega Google Analytics nem Google Ads (`UA-*` / `AW-*` / `vue-gtag` / boot `gtag-ads` removidos).  
Mantidos: banner de cookies DPO e VLibras. `vue-google-charts` é só para gráficos.  
Novo ID exclusivo do app: entrega futura.

CORR: [`docs/desenvolvimento/correcoes/2026-08-04-remove-google-trackers.md`](docs/desenvolvimento/correcoes/2026-08-04-remove-google-trackers.md).

## Specs / correções desta entrega

| Doc | Path |
|-----|------|
| CHANGELOG | [`CHANGELOG.md`](CHANGELOG.md) |
| CORR import Admin UUID `"null"` + dash | [`docs/desenvolvimento/correcoes/2026-08-16-admin-import-survey-uuid-null.md`](docs/desenvolvimento/correcoes/2026-08-16-admin-import-survey-uuid-null.md) |
| SPEC Painel Executivo | [`docs/desenvolvimento/especificacoes/2026-08-05-painel-executivo-riscos-impactos.md`](docs/desenvolvimento/especificacoes/2026-08-05-painel-executivo-riscos-impactos.md) |
| Design Painel Executivo | [`docs/desenvolvimento/especificacoes/2026-08-05-painel-executivo-riscos-impactos-design.md`](docs/desenvolvimento/especificacoes/2026-08-05-painel-executivo-riscos-impactos-design.md) |
| SPEC boas-vindas primeiro nome | [`docs/desenvolvimento/especificacoes/2026-08-05-boas-vindas-primeiro-nome.md`](docs/desenvolvimento/especificacoes/2026-08-05-boas-vindas-primeiro-nome.md) |
| Design boas-vindas primeiro nome | [`docs/desenvolvimento/especificacoes/2026-08-05-boas-vindas-primeiro-nome-design.md`](docs/desenvolvimento/especificacoes/2026-08-05-boas-vindas-primeiro-nome-design.md) |
| SPEC tipografia RH +1 | [`docs/desenvolvimento/especificacoes/2026-08-04-rh-tipografia-mais-um.md`](docs/desenvolvimento/especificacoes/2026-08-04-rh-tipografia-mais-um.md) |
| Design tipografia RH +1 | [`docs/desenvolvimento/especificacoes/2026-08-04-rh-tipografia-mais-um-design.md`](docs/desenvolvimento/especificacoes/2026-08-04-rh-tipografia-mais-um-design.md) |
| CORR remover Google trackers | [`docs/desenvolvimento/correcoes/2026-08-04-remove-google-trackers.md`](docs/desenvolvimento/correcoes/2026-08-04-remove-google-trackers.md) |
| Design remover Google trackers | [`docs/desenvolvimento/correcoes/2026-08-04-remove-google-trackers-design.md`](docs/desenvolvimento/correcoes/2026-08-04-remove-google-trackers-design.md) |
| CORR Ver Produtos (userId) | [`docs/desenvolvimento/correcoes/2026-08-04-view-products-user-userid.md`](docs/desenvolvimento/correcoes/2026-08-04-view-products-user-userid.md) |
| Segmento / Subsegmento | [`docs/desenvolvimento/especificacoes/2026-07-22-rh-segmento-subsegmento.md`](docs/desenvolvimento/especificacoes/2026-07-22-rh-segmento-subsegmento.md) |
| SPEC Open to Work | [`docs/desenvolvimento/especificacoes/2026-07-21-rh-open-to-work-melhorias.md`](docs/desenvolvimento/especificacoes/2026-07-21-rh-open-to-work-melhorias.md) |
| Design Open to Work | [`docs/desenvolvimento/especificacoes/2026-07-21-rh-open-to-work-melhorias-design.md`](docs/desenvolvimento/especificacoes/2026-07-21-rh-open-to-work-melhorias-design.md) |
| Anonimato (backend) | [`../prepara-me-backend/docs/desenvolvimento/especificacoes/2026-07-21-rh-anonimato-limite-amostra.md`](../prepara-me-backend/docs/desenvolvimento/especificacoes/2026-07-21-rh-anonimato-limite-amostra.md) |
| SPEC cards quantitativa | [`docs/desenvolvimento/especificacoes/2026-07-21-rh-cards-pesquisa-quantitativa.md`](docs/desenvolvimento/especificacoes/2026-07-21-rh-cards-pesquisa-quantitativa.md) |
| Design cards quantitativa | [`docs/desenvolvimento/especificacoes/2026-07-21-rh-cards-pesquisa-quantitativa-design.md`](docs/desenvolvimento/especificacoes/2026-07-21-rh-cards-pesquisa-quantitativa-design.md) |
| SPEC menu RH | [`docs/desenvolvimento/especificacoes/2026-07-19-rh-menu-indicadores-pesquisas.md`](docs/desenvolvimento/especificacoes/2026-07-19-rh-menu-indicadores-pesquisas.md) |

## Configuração Quasar

Ver [Configuring quasar.conf.js](https://v1.quasar.dev/quasar-cli/quasar-conf-js).
