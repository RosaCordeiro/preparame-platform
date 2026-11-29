# Roteiro de smoke — Visão de usuários

Branch: `feat/visao-usuarios-ex-colaborador`  
Dev: `yarn dev` (Quasar)

## Checklist

### A) Ex-colaborador (USER) — home
1. Login como USER.
2. Em `/platform`, conferir seções: **Disponível agora**, **Agenda**, **Apoio**.
3. Confirmar que as ações antigas ainda abrem o mesmo destino.
4. Se a pesquisa já foi respondida (ou plano aposentadoria): bloco de pesquisa continua oculto.
5. Kit Pro e mentoria individual forçada **não** aparecem.

### B) Meu perfil
1. Toolbar → Perfil → **Meu perfil**.
2. Ver nome, e-mail e documento preenchidos (só esses campos editáveis).
3. Alterar o nome → **Salvar**.
4. Conferir toast de sucesso e nome atualizado no dropdown da toolbar.
5. (ADMIN e SPECIALIST) o link Meu perfil também aparece; COMPANY_ADMIN não.

### C) Admin `/users`
1. Login ADMIN → Usuários.
2. Mesmos filtros/colunas de antes.
3. Abrir um cadastro: blocos **Dados pessoais** e **Vínculos e flags**.

## Como reportar

Volte neste chat com uma lista curta, por exemplo:
- `OK A/B/C`
- ou `FALHA: [tela] — [o que vi]`
