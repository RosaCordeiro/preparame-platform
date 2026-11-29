# LACUNAS-1-v1 — Início do usuário

Leitura zerada dos artefatos: `PACOTE-1-v1.md`, `SPEC-003`, `ARCH-003`, `RESUMO-DESCOBERTA.md`, `mocks/mock-inicio-usuario.html`, workbook (`vue-quasar-base.mdc` + `AGENTS.md`).

**Veredito:** sem LACUNA aberta bloqueante. Q-01 e timezone estão fechados no ARCH; RN/RF/contratos/lista nominativa bastam para começar a implementar. Abaixo só **resíduos não bloqueantes** — perguntas que um dev novo faria e os artefatos não respondem de forma fechada (obrigam espelhar código legado ou inventar detalhe).

---

## Resíduos (não bloqueantes)

### LACUNA-01 — Contrato JSON exato do NPS / dashboard após a mudança

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Qual o shape completo (antes/depois) da resposta de `NPSSurveyAnswers`? Nomes finais dos campos (`returnToWorkCount`, `%`, etc.), onde entram no payload e quais rótulos/bindings exatos em `DashBoardAnswers.vue`? |
| **Onde travou** | ARCH-003 §5.4 e §13.5 (`DashBoardAnswers`); SPEC-003 RF-08 / F5 implícito; PACOTE §3 “Dashboard RH” |
| **Impacto** | Médio |
| **Sugestão** | Colar exemplo JSON atual + proposto (flag vs retorno) e 1–2 linhas de UI (“Retorno ao trabalho: N” vs “Realocados: N”). |

### LACUNA-02 — Período/filtro real da métrica “mensal”

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | O dashboard/NPS já filtra por mês civil SP, por conjunto da empresa, ou outro critério? F5 diz “mês civil SP **ou** conjunto já filtrado” — qual aplicar nesta fatia? |
| **Onde travou** | ARCH-003 §6 F5; §5.4 (`getRealocateds` / `returnToWorkCount`) |
| **Impacto** | Médio |
| **Sugestão** | Uma frase: “reusar o mesmo conjunto/período que `getRealocateds` já usa; se não houver mês, distinct no conjunto da empresa”. Confirmar lendo o use case e registrar no ARCH. |

### LACUNA-03 — Re-clique em “Estou Empreendendo”

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Q-01/ADR-02 fecham re-clique de emprego. Empreender de novo (N logs) é permitido da mesma forma? |
| **Onde travou** | SPEC-003 §17 (só Q-01 emprego); ARCH-003 F3 / ADR-02 / ADR-03; mock sem estado pós-sucesso |
| **Impacto** | Médio |
| **Sugestão** | ADR curto: “sim, sempre insert `ENTREPRENEURSHIP`” (alinha ao create não idempotente) **ou** bloquear — fechar em uma linha. |

### LACUNA-04 — Listagem admin de frases (query/paginação/filtros)

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | `GET /fortune-cookie-phrases` devolve array puro, paginação, `filter`/`sort` como materials? Quais query params o `filterCrud` espera? |
| **Onde travou** | ARCH-003 §7.1 (só método/rota); §4.2 / F4 “espelhar materials/products”; workbook CRUD genérico sem contrato |
| **Impacto** | Médio |
| **Sugestão** | “Copiar 1:1 o contrato HTTP + QueryCrud de `materials`” + pointer de arquivo no backend/front, ou mini-exemplo de response. |

### LACUNA-05 — Colunas/labels do CRUD front de frases

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Quais colunas na listagem, labels PT, options do Select de status, ordem dos campos no Register? |
| **Onde travou** | ARCH-003 §4.2 (`FortuneCookiePhrases*Crud`); mock não cobre admin; PACOTE §3 |
| **Impacto** | Baixo |
| **Sugestão** | Tabela: colunas `text`, `status`, `created_at`; form `text` (textarea) + `status` ACTIVE/INACTIVE; labels “Frase” / “Situação”. |

### LACUNA-06 — `detailsOmitted: false` com campos vazios

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | No form “informar”, se o USER confirma com empresa/cargo/setor todos vazios: grava nulls com `details_omitted=false`, normaliza para `details_omitted=true`, ou 400? |
| **Onde travou** | SPEC-003 RN-06; ARCH-003 F2 / §5.2 RN-06; mock `confirmJob` não valida vazios |
| **Impacto** | Médio |
| **Sugestão** | Regra: trim → string vazia vira `null`; se os três null e `detailsOmitted=false`, aceitar (RN-06) **ou** forçar `details_omitted=true`. |

### LACUNA-07 — Limites de tamanho e validação de texto

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Há max length na frase, descrição de empreendimento e nos varchar(120)? Mensagem de erro se estourar? |
| **Onde travou** | ARCH-003 §5.3 (tipos DDL); SPEC-003 §12 (sem limites); §7.3 (só `PHRASE_TEXT_REQUIRED` / descrição obrigatória) |
| **Impacto** | Baixo |
| **Sugestão** | Espelhar limites DDL na API (`varchar` 120; `text` com teto opcional, ex. 2000) + mensagem única. |

### LACUNA-08 — Confete (implementação concreta)

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Qual técnica (CSS keyframes, canvas, Quasar), duração, densidade, e em qual wrapper do diálogo? |
| **Onde travou** | ARCH-003 ADR-06 / RNF-04; SPEC-003 RF-05/06; mock só `alert` |
| **Impacto** | Baixo |
| **Sugestão** | “CSS ~1,5s no overlay do diálogo; sem lib nova” — ou apontar snippet interno se já existir. |

### LACUNA-09 — Ícones e tokens visuais dos CTAs

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Quais ícones MDI e classes/cores Quasar para Biscoito / Me Recoloquei / Empreendendo (mock só cor amber/verde genérica)? |
| **Onde travou** | mock HTML; ARCH “tokens da plataforma”; workbook MDI sem mapa desta feature |
| **Impacto** | Baixo |
| **Sugestão** | Três ícones + classes alinhadas ao welcome card existente (ex. `mdi-cookie`, `mdi-briefcase-check`, `mdi-rocket-launch`). |

### LACUNA-10 — Feedback de sucesso além do confete

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Depois de declarar emprego/empreender: só confete, ou também `showSuccess`/`showSucess`? Textos? |
| **Onde travou** | SPEC fluxos (celebrar); ARCH F2/F3; workbook `showSuccess`/`showSucess`; mock `alert` |
| **Impacto** | Baixo |
| **Sugestão** | Confete + fechar diálogo; toast opcional com copy fixa em PT. |

### LACUNA-11 — Timezone: lib vs SQL

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | `date-fns-tz` está no backend ou devo calcular só com `AT TIME ZONE` / API nativa? |
| **Onde travou** | ARCH-003 §8 (“lib já presente **ou** cálculo explícito”) |
| **Impacto** | Baixo |
| **Sugestão** | Preferir uma opção no ARCH (ex. SQL `timezone('America/Sao_Paulo', now())::date` no use case) para não divergir entre status e open. |

### LACUNA-12 — ON DELETE de `fortune_cookie_openings.userId`

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | CASCADE (preferido no texto) ou SET NULL (padrão legado do log)? |
| **Onde travou** | ARCH-003 §5.3 tabela openings |
| **Impacto** | Baixo |
| **Sugestão** | Fechar: **CASCADE** nas openings. |

### LACUNA-13 — DELETE HTTP de frase nesta fatia

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Implemento `DELETE /fortune-cookie-phrases/:id` agora ou só ACTIVE/INACTIVE? |
| **Onde travou** | ARCH-003 ADR-05 / §7.1 “opcional”; lista nominativa delete use case opcional |
| **Impacto** | Baixo |
| **Sugestão** | MVP: só status via POST upsert; sem DELETE. |

### LACUNA-14 — Quem vê os CTAs (perfil / home)

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | `ExternalUserWelcomeCard*` é só USER? ADMIN ou outros tipos na mesma home veem/agem nos CTAs? |
| **Onde travou** | ARCH-003 §7.1 (qualquer autenticado altera o próprio id); SPEC RN-10; descoberta só USER |
| **Impacto** | Baixo |
| **Sugestão** | CTAs só no welcome do ex-colaborador; se outro perfil cair na rota, esconder ou no-op visual. |

### LACUNA-15 — UsersReport: colunas/export

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Nomes de colunas/headers ao projetar `type` e detalhes no report/export? |
| **Onde travou** | ARCH-003 §5.4 / §13.2 UsersReport |
| **Impacto** | Baixo |
| **Sugestão** | Lista: `type`, `company_name`, `job_title`, `sector`, `details_omitted`, `entrepreneurship_description`. |

### LACUNA-16 — Inventário de copy UI (PT)

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Há lista fechada de strings (indisponível, erros 409/400, avisos do diálogo empreender, lead do welcome)? |
| **Onde travou** | mock (parcial); ARCH status `message`; SPEC “ou equivalente” |
| **Impacto** | Baixo |
| **Sugestão** | Mini glossário de UI no PACOTE ou ARCH § anexando as strings do mock + mensagens de §7.3. |

### LACUNA-17 — Testes automatizados (onde/como)

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Pasta, runner e padrão de mock de repositório para os use cases? Front tem teste nesta fatia? |
| **Onde travou** | ARCH-003 §11 passos 4 e 10; SPEC §16 só VAL manuais; workbook front só `yarn lint` |
| **Impacto** | Baixo |
| **Sugestão** | “Jest/padrão já usado em `prepara-me-backend` nos use cases vizinhos; front sem teste auto neste MVP — só VAL-01..06”. |

### LACUNA-18 — Double-submit / race nas declarações

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Dois POSTs rápidos de employment/entrepreneurship: N eventos ok (como ADR-03) ou debounce/lock na UI? |
| **Onde travou** | ARCH ADR-03 (sempre insert); race só documentada no biscoito (UNIQUE) |
| **Impacto** | Baixo |
| **Sugestão** | Aceitar N eventos; desabilitar botão Confirmar enquanto request pendente. |

### LACUNA-19 — Payload de sucesso `GET status` quando `available: true`

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Além de `available: true`, mando `timezone`? Omitir `reason`/`message`/`openedOn`? |
| **Onde travou** | ARCH-003 §7.2 (exemplo só do caso `available: false`) |
| **Impacto** | Baixo |
| **Sugestão** | Exemplo `{ "available": true, "timezone": "America/Sao_Paulo" }`. |

### LACUNA-20 — Self-service vs `companyEmployees.realocate`

| Campo | Valor |
|-------|-------|
| **Pergunta do dev** | Se o USER tiver vínculo de company employee, o declare-employment deve espelhar `companyEmployees.realocate`? |
| **Onde travou** | ARCH-003 §10 risco (“não setado — intencional”); §4.1 DeclareEmployment “não seta companyEmployee.realocate” |
| **Impacto** | Baixo (já dito intencional, mas fácil o dev “corrigir” por medo) |
| **Sugestão** | Reforçar em negrito no PACOTE: **não** tocar `companyEmployees` no self-service. |

---

## Resumo

| Métrica | Valor |
|---------|-------|
| LACUNAs bloqueantes | **0** — **sem LACUNA aberta** |
| LACUNAs residual (não bloqueantes) | **20** |
| Bloqueia implementação? | **Não** |

Artefatos suficientes para migration → use cases → CRUD admin → CTAs na home. Resíduos principais a fechar cedo (sem parar o kickoff): **LACUNA-01/02** (métrica/dashboard), **LACUNA-03** (re-clique empreender), **LACUNA-04/06** (contrato listagem + form vazio).
