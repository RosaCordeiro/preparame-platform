# BRIEFING-1 — Teste em chat novo (Visão de usuários)

Cole este arquivo inteiro em um **chat novo** do Cursor (contexto zerado) e peça para validar a entrega.

## Contexto

- Repo: `preparame-platform` (frontend Vue 2 + Quasar 1)
- Branch: `feat/visao-usuarios-ex-colaborador`
- Entrega: ajuste visual/UX da visão de usuários (home ex-colaborador, perfil, admin users) + correções de navegação do smoke
- **Sem mudar regras de negócio** (só layout/clareza/navegação)

## Artefatos

| Tipo | Caminho |
|------|---------|
| Infográfico do resultado | `docs/entregas/visao-usuarios/INFOGRAFICO-1-resultado.html` |
| Pacote | `docs/entregas/visao-usuarios/PACOTE-1-v2.md` |
| SPEC | `docs/especificacoes/SPEC-001-visao-usuarios.md` |
| ARCH | `docs/arquitetura/ARCH-001-visao-usuarios.md` |
| Roteiro smoke | `docs/entregas/visao-usuarios/ROTEIRO-SMOKE-1.md` |
| Evidência testes | `docs/entregas/visao-usuarios/EVIDENCIA-TESTES-1.md` |
| Estado | `docs/entregas/visao-usuarios/ESTADO-1.md` |

Abra o infográfico no navegador (duplo clique ou Live Preview).

## O que foi feito (resumo)

1. Home USER: seções Boas-vindas → Disponível agora → Agenda → Apoio; visual clean estilo RH
2. Tokens SCSS locais (`src/css/platform/_visao-usuarios-tokens.scss`)
3. Meu perfil (`/profile`): nome, e-mail, documento + breadcrumb Início
4. Toolbar: Meu perfil; clique em “Prepara.me” volta à home
5. Polish admin `/users`
6. Navegação (smoke): toolbar única em trocar serviços; “Acessar plataforma” com token → `/platform`; simulador expirado com empty state

## Como subir local

```bash
# front
cd /mnt/d/Program/preparame-platform   # ou D:\Program\preparame-platform
# PowerShell:
$env:NODE_OPTIONS='--openssl-legacy-provider'; npx quasar dev
# → http://localhost:8080

# API (outro terminal)
cd D:\Program\prepara-me-backend
yarn dev
# → :3334
```

Login rápido (dev): colaborador `teste.colaborador1@prepara.me` / senha `Teste@123` (ou seletor de perfil na tela de login).

## Roteiro mínimo no chat novo

1. Ler o infográfico do resultado
2. Conferir se o prometido × entregue faz sentido
3. Se o ambiente estiver no ar: smoke A/B/C do `ROTEIRO-SMOKE-1.md`
4. Responder ao usuário:
   - `OK — resultado aprovado`, ou
   - `FALHA: [tela] — [o que vi]` (lista curta)

## Fora de escopo / débitos

- Suite Jest/Cypress (projeto sem specs Vue)
- VAL-03 save de perfil em homolog (runtime API)

## Volta

Problemas encontrados voltam no chat da entrega (este fluxo autônomo), não resolvidos só no chat de teste.
