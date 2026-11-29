# PACOTE-1-v2 — Visão de usuários

## O que mudou (v1 → v2)

- Fechou conflito Disponível agora vs Apoio: UserCard só na primeira; Apoio = survey + cards externalUser; duplicidade de simulador permanece (já existe).
- Inventário nominativo de arquivos alterar / não tocar.
- Polish admin `/users` com 5 bullets concretos (sem mock novo).
- Shape GET/POST `/users` e wiring SCSS documentados.
- DOM da home, toolbar, tokens, copy e VAL fixtures fechados no ARCH §13.

## 1. Pedido

Ajustar a visão de usuários da Prepara.me: layout, padrão visual e clareza do que está disponível — com foco na praticidade do ex-colaborador. Referência: painel do RH. Sem mudar funcionalidades no geral. Completar `/profile` com nome, e-mail e documento.

## 2. Fluxo do processo

**Hoje**
1. Ex-colaborador entra na home e vê banners, cards e agenda misturados.
2. Dificulta ver o que pode fazer agora.
3. “Meu perfil” quase inexistente (rota vazia; toolbar sem link claro).
4. Admin `/users` funciona, mas visual denso e pouco alinhado ao RH.

**Depois**
1. Home USER: Boas-vindas → Disponível agora (`UserCard`) → Agenda → Apoio.
2. Mesmas ações de hoje, com hierarquia clara e visual do RH/mock (radius 12px).
3. Toolbar → Meu perfil → editar nome/e-mail/documento → salvar (permanece na tela).
4. Admin `/users` com a mesma lógica; só CSS/agrupamento visual listado no ARCH.

## 3. O que muda

| Parte | Mudança |
|-------|---------|
| Home ex-colaborador | Wrappers de seção + restyle; inventário ARCH §13 |
| Meu perfil | Form 3 campos; GET+merge+`saveCrud` |
| Toolbar | Item “Meu perfil” + evento `profile-updated` |
| Admin usuários | 5 bullets de polish (ARCH LACUNA-03) |
| Tokens SCSS | Partial local importado só nos alvos |

## 4. Banco de dados

Não. Sem DDL.

## 4-A. Tecnologia e objetos

- **Stack:** Vue 2.6 + Quasar 1.
- **Abordagem:** refino in-place + `UserProfile` standalone.
- **Contratos:** GET `/users/:id` (array ou objeto); POST `/users` via `saveCrud` espelhando admin.

| Ação | Objeto |
|------|--------|
| Criar | `src/css/platform/_visao-usuarios-tokens.scss` |
| Alterar | Lista fechada em ARCH §13 LACUNA-02 |
| Não tocar | Lista fechada em ARCH §13 LACUNA-02 |

## 5. Mocks

`docs/entregas/visao-usuarios/mocks/mock-home-user-e-perfil.html`  
Nota: agenda do mock é ilustrativa; não reativa mentoria individual.

## 6. Riscos e perguntas abertas

| Item | Nota |
|------|------|
| Shape API | Mitigado GET+merge; VAL-03 confirma |
| Polish admin | Diff restrito aos 5 bullets |
| Fixtures VAL | A definir no aceite (não bloqueia código) |

## 7. Evidências

| Afirmação | Fonte |
|-----------|-------|
| Dor/escopo | `RESUMO-DESCOBERTA.md` |
| RNs/RFs | `SPEC-001-visao-usuarios.md` |
| Desenho + lacunas fechadas | `ARCH-001-visao-usuarios.md` v1.1 §13 |
| Lacunas da 1ª leitura | `LACUNAS-1-v1.md` |
| Mock | `mocks/mock-home-user-e-perfil.html` |
