# PACOTE-1-v1 — Visão de usuários

## 1. Pedido

Ajustar a visão de usuários da Prepara.me: layout, padrão visual e clareza do que está disponível — com foco na praticidade do ex-colaborador. Referência: painel do RH. Sem mudar funcionalidades no geral. Completar `/profile` com nome, e-mail e documento.

## 2. Fluxo do processo

**Hoje**
1. Ex-colaborador entra na home e vê banners, cards e agenda misturados.
2. Dificulta ver o que pode fazer agora.
3. “Meu perfil” quase inexistente (rota vazia; toolbar sem link claro).
4. Admin `/users` funciona, mas visual denso e pouco alinhado ao RH.

**Depois**
1. Home USER em seções: Boas-vindas → Disponível agora → Agenda → Apoio.
2. Mesmas ações de hoje, com hierarquia clara e visual do RH.
3. Toolbar → Meu perfil → editar nome/e-mail/documento → salvar.
4. Admin `/users` com a mesma lógica, apresentação mais clara.

## 3. O que muda

| Parte | Mudança |
|-------|---------|
| Home ex-colaborador | Reorganizar e reestilizar; seções nomeadas |
| Meu perfil | Implementar formulário dos 3 campos pessoais |
| Toolbar | Item “Meu perfil” + atualizar nome após save |
| Admin usuários | Só clareza visual (rótulos/CSS/agrupamento) |
| Tokens SCSS | Partial local com padrão do RH/mock |

## 4. Banco de dados

Não. Persistência na API externa já existente. Sem DDL.

## 4-A. Tecnologia e objetos

- **Stack:** Vue 2.6 + Quasar 1 (Options API), frontend only.
- **Abordagem:** refino in-place + `UserProfile` standalone (não `CrudRegister`).
- **Contratos:** GET `/users/:id`; save via `saveCrud('/users', …)` com registro completo (merge dos 3 campos).

| Ação | Objeto |
|------|--------|
| Criar | `src/css/platform/_visao-usuarios-tokens.scss` (ou equivalente) |
| Alterar | `HomeUser.vue`, `UserCard.vue`, welcome cards, cards de apoio ativos |
| Alterar | `UserProfile.vue`, `Toolbar.vue`, `ToolbarMobile.vue` |
| Alterar | `UsersQueryCrud.vue`, `UsersRegisterCrud.vue` (só apresentação) |
| Não tocar | Dashboard RH (`DashBoardAnswers`, `home/company/*`) |
| Não tocar | `users.route.js` userTypes; Kit Pro comentado; mentoria `v-if false` |
| Não tocar | `CompanyEmployees*`; utils `saveCrud` / `openEditCrud` (só reuso) |

## 5. Mocks

`docs/entregas/visao-usuarios/mocks/mock-home-user-e-perfil.html` — abrir no navegador.

## 6. Riscos e perguntas abertas

| Item | Nota |
|------|------|
| API do save | Pode exigir shape completo → mitigado com GET+merge (assumido) |
| Sync do nome na toolbar | Evento `$root` `profile-updated` |
| Polish admin | Diff não pode alterar conjunto de filtros/colunas |
| Q-01 | Confirmado no ARCH: reenviar registro completo |

## 7. Evidências

| Afirmação | Fonte |
|-----------|-------|
| Dor e escopo | `RESUMO-DESCOBERTA.md` |
| RNs/RFs/CAs | `docs/especificacoes/SPEC-001-visao-usuarios.md` |
| Desenho e inventário | `docs/arquitetura/ARCH-001-visao-usuarios.md` |
| Mock | `mocks/mock-home-user-e-perfil.html` |
| Conferência prep. | `CONFERENCIA-DESCOBERTA-SPEC.md` (OK) |
