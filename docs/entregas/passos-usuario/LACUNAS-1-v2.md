# LACUNAS-1-v2 — Passos da área do ex-colaborador

sem LACUNA aberta

O PACOTE-1-v2 responde no próprio texto ou aponta a SPEC-002 e o ARCH-002, e a seção que fecha a decisão está nesses documentos. Os seis itens de “O que mudou” e de “Fechamento das lacunas de leitura” não foram reabertos. Frase que não muda comportamento não entrou.

| O que um desenvolvedor novo perguntaria | Onde fecha |
|---|---|
| Query `sessao` sem sessão, comparação do id, ordem das coletivas e dos produtos, espera do carregamento, frase do contato já pedido, título ou nome vazio, produto sem id | PACOTE “O que mudou”; ARCH “Fechamento das lacunas de leitura” (LACUNA-01 a LACUNA-06) |
| Ordem, rótulos, ícones e destino dos 16 itens; “Em breve” sem `url`, sem troca de rota e sem fechar o drawer | SPEC RN-01, RN-02, RF-07; ARCH 4.3 e 4.4 |
| Quatro rotas, detalhe na mesma página com `replace` em `sessao`, grade só em `/products/schedule/{id}` | PACOTE §4-A; ARCH 4.5, F4, ADR-02 |
| Campos da coletiva, conta de data com +3 h, quem é adepto, POST, sucesso 200, falha, botão só no detalhe, sem reload | PACOTE §4-A e §6; ARCH 5.3, 4.6, F3 a F6, ADR-05 |
| Minhas mentorias: filtros, rótulo do tipo, ordem por data, dedup, falha de uma leitura, sem arquivo, nota ou link | ARCH 5.3, 4.6, F7, ADR-07 |
| Agendar: soma da quantidade, `scheduled`, texto do item marcado, navegação só no produto livre com id | PACOTE §3; ARCH 5.3, F8, F9, ADR-04; LACUNA-03 e LACUNA-06 |
| Contato: leitura local, PUT com sucesso 204, textos, parágrafo só junto do botão, sem trava de aposentadoria | PACOTE §6; ARCH 4.6, F10, F11, ADR-06; LACUNA-05 |
| Logout: mesma lista de chaves e os três chamadores | ARCH F14, ADR-03 |
| Home, outros menus, guard de perfil e utils de API fora da edição | PACOTE §4-A; ARCH §1, F13, §9; SPEC RN-09 |
| Sucesso na tela (`$q.notify` da origem) e erro (`showError`, par do calendário na inscrição) | ARCH 4.6, F6, F10; SPEC §11 |
| Stack, tokens, `baseApiUrl`, lint | PACOTE §4-A; ARCH RNF-01 a RNF-03; `.cursor/rules/vue-quasar-base.mdc` |
