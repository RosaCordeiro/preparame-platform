# Agentes de desenvolvimento — Prepara.me Frontend

Este repositório é o **frontend** da Prepara.me (Vue 2 + Quasar 1).

## Agente principal (padrão)

**Você não precisa especificar agentes ou skills.** Descreva a tarefa normalmente — o **Orquestrador** classifica e delega automaticamente.

| | |
|---|---|
| Skill | `preparame-orquestrador` |
| Doc | [Orquestrador](docs/desenvolvimento/agents/orquestrador.md) |
| Rule | `.cursor/rules/orquestrador-dev.mdc` (sempre ativa) |

Exemplo: *"adiciona campo na listagem de produtos"* → roteia sozinho para CRUD.

### Nova demanda (feature do zero)

| | |
|---|---|
| Skill | `preparame-novas-demandas` |
| Doc | [Novas demandas](docs/desenvolvimento/agents/novas-demandas.md) |
| Pasta | [demandas/](docs/desenvolvimento/demandas/) |

No fluxo guiado do Cursor, diga: *"Nova demanda: [descrição]"* — conduz brainstorm → plan → design → tech → **aprovação** → dev → **aprovação** → code review.

## Documentação

| Tipo | Onde |
|---|---|
| Produto / operação (não técnico) | [`docs/`](docs/README.md) |
| Desenvolvimento / agentes | [`docs/desenvolvimento/`](docs/desenvolvimento/README.md) |
| Skills Cursor | [`.cursor/skills/`](.cursor/skills/) |
| Rules Cursor | [`.cursor/rules/`](.cursor/rules/) |

## Stack

- Vue **2.6** + Quasar **1** (não migrar para Vue 3 sem decisão explícita)
- Vue Router (hash mode), Vuex mínimo
- Axios → API externa (`process.env.API` / `baseApiUrl`)
- ESLint, SCSS, Webpack via Quasar CLI v1

## Padrão — timelines / gráficos de evolução (RH)

Para **qualquer** gráfico de evolução mensal no painel RH:

1. Sempre enviar `rawPeriods` em **`YYYY-MM`** (chave canônica) + `categories` legíveis (`Jul/26`)
2. Montar/ordenar com `normalizeTimelineAxis` / `comparePeriods` / `periodSortKey` em `src/utils/rhMetricDisplay.js` — **nunca** `localeCompare` direto em “julho de 2026”
3. Renderizar via `UiMetricTimeline` (ele reordena no cliente como rede de segurança)
4. Séries alinhadas ao mesmo índice de `rawPeriods` (empresa + média geral)
5. Preferir endpoint dedicado quando a métrica não for NPS por mês de demissão (ex.: `reports/realocationTimeline` por data de recolocação)

## Agentes especializados (referência — roteados automaticamente)

O orquestrador escolhe um destes conforme a tarefa. Só consulte manualmente se quiser entender o escopo.

| Tarefa | Agente | Skill |
|---|---|---|
| Não sei onde mexer / task ampla | [Orquestrador](docs/desenvolvimento/agents/orquestrador.md) | `preparame-orquestrador` |
| Site, landing, catálogo, carrinho | [Site público](docs/desenvolvimento/agents/site-publico.md) | `preparame-site-publico` |
| CRUD admin (empresas, usuários, produtos…) | [Plataforma CRUD](docs/desenvolvimento/agents/plataforma-crud.md) | `preparame-crud-admin` |
| Usar componentes CRUD existentes | — | `preparame-crud-usar-componentes` |
| Criar novo CRUD / entidade admin | — | `preparame-crud-criar-componentes` |
| Login, rotas, guards, menu por perfil | [Auth e rotas](docs/desenvolvimento/agents/autenticacao-rotas.md) | `preparame-router-auth` |
| Painel ex-colaborador, agenda, simulador | [Ex-colaborador](docs/desenvolvimento/agents/ex-colaborador.md) | `preparame-ex-colaborador` |
| NPS, dashboard RH, recolocação | [Pesquisas e relatórios](docs/desenvolvimento/agents/pesquisas-relatorios.md) | `preparame-nps-relatorios` |
| API, pagamento, analytics | [Integrações](docs/desenvolvimento/agents/integracoes.md) | `preparame-pagamentos-pedidos` |

## Regras gerais

1. Leia o doc de **produto** relacionado em `docs/` antes de alterar fluxos de negócio
2. Siga padrões existentes — especialmente CRUD genérico e rotas
3. Não altere escopo além do pedido
4. Backend em repositório separado. Confira o contrato nas chamadas Axios e na API quando acessível. Se só houver o frontend, sinalize inferências
5. Rodar `yarn lint` após alterações relevantes

## Comandos

```bash
yarn dev      # desenvolvimento local
yarn build    # build produção
yarn lint     # ESLint
```

## Autonomia do Codex no Prepara.me

Use o modo autônomo por padrão para pedidos de desenvolvimento. Mantenha consultas, diagnósticos e revisões em somente leitura. Aplique as pausas por fase do Cursor somente quando o usuário escolher entrega guiada ou Pro. No modo autônomo, aproveite os critérios técnicos dessas skills sem pedir confirmação a cada etapa. Respeite aprovações obrigatórias do projeto e as já concedidas.

Consulte a skill preparame-orchestrator em .agents/skills/preparame-orchestrator/SKILL.md do frontend. Conduza análise, contrato, implementação, revisão, testes e documentação no escopo pedido. Agrupe decisões de negócio pendentes com recomendação e consequência. Continue o trabalho independente. Não presuma autorização para publicar, abrir PRs, alterar o Linear, fazer merge ou executar operações destrutivas.

Prefira o servidor de desenvolvimento indicado pelo usuário quando acessível. Antes de executar, confirme host, usuário, clones, branches e isolamento do banco. Se a conexão falhar, avance com os recursos disponíveis e explicite a validação pendente.

## Fluxo integrado do Prepara.me no Codex

Trabalhe em português. O app tem dois repositórios independentes na organização RosaCordeiro. Abra a pasta pai com os clones irmãos quando disponíveis. Confira origem, branch base e alterações locais antes de editar. Se só houver acesso remoto, use o conector GitHub e explicite quais testes ficaram sem execução.

| Projeto | Base padrão | Responsabilidade |
| --- | --- | --- |
| [preparame-platform](https://github.com/RosaCordeiro/preparame-platform) | main | Vue 2, Quasar 1, rotas, telas, documentação de produto e especificações |
| [prepara-me-backend](https://github.com/RosaCordeiro/prepara-me-backend) | master | API TypeScript, TypeORM, autorização, persistência e testes Jest |

1. No workspace Linear preparame, equipe PreparaMe (PRE, id c0eac6e1-f09b-4a6d-a32c-d8e34ea76ea0), ao receber uma chave como PRE-123, consulte a issue no Linear, descrição, comentários, critérios de aceite, dependências e PRs vinculados. Se faltar acesso, use a especificação disponível e sinalize lacunas. Não invente estado, escopo ou critérios. Diferencie pedidos de análise de pedidos de implementação.
2. Consulte docs/README.md, docs/desenvolvimento/ e a especificação pertinente no frontend. Respeite as instruções de cada repositório. Verifique o código atual antes de implementar mesmo com status Backlog. Compare os PRs vinculados no Linear com o histórico dos dois repositórios por chave e assunto. Exemplo histórico da [PRE-8](https://linear.app/preparame/issue/PRE-8/adminusuario-canal-de-denuncias-denuncia-painel-e-detalhe) em [SPEC-004](https://github.com/RosaCordeiro/preparame-platform/blob/main/docs/especificacoes/SPEC-004-canal-denuncias.md) e [operação](https://github.com/RosaCordeiro/preparame-platform/blob/main/docs/entregas/pre-7-pre-8-denuncias/OPERACAO-canal-denuncias.md).
   O diretório pre-7-pre-8-denuncias é histórico. [PRE-7](https://linear.app/preparame/issue/PRE-7/admin-painel-de-gestao-de-conflitos-e-duvidas) trata de gestão de conflitos e dúvidas. Avalie os critérios separadamente.
3. Para demandas de interface, consulte no Lovable apenas o protótipo relevante. Compare com a tela atual e adapte aos componentes Vue/Quasar. Dados simulados não definem regras, permissões ou contratos. Não envie informações pessoais ou credenciais ao protótipo.

| Perfil | Projeto Lovable |
| --- | --- |
| Ex-colaborador | [Usuário](https://lovable.dev/projects/d4a60715-267c-4cc3-ab09-7d6b0d9c1408) |
| Empresa | [RH](https://lovable.dev/projects/c70e3781-c3ea-467e-afd1-99729cb95805) |
| Operação | [Admin](https://lovable.dev/projects/6c516224-dcc5-493f-a9c8-43f3018a2ecf) |
| Atendimento | [Especialista](https://lovable.dev/projects/8e19ee4b-a5bd-4cdd-89fe-34c3cba85fe0) |

4. Mapeie tela → chamada Axios → rota → regra de negócio → persistência. Verifique método, payload, resposta, erros, autorização por empresa e perfil e anonimato. Para alterações conjuntas, preserve compatibilidade durante o deploy ou registre a ordem de implantação.
5. Ao implementar, use o nome de branch sugerido pelo Linear quando disponível ou inclua a chave na branch de cada repo afetado. Preserve trabalho local. Para cada critério, associe teste, resultado e pendências. No front use npm test e npm run lint. Na API use Jest via npm test em ambiente de teste isolado. Valide o fluxo entre ambos quando possível.
6. Na entrega, identifique a issue, as mudanças por repo, testes executados e riscos. Quando autorizado a abrir PRs, inclua a chave nos títulos, cruze os links e informe dependências. Confira a automação GitHub–Linear antes de alterar status ou usar comandos de fechamento. Não declare conclusão com base em um único PR se o outro ainda for necessário.
