## Resumo da Descoberta

- **Pedido original:** alterar o menu da área de usuário do Prepara.me conforme o app Lovable e adicionar, no início do usuário: (1) biscoito da sorte com frases cadastradas no admin, sorteio aleatório 1×/dia; (2) “já estou empregado / me recoloquei” com empresa, cargo, setor ou opção de não informar; (3) “estou empreendendo” com descrição do empreendimento, sem marcar como empregado.
- **Objetivo de negócio:** dar ao ex-colaborador um início acolhedor e permitir registrar recolocação ou empreendimento, alimentando a métrica mensal de quem voltou ao trabalho (emprego ou negócio próprio).
- **Atores / sistemas envolvidos:** USER (ex-colaborador); ADMIN (cadastro de frases do biscoito); API `prepara-me-backend`; banco Postgres via TypeORM; front `preparame-platform`; dashboards/relatórios RH que já leem `realocated` / `users_realocated_logs`.
- **Gatilho:** USER autenticado na home `/platform` (bloco do início); ADMIN no menu de cadastros para frases.
- **O que muda (esperado):**
  - Home USER ganha as ações do protótipo: Biscoito da Sorte, Me Recoloquei / Já estou empregado, Estou Empreendendo.
  - Biscoito: frases ativas no admin; um sorteio aleatório por usuário por dia; depois disso, UI indica “amanhã tem mais”.
  - Empregado: marca recolocação (`realocated`); pode informar empresa, cargo e setor **ou** optar por não informar; registra log de recolocação.
  - Empreendendo: **não** marca `REALOCATED`; grava descrição do empreendimento; **conta na mesma métrica** de recolocação do RH (estrela-guia).
  - Menu USER: alinhar ao Lovable (base na entrega `passos-usuario`); ajustes só se ainda faltar algo visual/estrutural.
- **Fora de escopo (conhecido até aqui):**
  - Reescrever a home inteira do Lovable (avaliações de mentoria, “dica do dia”, quick actions extras não pedidas).
  - Páginas dos itens “Em breve” do menu.
  - Migrar stack (Vue 3 / React Lovable).
  - Alterar dashboard RH além do necessário para a métrica incluir empreendendo.
- **Restrições / dependências:**
  - Entrega full-stack: banco + API (`D:\Program\prepara-me-backend`) + front (`preparame-platform`).
  - Entrega separada, baseada em `docs/entregas/passos-usuario/` (mesmo zip Lovable; “Me Recoloquei” estava fora de propósito lá).
  - Já existe `users.realocated` e `users_realocated_logs` (só `userId` + `created_at`); sem frases/biscoito/empreendendo.
  - Workbook `.ai/` ausente; padrões em `.cursor/rules` e `docs/`.
- **ROI / benefício esperado:** N/A — ainda não estimado (métrica norte: membros que confirmam Me Recoloquei ou Estou Empreendendo por mês).
- **Classificação preliminar:** feat

## Decisões de descoberta

| ID | Decisão |
|----|---------|
| D-01 | Entrega separada de `passos-usuario`, reutilizando decisões de menu/passos. |
| D-02 | Alterar banco + API + front. |
| D-03 | Repos: `preparame-platform` + `prepara-me-backend`. |
| D-04 | Empreendendo conta na métrica, sem marcar usuário como empregado/`REALOCATED`. |
| D-05 | Empregado: empresa, cargo, setor opcionais + caminho “não informar”. |
| D-06 | Biscoito: frases no admin; 1 sorteio/usuário/dia. |
| D-07 | Referência UI: Lovable `Index.tsx` / `AppSidebar.tsx`; código Vue/Quasar + padrões do backend TypeORM. |
