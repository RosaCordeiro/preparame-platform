# LACUNAS-1-v1 — Passos da área do ex-colaborador

Há cinco lacunas. Menu, contratos HTTP, status de sucesso e as regras RN-01 a RN-09 estão fechados no PACOTE-1-v1 e, no detalhe, na SPEC-002 e no ARCH-002. As lacunas são pontos em que dois desenvolvedores ainda escolhem sozinhos.

Critério: pergunta de implementação que o PACOTE não responde. O que o PACOTE fecha apontando a SPEC ou o ARCH não entra.

Leitura usada: `PACOTE-1-v1.md`, `RESUMO-DESCOBERTA.md`, `SPEC-002-passos-usuario.md`, `ARCH-002-passos-usuario.md`, `.cursor/rules/vue-quasar-base.mdc`, `AGENTS.md`. Nada foi implementado.

## LACUNA-01 — Texto quando a query `sessao` não acha a sessão

- **Pergunta:** Qual é a frase exata do detalhe quando `?sessao=` não corresponde a nenhum `id` da lista carregada?
- **Onde trava:** `docs/arquitetura/ARCH-002-passos-usuario.md`, seção 4.6 (textos fixos) e seção 6, fluxo F4, passo 4. O F4 manda o detalhe dizer que a sessão não está na lista, sem Participar e sem POST. A tabela de textos fixos não traz essa frase. `docs/especificacoes/SPEC-002-passos-usuario.md`, seção 11, também não. O PACOTE-1-v1, seção 4-A, só cita a query `sessao`.
- **Impacto:** Baixo nos VAL. A lista continua e o POST continua proibido — isso está fechado. O implementador inventa a frase, ao contrário dos outros textos da seção 4.6.
- **Sugestão:** Incluir na tabela 4.6 a frase exata, por exemplo: "Esta sessão não está na lista."

## LACUNA-02 — Comparação do `id` com a query `sessao`

- **Pergunta:** A query chega como texto. O `id` da sessão deve ser comparado depois de converter os dois para string, ou com igualdade solta?
- **Onde trava:** `docs/arquitetura/ARCH-002-passos-usuario.md`, seção 5.3 (campo `id`) e seção 6, fluxo F4, passos 2 e 4. O desenho manda `replace({ query: { sessao: id } })` e, no reload, repetir o GET e restaurar a seleção. Não diz o tipo do `id` nem o operador da comparação. A SPEC-002, RF-02, pede lista e detalhe, sem essa regra.
- **Impacto:** Médio no detalhe. Igualdade estrita entre número e string faz a sessão nunca coincidir: o detalhe cai no estado da LACUNA-01 e o Participar não aparece, mesmo com a sessão na lista. O checklist do ARCH, seção 12.3 ("F4 restaura o detalhe pela query `sessao`"), falha nesse caso.
- **Sugestão:** Comparar `String(id)` com `String(query.sessao)`. Gravar na query o mesmo `id` que veio em `GET mentoring`.

## LACUNA-03 — Ordem das coletivas e dos produtos agendáveis

- **Pergunta:** Em que ordem a página de mentorias coletivas mostra as sessões, e em que ordem a página de agendar mostra os produtos?
- **Onde trava:** `docs/arquitetura/ARCH-002-passos-usuario.md`, seção 6, fluxos F3 e F8. O F7 ordena minhas mentorias por `dateSchedule` ascendente. F3 e F8 não dizem se a ordem é a da API, por data ou por nome. A SPEC-002, CA-03 e CA-08, não exige ordem. O PACOTE-1-v1, seção 3, também não.
- **Impacto:** Baixo. VAL-03, VAL-07 e VAL-08 passam com qualquer ordem estável. Duas entregas podem listar os mesmos dados em sequências diferentes.
- **Sugestão:** Coletivas na ordem de `retorno.data`. Produtos na ordem em que ficarem depois de somar `availableQuantity` por `product.id`, sem reordenar por nome.

## LACUNA-04 — O que a página mostra enquanto o GET não voltou

- **Pergunta:** Antes de `filterCrud` resolver, a tela mostra o texto de lista vazia, um indicador de carregamento, ou fica em branco?
- **Onde trava:** `docs/arquitetura/ARCH-002-passos-usuario.md`, seção 4.6 e seção 6, fluxos F3, F7, F8 e F15. Os textos de vazio e de falha estão definidos para o resultado já chegado. Não há estado de espera. A SPEC-002, seção 11, só descreve lista vazia e falha de leitura.
- **Impacto:** Médio na percepção. Se o texto de vazio entrar no `mounted` antes da resposta, a pessoa lê "Não há sessão de mentoria coletiva." ou "Você ainda não tem mentorias marcadas." e, em seguida, os cards. O VAL olha o resultado final e ainda passa.
- **Sugestão:** Enquanto a leitura daquela página não terminou, não mostrar texto de vazio, não mostrar Participar e não mostrar link para a grade. A frase da seção 4.6 entra só com a lista já resolvida.

## LACUNA-05 — Parágrafo de dúvidas quando o pedido já existe

- **Pergunta:** Quando o contato já foi pedido, a página mostra só "Seu pedido de contato já foi registrado.", ou também o parágrafo "Ao clicar em confirmar, entraremos em contato..."?
- **Onde trava:** `docs/arquitetura/ARCH-002-passos-usuario.md`, seção 4.6 (as duas frases estão na tabela) e seção 6, F10 passo 6 e F11. O F11 manda não renderizar Confirmar e mostrar a frase de pedido já feito. Não diz se o parágrafo explicativo sai. O F10, depois do 204, diz que o botão some e fica a frase de já registrado. A SPEC-002, CA-11, exige que a pessoa veja que o pedido já foi feito, sem falar do parágrafo. O PACOTE-1-v1, seção 3, diz só que a página avisa.
- **Impacto:** Baixo no VAL-11. Os dois caminhos (abrir a página já com `ALERT`, ou acabar de confirmar) podem divergir: um com o parágrafo, o outro sem.
- **Sugestão:** Nos dois caminhos, mostrar só "Seu pedido de contato já foi registrado." O parágrafo explicativo fica apenas enquanto o botão Confirmar está na tela.

## LACUNA-06 — Título da coletiva ou nome do produto vazio

- **Pergunta:** O que o card mostra se a coletiva vier sem `title`, ou se o produto `SCHEDULED` vier sem `product.name`? E se esse produto também vier sem `product.id`?
- **Onde trava:** `docs/arquitetura/ARCH-002-passos-usuario.md`, seção 4.6 e ADR-08. Mentor nulo tem "N/A". Produto sem nome tem "Serviço não identificado" só na agenda. O ADR-08 diz que a falta de `title` degrada com os textos da seção 4.6, e essa seção não tem frase para título. O F8 manda exibir `name` e não define reserva. A SPEC-002, RN-03, exige título na lista da coletiva.
- **Impacto:** Baixo na gravação: nada é enviado por causa disso. Na tela, o card fica em branco ou com nome vazio. Sem `product.id`, o `push` do F8 monta `/products/schedule/undefined`. O desenho não manda checar o id antes do link.
- **Sugestão:** Título ausente: "N/A", no mesmo critério do mentor. Produto sem nome: "Serviço não identificado". Sem `product.id`, a linha não navega.

## O que foi checado e está fechado

Estes pontos parecem pergunta de desenvolvedor novo. O PACOTE responde direto ou aponta a SPEC/ARCH, que fecham a decisão.

| Tema | Onde fecha |
|------|------------|
| Ordem dos 16 itens, ícones, "Em breve" sem rota, tooltip no menu recolhido, Sair sem navegar | ARCH seção 4.3, seção 4.4, fluxos F1, F2 e F14. SPEC RN-01 e RN-02 |
| Quatro rotas sob `/passos`, detalhe da coletiva na query `sessao`, sem colidir com o CRUD `/mentoring` | PACOTE seção 4-A. ARCH seção 4.5 e ADR-02 |
| Corpos, filtros, status 200 no POST e 204 no PUT, `users/products` como reuso | PACOTE seção 4-A. ARCH seção 7 |
| `scheduled` pela quantidade somada, no objeto da lista nova; home sem correção | PACOTE seção 6. ARCH ADR-04 e seção 5.3 |
| `available` com as três linhas do calendário (+3 h), lotação da API ignorada | PACOTE seção 6. ARCH ADR-05 e seção 5.3 |
| Adepto: `companyId` ou `companyNameSignIn`, ignorando `""`, `null` e `"null"` | ARCH seção 5.3. SPEC RN-04 |
| Participar só no detalhe, botão desabilitado nas três travas, tooltip só para quem já participa, um POST com `submitting` | ARCH fluxos F4, F5 e F6 |
| Minhas mentorias: dois GETs, `UNAVAILABLE`, janela de ±1000 dias, lista plana com tipo, sem arquivo | ARCH seção 5.3, fluxo F7 e ADR-07. O "grupos" do CA-06 fica em rótulo por item |
| Logout único e a lista fechada de chaves; `companyNameSignIn` permanece | ARCH fluxo F14 e ADR-03 |
| Plano de aposentadoria não esconde item de menu; a página de dúvidas não chama `companies/employees` | PACOTE seção 6. ARCH ADR-06 |
| Home, grade, diálogos e menus dos outros perfis fora de edição | PACOTE seção 4-A. ARCH seção 9 e fluxo F13 |
| Sucesso com `$q.notify` igual ao calendário e ao `UserCard`, inclusive o par `showError` + notify na falha da inscrição | ARCH fluxos F6 e F10. A rule Vue/Quasar pede o padrão local da tela de origem |
| Guard de `userTypes` que hoje não nega; rotas declaram `["USER"]` e o guard não é corrigido nesta fatia | ARCH seção 1 e seção 10 |
| Frase do RESUMO em que o menu iria direto para `/products/schedule/:productId` | Superada pelo PACOTE seção 3, pela SPEC RF-05 e pelo ARCH fluxo F8: a página nova lista e só o produto livre abre a grade |
| Data inválida na conta de `available` | Fechada como cópia literal das três linhas (ADR-05). Tratar `NaN` à parte seria ajustar a conta, e o desenho manda copiar |

O PACOTE seção 5 aponta `mocks/mock-passos-usuario.html` como desenho das quatro páginas. Este arquivo não foi aberto: a lista de leitura não o incluía. Layout que esse mock mostre não foi classificado como lacuna. Os textos normativos usados aqui são os da seção 4.6 do ARCH.

`docs/entregas/passos-usuario/ESTADO-1.md` está citado no PACOTE seção 7 e não foi lido, pelo mesmo limite. Estado do processo não entra como lacuna de implementação.
