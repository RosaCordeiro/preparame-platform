# PACOTE-1-v1 — Início do usuário (biscoito + recolocação + empreender)

Fonte interna para agentes. O usuário aprova o **infográfico** do plano.

## 1. Pedido

Completar o início da área USER com três ações do Lovable: biscoito da sorte (frases no admin, 1×/dia), declaração de emprego (com ou sem detalhes) e declaração de empreendimento (sem marcar empregado, mas contando na métrica). Full-stack: banco + API + front. Entrega separada, baseada em `passos-usuario`.

## 2. Fluxo do processo

**Hoje**
1. USER entra em `/platform` e vê home/menu já modernizados.
2. Biscoito está no welcome card, mas desligado (`v-show="false"`).
3. Recolocação só via fluxo admin/empresa (`realocate`); sem self-service nem empreender.

**Depois**
1. No welcome, três CTAs: Biscoito, Me Recoloquei, Estou Empreendendo.
2. Biscoito sorteia frase ativa; 1× por dia (`America/Sao_Paulo`); depois “Amanhã tem mais sorte”.
3. Emprego → `REALOCATED` + log `EMPLOYMENT` (dados opcionais ou “não informar”).
4. Empreender → log `ENTREPRENEURSHIP` + descrição; **não** `REALOCATED`; conta na métrica.
5. ADMIN cadastra frases em “Frases do Biscoito”.

## 3. O que muda

| Parte | Mudança |
|-------|---------|
| Banco | Tabelas `fortune_cookie_phrases`, `fortune_cookie_openings`; colunas novas em `users_realocated_logs` |
| API | Endpoints frases, status/open biscoito, declare employment/entrepreneurship; ajuste realocate + reports |
| Home USER | CTAs + diálogos no welcome (desktop/mobile) |
| Menu ADMIN | Item Frases do Biscoito |
| Dashboard RH | Campo/rótulo de retorno (emprego+empreender) sem confundir com flag empregado |

## 4. Banco de dados

| Objeto | Ação |
|--------|------|
| `fortune_cookie_phrases` | Criar (`text`, `status` ACTIVE/INACTIVE, timestamps) |
| `fortune_cookie_openings` | Criar (`userId`, `phraseId`, `opened_on` + UNIQUE user+dia) |
| `users_realocated_logs` | Alterar: `type`, `company_name`, `job_title`, `sector`, `details_omitted`, `entrepreneurship_description`; backfill `type=EMPLOYMENT` |
| `users.realocated` | Não muda o enum; só emprego seta `REALOCATED` |

## 4-A. Tecnologia e objetos

- **Stack:** Vue 2.6 + Quasar 1 · Node/TS + TypeORM + Postgres.
- **Abordagem A:** estender o log existente (uma fonte de métrica) + tabelas só do biscoito.
- **Contratos:** ver ARCH §7 (`/fortune-cookie-phrases`, `/fortune-cookie/status|open`, `/users/me/declare-employment|declare-entrepreneurship`).
- **Timezone do dia:** `America/Sao_Paulo`.
- **Q-01:** re-clique Me Recoloquei permitido (novo log).

| Ação | Objetos (resumo) |
|------|------------------|
| Criar | Migrations; módulos fortune-cookie; use cases declare-*; componentes `HomeUserEngagementActions` + 3 dialogs; CRUD admin frases + rota |
| Alterar | `UsersRealocatedLog*` / DTO / create (sempre insert); `RealocateCompanyEmployeeUseCase`; NPS/UsersReport; welcome cards; `menuConfig` ADMIN; `DashBoardAnswers` mínimo |
| Não tocar | Páginas Em breve; seções Disponivel agora/Agenda/Apoio; menu USER da entrega passos; Vue 3 |

Lista nominativa completa: ARCH-003 §13.

## 5. Mocks

`docs/entregas/inicio-usuario/mocks/mock-inicio-usuario.html`

## 6. Riscos e perguntas abertas

| Item | Nota |
|------|------|
| N logs por usuário nos reports | Aceito; projetar `type` |
| Race do biscoito | UNIQUE → 409 |
| Confusão métrica vs flag | Rótulos separados no dashboard |
| Perguntas abertas bloqueantes | Nenhuma (Q-01 fechada no ARCH) |

Fora de propósito: Avalie a gente, Dica do dia, desfazer recolocação, páginas Em breve.

## 7. Evidências

| Afirmação | Fonte |
|-----------|-------|
| Dor/escopo | `RESUMO-DESCOBERTA.md` |
| RNs/RFs | `SPEC-003-inicio-usuario.md` |
| Desenho | `ARCH-003-inicio-usuario.md` |
| Conferência D+SPEC | `CONFERENCIA-DESCOBERTA-SPEC.md` |
| Base anterior | `passos-usuario/PACOTE-1-v2.md` |
| Mock | `mocks/mock-inicio-usuario.html` |
